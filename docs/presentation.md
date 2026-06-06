Учебен план за лекция: "NoSQL & AI: Новата парадигма в управлението на данни"
Аудитория: Студенти в Стопански факултет, Софийски университет "Св. Климент Охридски"

Продължителност: 3 - 4 астрономически часа (с включени почивки и време за Q&A)
Лектор: Атанас Попов, CTO, Erida.ai

Модул 1: Дигиталната трансформация и Облачните технологии (45 минути)

Фокус: Бизнес контекстът на облака и защо модерните организации преминават към изкуствен интелект.

Въведение и контекст (10 мин)

Как се промениха бизнес данните през последните 10 години (от структурирани ERP таблици към неструктуриран мултимедиен поток).

Ролята на облака (GCP) като катализатор на иновациите.

Екосистемата на Google Cloud (GCP) (15 мин)

Serverless слой: Cloud Run (автоскалиращи контейнери) и Firebase Hosting (глобален CDN).

Data & AI слой: Firestore (managed NoSQL) и Gemini API (мултимодален LLM).

Security & IaC: Firebase Authentication (domain whitelist) и Terraform (Infrastructure as Code).

Еволюцията на AI: От OCR към Мултимодалност (15 мин)

Разликата между традиционен OCR (оптично разпознаване на символи) и семантично разбиране на документи.

Предимства на Gemini Flash-Lite: ниска латентност, голям контекстен прозорец, изключително ниска цена.

Код пример: как се извиква мултимодалния API с изображение + текстов prompt.

Дискусия (5 мин)

Въпрос: "Кои процеси в организациите ви изискват ръчно въвеждане от хартия?"

Модул 2: Еволюцията на Базите Данни: Въведение в NoSQL (60 минути)

Фокус: Дълбоко разбиране на NoSQL технологиите, видовете архитектури и кога да ги използваме.

Защо релационните (SQL) бази данни се "задъхват"? (15 мин)

Ограничения на твърдата схема (Schema-rigidity).
Проблеми при хоризонтално скалиране (Vertical vs. Horizontal scaling).
Цената на сложните JOIN операции при големи обеми.

Какво всъщност е NoSQL? (15 мин)

ACID транзакции срещу BASE модела (Eventual Consistency).
CAP теоремата — интуитивно обяснение за архитектурни решения.

Класификация на NoSQL базите данни (20 мин)

Document Stores + Key-Value Stores: JSON структура, Firestore; бърз достъп с Redis.
Graph Databases + Wide-Column Stores: Neo4j за мрежи от връзки; Cassandra за IoT и time-series.

Сравнителен бизнес анализ (10 мин)

Таблица: кога избираме SQL и кога NoSQL? — схема, скалиране, транзакции, use cases.

Модул 3: Практически Лаб – Система за Дигитализация и AI Анализ (75 минути)

Фокус: Архитектура, код и жива демонстрация на "Виртуален Архив".

Концептуална архитектура (15 мин)

Пълен поток: React SPA → Firebase Auth → FastAPI → Gemini API → Firestore → PDF/CSV export.
Единственият модул е "Архив" — сканиране и архивиране на произволни документи с PDF export.

Динамичен AI анализ (15 мин)

Prompt дизайн: как инструктираме Gemini да класифицира произволен документ.
Примерни JSON отговори за различни типове: фактура, договор, рецепта.

Firestore и код тур (20 мин)

Документен модел: структурата на колекция "documents"; composite index; атомарен брояч.
gemini_client.py: JSON strip/retry логика; LRU кеш на Chat сесии; restore_session().

Жива демонстрация (15 мин)

Архив: качване → анализ на живо → follow-up чат → PDF export → история с търсене.

Предизвикателства и решения (10 мин)

Markdown в JSON отговорите, сигурност (Auth + Secret Manager), MongoDB → Firestore миграция, Docker amd64 на Apple Silicon.

Модул 4: Бизнес Архитектура, Икономическа Ефективност и Бъдеще (45 минути)

Фокус: Финансово-икономическата страна на стека.

TCO Анализ (15 мин)

Сравнение: традиционна OCR инфраструктура (~€16 200/год.) срещу Serverless (~€75/год.) при 10 000 документа/месец.

Бъдещето на AI и Базите данни (20 мин)

Векторни бази данни и RAG системи: semantic search в архива с embeddings.
Платформи с вграден vector search: Firestore, MongoDB Atlas, pgvector.

Заключение и Q&A (15 мин)

Въпроси, насоки за курсови проекти, кариерно развитие.

Структура на слайдовете (Общо ~60 слайда):

Принцип: 1 тема = 1 слайд. При N теми → overview слайд (1 box с N bullets) + N detail слайда.
При серия свързани слайдове (Rule B) → group overview + оригиналните слайдове непроменени.
Code слайдовете (code блок + пояснителни панели) остават непроменени.

Slide 1:  Заглавен слайд
Slide 2:  Програма — 4 модула с времетраене (ИЗКЛЮЧЕН от преструктурирането)

--- Модул 1 ---
Slide 3:  Раздел 01: Облакът като основа на AI

[Rule A: Основни стълбове на GCP → overview + 4 detail]
Slide 4:  Overview — Основни стълбове на GCP (4 bullets)
Slide 5:  Модернизация на инфраструктурата (on-premise → облак, CapEx → OpEx)
Slide 6:  Управление на данни & Big Data (BigQuery, анализи в реално време)
Slide 7:  Изкуствен интелект & ML (Vertex AI, Gemini, автоматизация)
Slide 8:  Модернизация на приложенията (GKE, контейнери, микроуслуги)

[Slides 9-12 — GCP Екосистема group + Security → преместени в Модул 3, след Архитектура]

[Rule A: OCR vs AI → overview + 2 detail]
Slide 13: Overview — От OCR към Семантичен AI (2 bullets)
Slide 14: Традиционен OCR — ограничения
Slide 15: Мултимодален AI (Gemini) — семантично разбиране

[Rule A: Gemini Flash-Lite → overview + 2 detail]
Slide 16: Overview — Gemini Flash-Lite (2 bullets)
Slide 17: Скорост и контекст
Slide 18: Цена и мултимодалност

Slide 19: Gemini Flash-Lite — код пример (code слайд, непроменен)

--- Модул 2 ---
Slide 20: Раздел 02: Въведение в NoSQL

[Rule A: Защо SQL → overview + 3 detail]
Slide 21: Overview — Защо SQL се "задъхва" при Big Data (3 bullets)
Slide 22: Schema Rigidity
Slide 23: Вертикално скалиране (Scale Up vs Scale Out)
Slide 24: JOIN при голям обем (O(n²) сложност)

[Rule A: BASE vs ACID → overview + 2 detail]
Slide 25: Overview — BASE срещу ACID (2 bullets)
Slide 26: ACID — строги транзакционни гаранции
Slide 27: BASE — гъвкавост и наличност + аналогия

[Rule A: CAP → overview + визуализация + таблица]
Slide 28: Overview — CAP Теоремата (3 bullets: C, A, P)
Slide 29: CAP — трите свойства (визуален cap3 grid)
Slide 30: CAP — кои системи избират какво (таблица)

[Rule B: 4 NoSQL Модела → group overview + 2 слайда непроменени]
Slide 31: Group overview — 4 NoSQL Модела (4 bullets)
Slide 32: NoSQL: Document Stores & Key-Value Stores
Slide 33: NoSQL: Graph Databases & Wide-Column Stores

Slide 34: Сравнителна таблица SQL срещу NoSQL (единичен елемент, непроменен)

--- Модул 3 ---
Slide 35: Раздел 03: Практически лаб — Виртуален Архив
Slide 36: Системна архитектура — поток на данните (непроменен)

[Преместени от Модул 1 — GCP технологиите в проекта]
Slide 37: Модернизация на приложенията (GKE, контейнери, микроуслуги)
Slide 38: Group overview — GCP Екосистема (Serverless / Data & AI / Security & IaC)
Slide 39: GCP Serverless слой (Cloud Run + Firebase Hosting)
Slide 40: GCP Data & AI слой (Firestore + Gemini API)
Slide 41: GCP Security & IaC (Firebase Auth + Terraform)

Slide 42: Динамичен AI анализ — prompt дизайн (code слайд, непроменен)
Slide 38: Динамичен AI анализ — примерни JSON отговори (code слайд, непроменен)
Slide 39: Firestore — документен модел и composite index (code слайд, непроменен)
Slide 40: Код: JSON strip + retry стратегия (code слайд, непроменен)
Slide 41: Код: LRU кеш на Gemini Chat сесии (code слайд, непроменен)

[Rule A: Демо → overview + 2 detail]
Slide 42: Overview — Жива демонстрация (4 bullets)
Slide 43: Стъпки на живо (6 numbered steps)
Slide 44: PDF Export & История с търсене

[Rule A: Код тур → overview + 2 detail]
Slide 45: Overview — Код тур (2 bullets)
Slide 46: Backend файлове
Slide 47: Frontend файлове

[Rule B: Предизвикателства → group overview + 2 слайда непроменени]
Slide 48: Group overview — Предизвикателства & Решения (4 bullets)
Slide 49: Предизвикателства: Markdown в JSON + Сигурност
Slide 50: Предизвикателства: MongoDB → Firestore + Docker amd64

--- Модул 4 ---
Slide 51: Раздел 04: Бизнес обосновка и Бъдеще

[Rule A: TCO → overview + 2 detail]
Slide 52: Overview — TCO Анализ (2 bullets + callout)
Slide 53: Традиционен OCR стек — разходи
Slide 54: Serverless стек — разходи + callout

[Rule A: Вектори & RAG → overview + 4 detail]
Slide 55: Overview — Векторни бази данни и RAG (4 bullets)
Slide 56: Какво е Embedding?
Slide 57: Вграден vector search — платформи
Slide 58: RAG — Retrieval-Augmented Generation
Slide 59: Следваща стъпка за Виртуален Архив

Slide 60: Q&A, ресурси и идеи за проекти
