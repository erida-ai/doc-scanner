import json
from collections import OrderedDict

from google import genai
from google.genai import types

from backend.models import DocumentAnalysis, ExpenseAnalysis, FuelData

# MODEL = "gemini-2.5-flash"
MODEL = "gemini-3.1-flash-lite"

_client: genai.Client | None = None
_sessions: OrderedDict[str, genai.chats.Chat] = OrderedDict()
MAX_SESSIONS = 20

BASE_PROMPT = """
Анализирай изображението на документа. Върни САМО валиден JSON без markdown блокове.

Използвай следния формат:
{{
  "document_type": "contract | invoice | fuel_receipt | generic",
  "vendor_or_parties": "Имена на фирмата/страните",
  "date": "Дата и час на издаване",
  "total_amount": "Обща стойност с валута",
  "summary": "Кратко резюме в 2 изречения",
  "warnings": "Уловки, скрити такси, неустойки, липсващи подписи или \\"Няма\\"",
  "raw_text": "Пълният разпознат текст от документа",
  "fuel_data": null
}}

Стойностите на document_type:
- "contract"     — договор, споразумение, анекс
- "invoice"      — фактура (данъчна или проформа), без гориво
- "fuel_receipt" — касова бележка или фактура за гориво/Adblue
- "generic"      — всичко друго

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


EXPENSE_PROMPT = """
Анализирай изображението. Върни САМО валиден JSON без markdown блокове.

Първо определи типа документ:
- "receipt"     — касова бележка, фискален бон, бележка за гориво, разписка
- "invoice"     — фактура (данъчна или проформа)
- "unsupported" — всичко друго (договор, лична карта, паспорт, снимка, и т.н.)

Ако document_type е "unsupported", попълни само него и остави останалите полета null.

{
  "document_type": "receipt",
  "merchant_name": "Наименование на търговеца, ресторанта или магазина",
  "date": "Дата на бележката във формат DD.MM.YYYY",
  "total_amount": 45.60,
  "vat_amount": 7.60,
  "currency": "BGN",
  "category": "гориво / ресторант / транспорт / хотел / офис консумативи / друго",
  "notes": "Допълнителни бележки или null"
}

total_amount и vat_amount са числа без валута (само цифри). currency е ISO 4217 код (BGN, EUR, USD...). Липсващите стойности → null.
"""

EXPENSE_FIELDS = {"document_type", "merchant_name", "date", "total_amount", "vat_amount", "currency", "category", "notes"}


def _parse_expense_response(text: str) -> ExpenseAnalysis:
    text = text.strip()
    if text.startswith("```"):
        text = text.split("```")[1]
        if text.startswith("json"):
            text = text[4:]
        text = text.strip()
    data = json.loads(text)
    filtered = {k: v for k, v in data.items() if k in EXPENSE_FIELDS}
    expense = ExpenseAnalysis(**filtered)
    expense.auto_approved = (expense.total_amount is not None and expense.total_amount < 100.0)
    return expense


def analyze_expense(image_bytes: bytes, session_id: str) -> ExpenseAnalysis:
    assert _client, "gemini_client.init() не е извикан"
    chat = _client.chats.create(model=MODEL)
    _store(session_id, chat)

    response = chat.send_message(
        message=[
            types.Part.from_bytes(data=image_bytes, mime_type="image/jpeg"),
            EXPENSE_PROMPT,
        ]
    )

    try:
        return _parse_expense_response(response.text)
    except json.JSONDecodeError:
        response2 = chat.send_message(
            message="Върни САМО чист JSON без никакъв друг текст или markdown."
        )
        return _parse_expense_response(response2.text)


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


def ask_followup(session_id: str, question: str) -> str:
    chat = _sessions.get(session_id)
    if not chat:
        raise ValueError("Сесията е изтекла — сканирайте документа отново.")
    _sessions.move_to_end(session_id)
    response = chat.send_message(message=question)
    return response.text
