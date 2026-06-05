from pydantic import BaseModel, ConfigDict
from typing import Optional


class DocumentField(BaseModel):
    label: str
    value: str


class DocumentAnalysis(BaseModel):
    model_config = ConfigDict(extra="ignore")

    document_type:   str                 = "Документ"
    summary:         Optional[str]       = None
    fields:          list[DocumentField] = []
    quick_questions: list[str]           = []
