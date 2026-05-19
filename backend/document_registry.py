from dataclasses import dataclass, field


@dataclass
class DocumentType:
    type_id:         str
    display_name_bg: str
    quick_questions: list[str] = field(default_factory=list)


REGISTRY: list[DocumentType] = [
    DocumentType(
        type_id="contract",
        display_name_bg="Договор",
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
        quick_questions=[
            "Напиши резюме на документа в 3 изречения.",
            "Какви са ключовите дати в документа?",
            "Има ли финансови задължения или суми?",
            "Кои са страните/организациите в документа?",
        ],
    ),
]

BY_ID: dict[str, DocumentType] = {dt.type_id: dt for dt in REGISTRY}
