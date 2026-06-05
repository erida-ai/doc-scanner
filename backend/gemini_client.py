import json
from collections import OrderedDict

from google import genai
from google.genai import types

from backend.models import DocumentAnalysis, FuelData

MODEL = "gemini-3.1-flash-lite"

_client: genai.Client | None = None
_sessions: OrderedDict[str, genai.chats.Chat] = OrderedDict()
MAX_SESSIONS = 20

BASE_PROMPT = """
Анализирай изображението на документа. Върни САМО валиден JSON без markdown блокове.

Използвай следния формат:
{{
  "document_type": "вж. правила по-долу",
  "vendor_or_parties": "Имена на фирмата/страните или null",
  "date": "Дата и час на издаване или null",
  "total_amount": "Обща стойност с валута или null",
  "summary": "Кратко резюме в 2 изречения",
  "raw_text": "Пълният разпознат текст от документа",
  "fuel_data": null
}}

Правила за document_type:
- "contract"     — договор, споразумение, анекс
- "invoice"      — фактура (данъчна или проформа), без гориво
- "fuel_receipt" — касова бележка или фактура за гориво/Adblue
- За всичко останало — кратко описание на типа на български език (напр.
  "Готварска рецепта", "Медицинско направление", "Диплома", "Писмо", "Снимка" и т.н.)

{extra_prompt}

АКО document_type е "fuel_receipt", замени "fuel_data": null с:
{{
  "plate_number": "Рег. № на МПС или null",
  "fuel_type": "Дизел / Бензин А95 / Бензин А98 / LPG / Adblue",
  "quantity_liters": 47.53,
  "price_per_liter": 2.89,
  "station_name": "Наименование и верига",
  "station_address": "Адрес на обекта",
  "receipt_number": "Номер на бона",
  "vat_amount": 22.90
}}

Езикът на полетата следва езика на документа. Липсващите стойности → null.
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
    fuel_raw = data.pop("fuel_data", None)
    data.pop("raw_text", None)
    fuel = FuelData(**fuel_raw) if fuel_raw else None
    return DocumentAnalysis(**data, fuel_data=fuel)


def analyze_document(image_bytes: bytes, session_id: str) -> DocumentAnalysis:
    assert _client, "gemini_client.init() не е извикан"
    prompt = BASE_PROMPT.format(extra_prompt="")

    chat = _client.chats.create(model=MODEL)
    _store(session_id, chat)

    response = chat.send_message(
        message=[
            types.Part.from_bytes(data=image_bytes, mime_type="image/jpeg"),
            prompt,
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
