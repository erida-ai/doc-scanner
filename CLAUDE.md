# CLAUDE.md — Дигиталният Архивар

## Команди

```bash
# Backend (dev, hot reload) — използвай local .venv
.venv/bin/python3 -m uvicorn backend.main:app --reload --port 8000

# Frontend (dev)
cd frontend && VITE_DEV_BYPASS_AUTH=true npm run dev   # → http://localhost:5175

# Production (всичко наведнъж)
./start.sh                          # → http://localhost:8000

# Deploy frontend → Firebase Hosting
./deploy-frontend.sh               # → https://nosql-doc-scanner.web.app

# Deploy backend → Cloud Run (linux/amd64 build, ~2 мин)
./deploy-backend.sh                # → https://virtual-archive-*.europe-west1.run.app

# Тип-проверка на frontend
cd frontend && npx tsc --noEmit
```

## Архитектура

Хибридна система: React SPA (Vite) + FastAPI backend + Google Gemini AI + Firebase Auth.

В dev режим Vite проксира `/api/*` към `localhost:8000`. В production:
- **Frontend** → Firebase Hosting (`https://nosql-doc-scanner.web.app`) — деплой с `./deploy-frontend.sh`
- **Backend API** → Cloud Run (`virtual-archive`, `europe-west1`) — деплой с `./deploy-backend.sh`

`firebase.json` дефинира rewrite правилата: `/api/**` → Cloud Run service, `**` → `index.html`.

**Backend deploy детайли:** `deploy-backend.sh` build-ва с `--platform linux/amd64` (Cloud Run изисква amd64; Mac Apple Silicon build-ва arm64 по подразбиране). Образът се push-ва в Artifact Registry `europe-west1-docker.pkg.dev/nosql-doc-scanner/virtual-archive/app:latest`, след което Cloud Run пуска нова ревизия.

## Автентикация

Firebase Authentication с Google Sign-In, ограничена до `@erida.ai` и `@uni-sofia.eu` акаунти.

- `frontend/src/firebase.ts` — инициализира Firebase app и `GoogleAuthProvider` (без `hd` hint — множество домейни)
- `frontend/src/components/AuthGuard.tsx` — wraps цялото приложение; при вход с грешен домейн извиква `signOut()` и показва грешка; проверката е масив `ALLOWED_DOMAINS`

**Важно:** `signOut()` задейства втори `onAuthStateChanged(null)`, затова се ползва `useRef` флаг за да се запази `wrong_domain` state видим след logout-а.

## Модули

Приложението има два модула, избирани от `ModuleSelector`:

| Модул | Компонент | Описание |
|---|---|---|
| `archive` | `App.tsx` + `useSession.ts` | Сканиране и архивиране на документи с PDF export |
| `expenses` | `ExpenseTab.tsx` + `useExpenseSession.ts` | Обработка на касови бележки с CSV export |

## Ключови файлове

| Файл | Роля |
|---|---|
| `backend/main.py` | FastAPI app, endpoints, GENERIC_QUESTIONS fallback |
| `backend/models.py` | Pydantic модели — `DocumentAnalysis`, `DocumentField` |
| `backend/gemini_client.py` | Google AI SDK wrapper, LRU chat session cache |
| `backend/pdf_generator.py` | PDF генерация с fpdf2, рендерира `analysis.fields` динамично |
| `backend/database.py` | Firestore async клиент, save/get/history/delete_document/clear_history |
| `frontend/src/firebase.ts` | Firebase инициализация + GoogleAuthProvider |
| `frontend/src/components/AuthGuard.tsx` | Multi-domain guard (@erida.ai, @uni-sofia.eu) |
| `frontend/src/components/ModuleSelector.tsx` | Начален екран за избор на модул |
| `frontend/src/hooks/useSession.ts` | Archive модул state + API calls |
| `frontend/src/hooks/useExpenseSession.ts` | Expenses модул state + API calls |
| `frontend/src/hooks/useHistory.ts` | Архив state + fetchHistory/deleteDocument/clearHistory |
| `frontend/src/App.tsx` | Archive модул layout + phase routing |
| `frontend/src/ExpenseTab.tsx` | Expenses модул layout |
| `frontend/src/components/HistoryPanel.tsx` | Архив списък + търсене + изчистване |
| `frontend/src/components/HistoryPreview.tsx` | Модален преглед + вграден чат + изтриване |
| `frontend/src/components/Footer.tsx` | Footer с активния AI модел (от `/api/health`) |
| `firebase.json` | Firebase Hosting config + Cloud Run rewrites |

## Конфигурация

`.env` файл в корена (не се commit-ва):
```
GEMINI_API_KEY=...
GOOGLE_CLOUD_PROJECT=nosql-doc-scanner   # за локален dev; auto-detect в Cloud Run
SKIP_AUTH=true                           # само за локален dev
```

`python-dotenv` зарежда `.env` при старт на uvicorn. При липсващ ключ приложението отказва да стартира с RuntimeError.

## AI модел

**Model:** `gemini-3.1-flash-lite` (дефиниран в `backend/gemini_client.py` като `MODEL`)

SDK: `google-genai` (`from google import genai`). НЕ `google-generativeai` (deprecated) и НЕ Vertex AI.

Gemini понякога връща markdown около JSON — `gemini_client.py` strip-ва ``` блокове и retry-ва с follow-up message при parse грешка.

## База данни — Firestore

**Заменихме MongoDB с Firestore** (2025-06) — изцяло в GCP, без外 зависимости.

- `backend/database.py` — `google-cloud-firestore` async client
- Колекция `documents` — по един документ на session_id
- Колекция `counters/scan_number` — атомарен брояч с Firestore транзакция
- Търсене в историята е fetch-and-filter в Python (Firestore няма regex search)
- **Compositor индекс** на `(user_id ASC, analyzed_at DESC)` — дефиниран в `terraform/firestore.tf`; без него `/api/history` хвърля 500

В Cloud Run Firestore client се автентицира автоматично чрез service account. За локален dev се ползват Application Default Credentials (`gcloud auth application-default login`).

## Динамичен анализ

Типовете документи и полетата **не са хардкодирани**. Gemini решава динамично:
- `document_type` — свободен текст на езика на документа ("Фактура", "Договор", "Готварска рецепта"…)
- `fields` — масив от `{label, value}` специфични за конкретния тип (4-8 полета)
- `quick_questions` — 4 въпроса подходящи за ТОЗИ документ
- `summary` — 1-2 изречения в информативен стил, без "Това е"

`DocumentAnalysis` използва `extra="ignore"` — стари записи с `vendor_or_parties`, `date`, `fuel_data` се парсват без грешка.

При липса на `quick_questions` (стари записи) `main.py` подава `GENERIC_QUESTIONS` fallback.

## Session management

`gemini_client._sessions` — LRU OrderedDict (max 20) с Gemini `Chat` обекти за follow-up въпроси. `restore_session()` пресъздава chat контекст от Firestore (изображение + предишен анализ).

## PDF генерация

`pdf_generator.generate(analysis, image_bytes, scan_number) → bytes`

Рендерира `analysis.fields` динамично — без хардкодирани типове. Шрифтове (macOS system fonts с Linux fallback):
- Regular: `/System/Library/Fonts/Supplemental/Arial.ttf`
- Bold: `/System/Library/Fonts/Supplemental/Arial Bold.ttf`
- Fallback: `DejaVuSans` от fpdf2 пакета

Изображението се записва временно в `tempfile` (fpdf2 изисква path), после се изтрива.

## Инфраструктура (Terraform)

`terraform/` управлява цялата GCP инфраструктура:

| Ресурс | Файл |
|---|---|
| GCP APIs (run, firestore, secretmanager, artifactregistry) | `apis.tf` |
| Artifact Registry Docker repo | `registry.tf` |
| Service Account + IAM (secretAccessor, datastore.user) | `iam.tf` |
| Secret Manager — само `GEMINI_API_KEY` | `secrets.tf` |
| Cloud Run service | `cloudrun.tf` |
| Firestore `(default)` database + compositor индекс | `firestore.tf` |

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars   # попълни gcp_project_id и gemini_api_key
terraform init
terraform apply
# После: ./deploy-backend.sh && ./deploy-frontend.sh
```

**Важно:** Cloud Run placeholder ревизията (hello image) понякога дава transient error при `terraform apply`. Решение: `terraform untaint google_cloud_run_v2_service.backend` + `terraform apply -target=google_cloud_run_v2_service_iam_member.public_invoker` + `./deploy-backend.sh`.

## Tailwind / PostCSS

Конфигурацията е в `.js` файлове (не `.ts`) — `ts-node` не е инсталиран:
- `frontend/postcss.config.js`
- `frontend/tailwind.config.js`
- `frontend/package.json` съдържа `"type": "module"`

Кастомни brand цветове: `brand-green` (#00ff88), `brand-dark` (#0a0f1e), `brand-panel` (#111827), `brand-border` (#1f2937).
