# Дигиталният Архивар

Система за мигновена дигитализация и AI анализ на хартиени документи. Посетителят поставя физически документ под камера — системата го разпознава, структурира, отговаря на въпроси и генерира класифициран PDF архив.

Изградена върху **Google Gemini** (`gemini-3.1-flash-lite`) чрез Google AI SDK. Достъпна на живо на **https://erida-tools.web.app** (изисква @erida.ai акаунт).

---

## Какво прави системата

### 1. Сканиране
Камерата (уеб камера или таблет) заснема документа. Лазерна анимация визуализира процеса на анализ.

### 2. Структуриран анализ
За ~2 секунди Gemini извлича ключовата информация и я показва структурирано:

| Тип документ | Извлечени данни |
|---|---|
| **Договор** | Страни, срок, стойност, клаузи за неустойки и прекратяване |
| **Фактура** | Издател, получател, артикули, ДДС, падеж на плащане |
| **Бележка за гориво** | Рег. № на МПС, вид гориво, литри, цена/литър, бензиностанция, ДДС |
| **Касова бележка** | Търговец, дата, обща стойност |

За горивни бележки системата показва специализиран dashboard с метрики — полезен за фирми с автопаркове.

### 3. Предупреждения
Gemini автоматично маркира скрити клаузи, липсващи подписи, неустойки и рискови условия.

### 4. CSV export (модул „Разходи")
Модулът за разходи и командировки обработва касови бележки и генерира CSV файл с всички позиции — удобен за счетоводна обработка.

### 5. Интерактивен Q&A
След сканирането се отваря чат прозорец. Системата помни контекста на документа и отговаря на последващи въпроси без повторно сканиране.

Примерни въпроси (показват се като бутони, различни за всеки тип документ):
- *"Има ли клауза за неустойки и какви са те?"*
- *"Колко литра са заредени и на каква цена на литър?"*
- *"Напиши резюме на английски."*
- *"Подписан ли е документът от всички страни?"*

### 6. PDF класификация
Бутонът **"Класифицирай PDF"** генерира и сваля архивен PDF, съдържащ:

- **Хедър:** тип документ, дата на сканиране, пореден номер (#0001, #0002 …)
- **Атрибути:** всички структурирани полета извлечени от Gemini (страни, дата, стойност, рег. номер, литри, цена/литър и др.) — само попълнените
- **Забележки:** предупреждения маркирани от AI (в оранжево)
- **Описание:** свободният текст с резюмето на документа
- **Оригинален документ:** сканираното изображение

Поредният номер се запазва в `scan_counter.json` и не се нулира при рестарт на сървъра.

---

## Поддържани типове документи

```
договор             →  contract
фактура             →  invoice
бележка за гориво   →  fuel_receipt
обща касова бележка →  generic
```

Новите типове се добавят с един запис в `backend/document_registry.py` — без промяна в логиката.

---

## Автентикация

Достъпът е ограничен до акаунти с домейн **@erida.ai** чрез Firebase Authentication (Google Sign-In). При опит за вход с друг Google акаунт системата отказва достъп и показва съобщение за грешка.

## Production deployment

**Frontend:** Firebase Hosting → `https://erida-tools.web.app`  
**Backend:** Google Cloud Run (`virtual-archive`, `europe-west1`)

```bash
# Frontend → Firebase Hosting
./deploy-frontend.sh     # build + firebase deploy

# Backend → Cloud Run
./deploy-backend.sh      # docker buildx (linux/amd64) + push + gcloud run deploy
```

`firebase.json` конфигурира Firebase Hosting да проксира `/api/**` заявки към Cloud Run service-а, а всичко останало — към `index.html`.

> **Бележка:** `deploy-backend.sh` build-ва изрично за `linux/amd64` — Cloud Run не приема arm64 образи, каквито Mac Apple Silicon генерира по подразбиране.

## Стартиране локално

### Изисквания
- Python 3.12+
- Node.js 20+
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

# 3. Стартирай (инсталира зависимости, build-ва React, стартира сървъра)
./start.sh
```

Отвори браузъра на **http://localhost:8000**.

### Dev режим (с hot reload)

```bash
# Терминал 1 — backend
pip install -r requirements.txt
python3 -m uvicorn backend.main:app --reload --port 8000

# Терминал 2 — frontend
cd frontend
npm install
npm run dev  # → http://localhost:5173
```

---

## Конфигурация

| Променлива | Описание |
|---|---|
| `GEMINI_API_KEY` | API ключ от aistudio.google.com (задължителен) |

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
│   ├── main.py                # FastAPI: /api/analyze, /api/chat, /api/export, /api/health
│   ├── models.py              # Pydantic схеми: DocumentAnalysis, FuelData
│   ├── document_registry.py   # Регистър на типове документи
│   ├── gemini_client.py       # Google AI SDK wrapper + LRU session cache
│   └── pdf_generator.py       # PDF класификация с fpdf2
├── frontend/
│   └── src/
│       ├── firebase.ts        # Firebase init + GoogleAuthProvider (@erida.ai hint)
│       ├── App.tsx            # Archive модул layout + phase routing
│       ├── ExpenseTab.tsx     # Expenses модул layout
│       ├── components/
│       │   ├── AuthGuard      # @erida.ai domain guard (Firebase Auth)
│       │   ├── ModuleSelector # Начален екран за избор на модул
│       │   ├── CameraPanel    # Live camera feed + capture
│       │   ├── ScanOverlay    # Лазерна анимация
│       │   ├── ResultsPanel   # Routing към FuelResult / StandardResult
│       │   ├── ChatPanel      # Q&A интерфейс
│       │   ├── Footer         # Показва активния AI модел (/api/health)
│       │   ├── results/
│       │   │   ├── FuelResult        # Dashboard за горивни бележки
│       │   │   └── StandardResult    # Стандартен резултат (договор, фактура…)
│       │   └── expenses/
│       │       ├── ExpenseResult     # Резултат за единичен разход
│       │       └── BatchExpenseResult # Резултат при групово сканиране
│       └── hooks/
│           ├── useCamera          # MediaDevices abstraction
│           ├── useSession         # Archive модул API state + exportPdf()
│           └── useExpenseSession  # Expenses модул API state + exportCsv()
├── scan_counter.json          # Пореден номер на сканиранията (auto-generated)
├── firebase.json              # Firebase Hosting + Cloud Run rewrites
├── .env.example               # Шаблон за конфигурация
├── start.sh                   # Едно команда за стартиране
└── Dockerfile                 # Multi-stage build: React + FastAPI
```

**Stack:** FastAPI · Google Gemini (`gemini-3.1-flash-lite`) · Firebase Auth · Firebase Hosting · Cloud Run · React · TypeScript · Vite · TailwindCSS · Framer Motion · fpdf2

### API endpoints

| Method | Path | Описание |
|---|---|---|
| `GET` | `/api/health` | Активен модел и регистър на типове документи |
| `POST` | `/api/analyze` | Анализира изображение, връща структуриран резултат |
| `POST` | `/api/chat` | Задава въпрос в контекста на вече сканиран документ |
| `GET` | `/api/export/{session_id}` | Генерира и сваля класифициран PDF |
| `POST` | `/api/expenses/analyze` | Анализира изображение на касова бележка |
| `POST` | `/api/expenses/analyze-batch` | Групов анализ на множество касови бележки |
| `GET` | `/api/expenses/export/{session_id}` | Сваля CSV за единична бележка |
| `GET` | `/api/expenses/export-batch/{batch_id}` | Сваля CSV за групово сканиране |

