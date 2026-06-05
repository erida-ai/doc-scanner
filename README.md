# Дигиталният Архивар

Система за мигновена дигитализация и AI анализ на хартиени документи. Посетителят поставя физически документ под камера — системата го разпознава, извлича структурирана информация, отговаря на въпроси, генерира PDF и съхранява документа в MongoDB архив.

Изградена върху **Google Gemini** (`gemini-3.1-flash-lite`) чрез Google AI SDK. Достъпна на живо на **https://erida-tools.web.app** (изисква @erida.ai акаунт).

---

## Какво прави системата

### 1. Сканиране
Камерата (уеб камера или таблет) заснема документа. Лазерна анимация визуализира процеса на анализ.

### 2. Динамичен структуриран анализ
За ~2 секунди Gemini определя типа на документа и извлича релевантните полета — без хардкодирани типове. За фактура ще извлече Издател, Получател, ДДС, Падеж; за горивна бележка — Рег. №, Вид гориво, Литри, Цена/л; за готварска рецепта — Продукти, Порции, Калории. Резюмето е 1-2 изречения в информативен стил.

### 3. Интерактивен Q&A
След сканирането се отваря чат прозорец. Системата помни контекста на документа и отговаря на последващи въпроси без повторно сканиране. Gemini генерира 4 подходящи въпроса за конкретния документ (показват се като бутони).

### 4. PDF класификация
Генерира и сваля архивен PDF, съдържащ:

- **Хедър:** тип документ, дата на сканиране, пореден номер (#0001, #0002 …)
- **Атрибути:** всички структурирани полета извлечени от Gemini
- **Описание:** резюме на документа
- **Оригинален документ:** сканираното изображение

### 5. Архив
Таб **"Архив"** показва всички сканирани документи на потребителя (съхранени в MongoDB). Функции:
- **Преглед** — модален прозорец с изображение, извлечени полета и резюме
- **Чат** — „Отвори в архивара" зарежда сесията и отваря Q&A без повторно сканиране
- **Изтегли PDF** — генерира PDF директно от историята
- **Премахни от архива** — изтриване на отделен документ (с потвърждение)
- **Изчисти архива** — изтриване на всички документи (с потвърждение)
- **Търсене** по ключова дума в резюме, тип и полета

---

## Автентикация

Достъпът е ограничен до акаунти с домейн **@erida.ai** чрез Firebase Authentication (Google Sign-In). При опит за вход с друг Google акаунт системата отказва достъп и показва съобщение за грешка.

Backend-ът верифицира Firebase ID token при всяка заявка (`backend/auth.py`) — с `firebase-admin` SDK или JWT decode fallback при липса на service account.

За локален dev без Firebase credentials: `VITE_DEV_BYPASS_AUTH=true` в `.env` на frontend-а.

## Инфраструктура (Terraform)

Всички cloud ресурси се управляват от `terraform/`:

| Ресурс | Описание |
|---|---|
| `google_artifact_registry_repository` | Docker registry за образа |
| `google_service_account` + IAM | Cloud Run identity с достъп до Secret Manager |
| `google_secret_manager_secret` | `GEMINI_API_KEY` и `MONGODB_URI` |
| `google_cloud_run_v2_service` | Backend сервис |
| `mongodbatlas_cluster` | M0 free tier, GCP europe-west1 |
| `mongodbatlas_database_user` | App потребител с readWrite достъп |

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars   # попълни API keys
terraform init
terraform apply
```

> **При нов проект:** виж `terraform/IMPORT.md` за import на вече съществуващи ресурси.

## Production deployment

**Frontend:** Firebase Hosting → `https://erida-tools.web.app`  
**Backend:** Google Cloud Run (`virtual-archive`, `europe-west1`) — управляван от Terraform

```bash
# Инфраструктура (първи път или при промяна на config)
cd terraform && terraform apply

# Backend образ → Cloud Run (използва текущия gcloud project)
./deploy-backend.sh      # docker buildx (linux/amd64) + push + gcloud run deploy

# Frontend → Firebase Hosting
./deploy-frontend.sh     # build + firebase deploy
```

`firebase.json` конфигурира Firebase Hosting да проксира `/api/**` заявки към Cloud Run service-а, а всичко останало — към `index.html`.

> **Бележка:** `deploy-backend.sh` build-ва изрично за `linux/amd64` — Cloud Run не приема arm64 образи, каквито Mac Apple Silicon генерира по подразбиране.

## Стартиране локално

### Изисквания
- Python 3.12+
- Node.js 20+
- Docker (за локален MongoDB)
- Gemini API key от [aistudio.google.com](https://aistudio.google.com)
- Уеб камера

### Настройка

```bash
# 1. Клонирай проекта
git clone <repo-url>
cd virtual-archive

# 2. Конфигурирай
cp .env.example .env
# Редактирай .env и попълни GEMINI_API_KEY

# 3. Стартирай MongoDB локално
docker run -d --name mongo-archive -p 27017:27017 mongo:7

# 4. Стартирай (инсталира зависимости, build-ва React, стартира сървъра)
./start.sh
```

Отвори браузъра на **http://localhost:8000**.

### Dev режим (с hot reload)

```bash
# Терминал 1 — backend
.venv/bin/python3 -m uvicorn backend.main:app --reload --port 8000

# Терминал 2 — frontend
cd frontend
VITE_DEV_BYPASS_AUTH=true npm run dev  # → http://localhost:5175
```

---

## Конфигурация

| Променлива | Описание |
|---|---|
| `GEMINI_API_KEY` | API ключ от aistudio.google.com (задължителен) |
| `MONGODB_URI` | MongoDB connection string (по подразбиране: `mongodb://localhost:27017`) |
| `MONGODB_DB` | Име на базата (по подразбиране: `virtual_archive`) |
| `VITE_DEV_BYPASS_AUTH` | `true` — заобикаля Firebase auth в dev режим |

При липса на `GEMINI_API_KEY` сървърът отказва да стартира.

### Получаване на API ключ
1. Отиди на [aistudio.google.com](https://aistudio.google.com)
2. Кликни **"Get API key"** → **"Create API key"**
3. Постави ключа в `.env` като `GEMINI_API_KEY=...`

---

## Архитектура

```
virtual-archive/
├── backend/
│   ├── main.py                # FastAPI: endpoints, auth dependency, MongoDB интеграция
│   ├── models.py              # Pydantic схеми: DocumentAnalysis, DocumentField
│   ├── gemini_client.py       # Google AI SDK wrapper + LRU session cache + restore_session()
│   ├── pdf_generator.py       # PDF класификация с fpdf2
│   ├── database.py            # Motor async клиент, scan counter, save/get/history/delete
│   └── auth.py                # Firebase ID token верификация
├── frontend/
│   └── src/
│       ├── firebase.ts        # Firebase init + GoogleAuthProvider (@erida.ai hint)
│       ├── api.ts             # Authenticated fetch wrapper
│       ├── App.tsx            # Archive модул layout + "Архив" таб
│       ├── components/
│       │   ├── AuthGuard      # @erida.ai domain guard + VITE_DEV_BYPASS_AUTH
│       │   ├── CameraPanel    # Live camera feed + capture
│       │   ├── ScanOverlay    # Лазерна анимация
│       │   ├── ResultsPanel   # Показва StandardResult
│       │   ├── ChatPanel      # Q&A интерфейс
│       │   ├── HistoryPanel   # Архив на сканиранията + търсене + изчистване
│       │   ├── HistoryPreview # Модален преглед + вграден чат + изтриване
│       │   └── Footer         # Показва активния AI модел (/api/health)
│       │   └── results/
│       │       └── StandardResult    # Динамичен резултат с fields[] от Gemini
│       └── hooks/
│           ├── useCamera          # MediaDevices abstraction
│           ├── useSession         # Archive модул API state + exportPdf()
│           └── useHistory         # Архив API state + restore() + deleteDocument()
├── terraform/
│   ├── main.tf                # Providers (Google + MongoDB Atlas)
│   ├── apis.tf                # GCP API enablement
│   ├── iam.tf                 # Service account + Secret Manager binding
│   ├── registry.tf            # Artifact Registry
│   ├── secrets.tf             # Secret Manager (GEMINI_API_KEY, MONGODB_URI)
│   ├── cloudrun.tf            # Cloud Run service
│   ├── atlas.tf               # MongoDB Atlas cluster + user + IP allowlist
│   └── terraform.tfvars.example
├── firebase.json              # Firebase Hosting + Cloud Run rewrites
├── .env.example               # Шаблон за локална конфигурация
├── deploy-backend.sh          # Build + push + Cloud Run deploy
├── deploy-frontend.sh         # Build + Firebase Hosting deploy
├── start.sh                   # Едно команда за стартиране локално
└── Dockerfile                 # Multi-stage build: React + FastAPI
```

**Stack:** FastAPI · Google Gemini (`gemini-3.1-flash-lite`) · MongoDB (Motor) · Firebase Auth · Firebase Hosting · Cloud Run · React · TypeScript · Vite · TailwindCSS · Framer Motion · fpdf2

### API endpoints

| Method | Path | Описание |
|---|---|---|
| `GET` | `/api/health` | Активен AI модел |
| `POST` | `/api/analyze` | Анализира изображение, връща динамични fields + quick_questions |
| `POST` | `/api/chat` | Задава въпрос в контекста на вече сканиран документ |
| `GET` | `/api/export/{session_id}` | Генерира и сваля класифициран PDF |
| `GET` | `/api/history` | Връща пагинирана история (поддържа `?q=` за търсене) |
| `GET` | `/api/history/{doc_id}` | Единичен документ с изображение |
| `DELETE` | `/api/history/{doc_id}` | Изтрива единичен документ |
| `DELETE` | `/api/history` | Изтрива всички документи на потребителя |
| `POST` | `/api/history/{doc_id}/restore` | Възстановява документ и чат сесия от архива |
