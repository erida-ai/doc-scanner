# CLAUDE.md — Дигиталният Архивар

## Команди

```bash
# Backend (dev, hot reload)
python3 -m uvicorn backend.main:app --reload --port 8000

# Frontend (dev)
cd frontend && npm run dev          # → http://localhost:5173

# Frontend (production build)
cd frontend && npm run build        # output → frontend/dist/

# Production (всичко наведнъж)
./start.sh                          # → http://localhost:8000

# Тип-проверка на frontend
cd frontend && npx tsc --noEmit
```

## Архитектура

Хибридна система: React SPA (Vite) + FastAPI backend + Google Gemini AI.

В dev режим Vite проксира `/api/*` към `localhost:8000`. В production FastAPI serve-ва React build-а от `frontend/dist/`.

## Ключови файлове

| Файл | Роля |
|---|---|
| `backend/main.py` | FastAPI app, endpoints, LRU session store |
| `backend/models.py` | Pydantic модели — `DocumentAnalysis`, `FuelData` |
| `backend/gemini_client.py` | Google AI SDK wrapper, LRU chat session cache |
| `backend/pdf_generator.py` | PDF генерация с fpdf2 |
| `backend/document_registry.py` | Регистър на типове документи |
| `backend/network_health.py` | Ping loop → `is_online()` |
| `backend/demo/cache.py` | Offline fallback: routing по размер на файл |
| `backend/demo/data/*.json` | 4 pre-cached Gemini отговора |
| `frontend/src/hooks/useSession.ts` | Цялото app state + API calls |
| `frontend/src/App.tsx` | Layout, бутони, phase routing |
| `scan_counter.json` | Пореден номер на PDF архивите (auto-generated) |

## Конфигурация

`.env` файл в корена (не се commit-ва):
```
GEMINI_API_KEY=...
```

`python-dotenv` зарежда `.env` при старт на uvicorn. При липсващ ключ системата стартира в Demo режим.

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

## Demo режим

Routing по размер на изображението (`get_by_size()` в `document_registry.py`):
- > 200 KB → contract
- 80–200 KB → invoice
- 30–80 KB → fuel_receipt
- < 30 KB → generic

Chat отговорите в demo режим са keyword-based (вж. `backend/demo/cache.py`).

## Добавяне на нов тип документ

1. Добави `DocumentType` запис в `backend/document_registry.py`
2. Създай `backend/demo/data/<type_id>.json` с примерен Gemini отговор
3. При нужда добави keyword handlers в `backend/demo/cache.py`
4. При нужда добави React компонент в `frontend/src/components/results/`

Никаква друга логика не се променя.

## Tailwind / PostCSS

Конфигурацията е в `.js` файлове (не `.ts`) — `ts-node` не е инсталиран:
- `frontend/postcss.config.js`
- `frontend/tailwind.config.js`
- `frontend/package.json` съдържа `"type": "module"`

Кастомни brand цветове: `brand-green` (#00ff88), `brand-dark` (#0a0f1e), `brand-panel` (#111827), `brand-border` (#1f2937).
