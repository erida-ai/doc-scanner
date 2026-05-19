from dataclasses import dataclass, field


@dataclass
class DocumentType:
    type_id:             str
    display_name_bg:     str
    demo_file:           str
    demo_size_threshold: int          # bytes — горна граница за demo routing
    extra_prompt:        str          # добавя се към base prompt в Gemini
    quick_questions:     list[str] = field(default_factory=list)


# Сортирани от най-голям към най-малък threshold — demo cache итерира в този ред
REGISTRY: list[DocumentType] = [
    DocumentType(
        type_id="contract",
        display_name_bg="Договор",
        demo_file="contract_bg.json",
        demo_size_threshold=200_000,
        extra_prompt=(
            "Обърни специално внимание на клаузи за неустойки, автоматично подновяване, "
            "срок на договора и задължения на страните."
        ),
        quick_questions=[
            "Има ли клауза за неустойки и какви са те?",
            "Какъв е срокът на договора и условията за прекратяване?",
            "Какви са задълженията на всяка от страните?",
            "Подписан ли е документът от всички страни?",
        ],
    ),
    DocumentType(
        type_id="invoice",
        display_name_bg="Фактура",
        demo_file="invoice_bg.json",
        demo_size_threshold=80_000,
        extra_prompt=(
            "Извлечи номер на фактурата, ЕИК/ДДС номер на издателя, "
            "падеж на плащане и разбивка на артикулите."
        ),
        quick_questions=[
            "Какъв е крайният срок за плащане?",
            "Каква е стойността на ДДС?",
            "Има ли отстъпки или допълнителни такси?",
            "Напиши резюме на фактурата на английски.",
        ],
    ),
    DocumentType(
        type_id="fuel_receipt",
        display_name_bg="Бележка за гориво",
        demo_file="fuel_receipt.json",
        demo_size_threshold=30_000,
        extra_prompt=(
            "Ако документът е касова бележка или фактура за гориво (бензиностанция, "
            "Лукойл, Shell, OMV, Eco и др.), ЗАДЪЛЖИТЕЛНО попълни fuel_data обекта. "
            "Потърси регистрационния номер на МПС — може да е изписан като рег. №, "
            "автомобил, кола, plate, vehicle. Ако го няма, върни null."
        ),
        quick_questions=[
            "Какъв е регистрационният номер на автомобила?",
            "Колко литра са заредени и на каква цена на литър?",
            "Каква е стойността на ДДС?",
            "На коя бензиностанция е заредено и на какъв адрес?",
        ],
    ),
    DocumentType(
        type_id="generic",
        display_name_bg="Документ",
        demo_file="generic_receipt.json",
        demo_size_threshold=0,          # fallback — catch-all
        extra_prompt="",
        quick_questions=[
            "Напиши резюме на документа в 3 изречения.",
            "Какви са ключовите дати в документа?",
            "Има ли финансови задължения или суми?",
            "Кои са страните/организациите в документа?",
        ],
    ),
]

# Индекс по type_id за O(1) lookup
BY_ID: dict[str, DocumentType] = {dt.type_id: dt for dt in REGISTRY}


def get_by_size(size_bytes: int) -> DocumentType:
    """Връща типа документ по размер на файла — използва се само в demo режим."""
    for doc_type in REGISTRY:
        if size_bytes > doc_type.demo_size_threshold:
            return doc_type
    return REGISTRY[-1]  # generic fallback
