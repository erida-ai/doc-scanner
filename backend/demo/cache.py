import json
import pathlib

from backend.document_registry import get_by_size
from backend.models import DocumentAnalysis, FuelData

DATA_DIR = pathlib.Path(__file__).parent / "data"

# Кеширани отговори на чест въпроси — keyword matching
_CHAT_CANNED: dict[str, str] = {
    # Договор
    "неустойк": (
        "Да, в чл. 12.3 е предвидена неустойка от 0.5% на ден върху забавената сума, "
        "но не повече от 10% от общата стойност на договора."
    ),
    "прекратяван": (
        "Договорът може да бъде прекратен с 30-дневно писмено предизвестие от всяка страна. "
        "При виновно неизпълнение — незабавно, без предизвестие."
    ),
    "подписан": (
        "Документът е подписан от Страна А (управител), но липсва подпис и печат на Страна Б."
    ),
    "задължени": (
        "Страна А се задължава да достави услугата в срок. "
        "Страна Б се задължава да заплати в рамките на 14 дни след издаване на фактура."
    ),
    # Фактура
    "срок":    "Крайният срок за плащане е 14 дни от датата на издаване на фактурата.",
    "ддс":     "ДДС (20%) е в размер на 22.90 лв.",
    "отстъпк": "Няма посочени отстъпки или допълнителни такси в документа.",
    "резюме":  (
        "This agreement establishes a service contract between the parties for the provision "
        "of IT consulting services over a 12-month period, with automatic renewal unless "
        "terminated 30 days prior to expiry."
    ),
    # Горивна бележка
    "регистрацион": "Регистрационният номер на автомобила, посочен на бележката, е СА4821КХ.",
    "колич":        "Заредените са 47.56 литра дизел.",
    "цена":         "Цената на дизела е 2.889 лв/литър. Общата сума е 137.42 лв. с ДДС.",
    "бензиностанц": "Зареждането е извършено на Лукойл, бул. Цариградско шосе 128, София.",
    "адрес":        "Адресът на бензиностанцията е бул. Цариградско шосе 128, София.",
    # Generic
    "дат":     "Ключовите дати в документа: издаден на 17.05.2026 г.",
    "сум":     "Общата финансова стойност, посочена в документа, е 137.42 лв.",
    "страни":  "В документа са посочени Лукойл България ЕООД като издател.",
}

_DEFAULT_CHAT = "Въз основа на сканирания документ тази информация не е открита в текста."


def _load(filename: str) -> DocumentAnalysis:
    path = DATA_DIR / filename
    raw = json.loads(path.read_text(encoding="utf-8"))
    fuel_raw = raw.pop("fuel_data", None)
    raw.pop("raw_text", None)
    fuel = FuelData(**fuel_raw) if fuel_raw else None
    return DocumentAnalysis(**raw, fuel_data=fuel)


def get_cached(image_bytes: bytes) -> DocumentAnalysis:
    doc_type = get_by_size(len(image_bytes))
    return _load(doc_type.demo_file)


def get_chat_answer(question: str) -> str:
    q = question.lower()
    for keyword, answer in _CHAT_CANNED.items():
        if keyword in q:
            return answer
    return _DEFAULT_CHAT
