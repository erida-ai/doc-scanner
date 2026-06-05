import json
from collections import OrderedDict

from google import genai
from google.genai import types

from backend.models import DocumentAnalysis

MODEL = "gemini-3.1-flash-lite"

_client: genai.Client | None = None
_sessions: OrderedDict[str, genai.chats.Chat] = OrderedDict()
MAX_SESSIONS = 20

BASE_PROMPT = """
Анализирай изображението на документа. Върни САМО валиден JSON без markdown блокове.

{
  "document_type": "кратко описание на типа на документа на български",
  "summary": "2-3 изречения резюме на съдържанието",
  "fields": [
    {"label": "Наименование на полето", "value": "Стойност"}
  ],
  "quick_questions": [
    "Въпрос 1?",
    "Въпрос 2?",
    "Въпрос 3?",
    "Въпрос 4?"
  ]
}

Правила:
- document_type: кратък тип на документа на езика на документа (напр. "Фактура", "Договор", "Готварска рецепта", "Диплома", "Касова бележка", "Медицинско направление")
- summary: задължително, 1-2 кратки изречения на езика на документа в информативен стил; не започвай с „Това е"; директно посочи типа и съдържанието (пр. „Касова бележка от Shell за 45 л дизел на стойност 130 лв.")
- fields: 4-8 ключови полета специфични за конкретния тип документ, например:
    Фактура       → Издател, Получател, Фактурен №, Дата, Стойност без ДДС, ДДС, Краен срок
    Договор       → Страни, Предмет, Срок, Стойност, Дата на подписване
    Горивна бележка → Рег. №, Вид гориво, Количество, Цена/л, Обща сума, Бензиностанция
    Рецепта       → Продукти, Порции, Време за приготвяне, Калории
    Пропускай полета с неизвестна или липсваща стойност
- quick_questions: точно 4 въпроса подходящи за чат с AI относно ТОЗИ конкретен документ
"""


def init(api_key: str) -> None:
    global _client
    _client = genai.Client(api_key=api_key)


def _store(session_id: str, chat) -> None:
    if len(_sessions) >= MAX_SESSIONS:
        _sessions.popitem(last=False)
    _sessions[session_id] = chat


def _parse_response(text: str) -> DocumentAnalysis:
    text = text.strip()
    if text.startswith("```"):
        text = text.split("```")[1]
        if text.startswith("json"):
            text = text[4:]
        text = text.strip()
    data = json.loads(text)
    data.pop("raw_text", None)
    return DocumentAnalysis(**data)


def analyze_document(image_bytes: bytes, session_id: str) -> DocumentAnalysis:
    assert _client, "gemini_client.init() не е извикан"

    chat = _client.chats.create(model=MODEL)
    _store(session_id, chat)

    response = chat.send_message(
        message=[
            types.Part.from_bytes(data=image_bytes, mime_type="image/jpeg"),
            BASE_PROMPT,
        ]
    )

    try:
        return _parse_response(response.text)
    except json.JSONDecodeError:
        response2 = chat.send_message(
            message="Върни САМО чист JSON без никакъв друг текст или markdown."
        )
        return _parse_response(response2.text)


def restore_session(session_id: str, image_bytes: bytes, analysis_summary: str) -> None:
    """Re-establishes Gemini chat context for a historical document."""
    assert _client, "gemini_client.init() не е извикан"
    chat = _client.chats.create(model=MODEL)
    _store(session_id, chat)
    chat.send_message(
        message=[
            types.Part.from_bytes(data=image_bytes, mime_type="image/jpeg"),
            f"Това е вече анализиран документ. Предишен анализ:\n\n{analysis_summary}\n\nОтговаряй на последващи въпроси за него.",
        ]
    )


def ask_followup(session_id: str, question: str) -> str:
    chat = _sessions.get(session_id)
    if not chat:
        raise ValueError("Сесията е изтекла — заредете документа отново от История.")
    _sessions.move_to_end(session_id)
    response = chat.send_message(message=question)
    return response.text
