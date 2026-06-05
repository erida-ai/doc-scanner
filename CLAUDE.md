# CLAUDE.md — Дигиталният Архивар

## Команди

```bash
# MongoDB (ако не върви)
docker start mongo-archive

# Backend (dev, hot reload) — използвай local .venv
.venv/bin/python3 -m uvicorn backend.main:app --reload --port 8000

# Frontend (dev)
cd frontend && VITE_DEV_BYPASS_AUTH=true npm run dev   # → http://localhost:5175

# Production (всичко наведнъж)
./start.sh                          # → http://localhost:8000

# Deploy frontend → Firebase Hosting
./deploy-frontend.sh               # → https://erida-tools.web.app

# Deploy backend → Cloud Run (linux/amd64 build, ~2 мин)
./deploy-backend.sh                # → https://virtual-archive-*.europe-west1.run.app

# Тип-проверка на frontend
cd frontend && npx tsc --noEmit
```

## Архитектура

Хибридна система: React SPA (Vite) + FastAPI backend + Google Gemini AI + Firebase Auth.

В dev режим Vite проксира `/api/*` към `localhost:8000`. В production:
- **Frontend** → Firebase Hosting (`https://erida-tools.web.app`) — деплой с `./deploy-frontend.sh`
- **Backend API** → Cloud Run (`virtual-archive`, `europe-west1`) — деплой с `./deploy-backend.sh`

`firebase.json` дефинира rewrite правилата: `/api/**` → Cloud Run service, `**` → `index.html`.

**Backend deploy детайли:** `deploy-backend.sh` build-ва с `--platform linux/amd64` (Cloud Run изисква amd64; Mac Apple Silicon build-ва arm64 по подразбиране). Образът се push-ва в Artifact Registry `europe-west1-docker.pkg.dev/erida-tools/virtual-archive/app:latest`, след което Cloud Run пуска нова ревизия.

## Автентикация

Firebase Authentication с Google Sign-In, ограничена до `@erida.ai` акаунти.

- `frontend/src/firebase.ts` — инициализира Firebase app и `GoogleAuthProvider` с `hd: "erida.ai"` hint
- `frontend/src/components/AuthGuard.tsx` — wraps цялото приложение; при вход с грешен домейн извиква `signOut()` и показва грешка

**Важно:** `hd` параметърът е само UI hint за Google — реалното ограничение е в `AuthGuard.tsx`. `signOut()` задейства втори `onAuthStateChanged(null)`, затова се ползва `useRef` флаг за да се запази `wrong_domain` state видим след logout-а.

## Модули

Приложението има два модула, избирани от `ModuleSelector`:

| Модул | Компонент | Описание |
|---|---|---|
| `archive` | `App.tsx` + `useSession.ts` | Сканиране и архивиране на документи с PDF export |
| `expenses` | `ExpenseTab.tsx` + `useExpenseSession.ts` | Обработка на касови бележки с CSV export |

## Ключови файлове

| Файл | Роля |
|---|---|
| `backend/main.py` | FastAPI app, endpoints, LRU session store |
| `backend/models.py` | Pydantic модели — `DocumentAnalysis`, `FuelData` |
| `backend/gemini_client.py` | Google AI SDK wrapper, LRU chat session cache |
| `backend/pdf_generator.py` | PDF генерация с fpdf2 |
| `backend/document_registry.py` | Регистър на типове документи |
| `frontend/src/firebase.ts` | Firebase инициализация + GoogleAuthProvider |
| `frontend/src/components/AuthGuard.tsx` | @erida.ai domain guard |
| `frontend/src/components/ModuleSelector.tsx` | Начален екран за избор на модул |
| `frontend/src/hooks/useSession.ts` | Archive модул state + API calls |
| `frontend/src/hooks/useExpenseSession.ts` | Expenses модул state + API calls |
| `frontend/src/App.tsx` | Archive модул layout + phase routing |
| `frontend/src/ExpenseTab.tsx` | Expenses модул layout |
| `frontend/src/components/Footer.tsx` | Footer с активния AI модел (от `/api/health`) |
| `scan_counter.json` | Пореден номер на PDF архивите (auto-generated) |
| `firebase.json` | Firebase Hosting config + Cloud Run rewrites |

## Конфигурация

`.env` файл в корена (не се commit-ва):
```
GEMINI_API_KEY=...
```

`python-dotenv` зарежда `.env` при старт на uvicorn. При липсващ ключ приложението отказва да стартира с RuntimeError.

## AI модел

**Model:** `gemini-3.1-flash-lite` (дефиниран в `backend/gemini_client.py` като `MODEL`)

SDK: `google-genai` (`from google import genai`). НЕ `google-generativeai` (deprecated) и НЕ Vertex AI.

Gemini понякога връща markdown около JSON — `gemini_client.py` strip-ва ``` блокове и retry-ва с follow-up message при parse грешка.

## Session management

`main.py` пази два LRU OrderedDict-а (max 20):
- `_session_store` — `(DocumentAnalysis, image_bytes)` за PDF export
- `gemini_client._sessions` — Gemini `Chat` обекти за follow-up въпроси

## PDF генерация

`pdf_generator.generate(analysis, image_bytes) → bytes`

Шрифтове (macOS system fonts):
- Regular: `/System/Library/Fonts/Supplemental/Arial.ttf`
- Bold: `/System/Library/Fonts/Supplemental/Arial Bold.ttf`

Изображението се записва временно в `tempfile` (fpdf2 изисква path), после се изтрива. Поредният номер се пази в `scan_counter.json`.

## Добавяне на нов тип документ

1. Добави `DocumentType` запис в `backend/document_registry.py`
2. При нужда добави React компонент в `frontend/src/components/results/`

Никаква друга логика не се променя.

## Tailwind / PostCSS

Конфигурацията е в `.js` файлове (не `.ts`) — `ts-node` не е инсталиран:
- `frontend/postcss.config.js`
- `frontend/tailwind.config.js`
- `frontend/package.json` съдържа `"type": "module"`

Кастомни brand цветове: `brand-green` (#00ff88), `brand-dark` (#0a0f1e), `brand-panel` (#111827), `brand-border` (#1f2937).
