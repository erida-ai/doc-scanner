import os
import uuid
from collections import OrderedDict
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

import csv
import io

from backend import gemini_client, pdf_generator
from backend.document_registry import REGISTRY, BY_ID
from backend.models import DocumentAnalysis, ExpenseAnalysis

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
FRONTEND_DIST  = Path(__file__).parent.parent / "frontend" / "dist"

# Съхранява analysis + image bytes за всяка активна сесия (LRU, max 20)
_session_store: OrderedDict[str, tuple[DocumentAnalysis, bytes]] = OrderedDict()
_expense_store: OrderedDict[str, ExpenseAnalysis] = OrderedDict()
_batch_store:   OrderedDict[str, list[dict]] = OrderedDict()
MAX_STORE = 20


def _save_session(session_id: str, analysis: DocumentAnalysis, image_bytes: bytes) -> None:
    if len(_session_store) >= MAX_STORE:
        _session_store.popitem(last=False)
    _session_store[session_id] = (analysis, image_bytes)


def _save_expense(session_id: str, expense: ExpenseAnalysis) -> None:
    if len(_expense_store) >= MAX_STORE:
        _expense_store.popitem(last=False)
    _expense_store[session_id] = expense


def _save_batch(batch_id: str, items: list[dict]) -> None:
    if len(_batch_store) >= MAX_STORE:
        _batch_store.popitem(last=False)
    _batch_store[batch_id] = items


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY не е зададен. Добави го в .env файла.")
    gemini_client.init(GEMINI_API_KEY)
    yield


app = FastAPI(title="Virtual Archive API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:8000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {
        "model": gemini_client.MODEL,
        "document_types": [
            {"type_id": dt.type_id, "display_name": dt.display_name_bg, "questions": dt.quick_questions}
            for dt in REGISTRY
        ],
    }


@app.post("/api/analyze")
async def analyze(file: UploadFile = File(...)):
    image_bytes = await file.read()
    if len(image_bytes) > 20 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Файлът е прекалено голям (макс. 20 MB).")

    session_id = str(uuid.uuid4())

    try:
        analysis = gemini_client.analyze_document(image_bytes, session_id)
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Gemini грешка: {e}")

    _save_session(session_id, analysis, image_bytes)

    matched   = BY_ID.get(analysis.document_type)
    questions = matched.quick_questions if matched else REGISTRY[-1].quick_questions

    return {
        "session_id":      session_id,
        "analysis":        analysis.model_dump(),
        "quick_questions": questions,
    }


class ChatRequest(BaseModel):
    session_id: str
    question:   str


@app.post("/api/chat")
def chat(req: ChatRequest):
    if not req.question.strip():
        raise HTTPException(status_code=400, detail="Въпросът не може да е празен.")
    if len(req.question) > 1000:
        raise HTTPException(status_code=400, detail="Въпросът е прекалено дълъг (макс. 1000 символа).")

    try:
        answer = gemini_client.ask_followup(req.session_id, req.question)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Gemini грешка: {e}")

    return {"answer": answer}


@app.get("/api/export/{session_id}")
def export_pdf(session_id: str):
    entry = _session_store.get(session_id)
    if not entry:
        raise HTTPException(status_code=404, detail="Сесията не е намерена или е изтекла.")

    analysis, image_bytes = entry
    try:
        pdf_bytes = pdf_generator.generate(analysis, image_bytes)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Грешка при генериране на PDF: {e}")

    filename = f"arhiv-{session_id[:8]}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.post("/api/expenses/analyze")
async def analyze_expense(file: UploadFile = File(...)):
    image_bytes = await file.read()
    if len(image_bytes) > 20 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Файлът е прекалено голям (макс. 20 MB).")

    session_id = str(uuid.uuid4())

    try:
        expenses = gemini_client.analyze_expense(image_bytes, session_id)
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Gemini грешка: {e}")

    valid = [e for e in expenses if e.document_type in ("receipt", "invoice")]
    if not valid:
        raise HTTPException(
            status_code=422,
            detail="Документът не е касова бележка или фактура. Моля, сканирайте валиден разходен документ.",
        )

    batch_id = str(uuid.uuid4())
    results = []
    batch_items = []
    for expense in valid:
        sid = str(uuid.uuid4())
        _save_expense(sid, expense)
        results.append({"session_id": sid, "expense": expense.model_dump()})
        batch_items.append({"filename": f"scan-{sid[:8]}", "expense": expense.model_dump(), "error": None})

    _save_batch(batch_id, batch_items)
    return {"batch_id": batch_id, "results": results}


@app.post("/api/expenses/analyze-batch")
async def analyze_expense_batch(files: list[UploadFile] = File(...)):
    if len(files) > 20:
        raise HTTPException(status_code=400, detail="Максимум 20 файла наведнъж.")

    batch_id = str(uuid.uuid4())
    items: list[dict] = []

    for file in files:
        image_bytes = await file.read()
        if len(image_bytes) > 20 * 1024 * 1024:
            items.append({"filename": file.filename, "expense": None, "error": "Файлът е прекалено голям (макс. 20 MB)."})
            continue

        session_id = str(uuid.uuid4())
        try:
            expenses = gemini_client.analyze_expense(image_bytes, session_id)
        except Exception as e:
            items.append({"filename": file.filename, "expense": None, "error": f"Gemini грешка: {e}"})
            continue

        valid = [e for e in expenses if e.document_type in ("receipt", "invoice")]
        if not valid:
            items.append({"filename": file.filename, "expense": None, "error": "Не е касова бележка или фактура."})
            continue

        for i, expense in enumerate(valid):
            sid = str(uuid.uuid4())
            _save_expense(sid, expense)
            label = file.filename if len(valid) == 1 else f"{file.filename} ({i + 1}/{len(valid)})"
            items.append({"filename": label, "expense": expense.model_dump(), "error": None})

    _save_batch(batch_id, items)
    return {"batch_id": batch_id, "results": items}


@app.get("/api/expenses/export-batch/{batch_id}")
def export_expense_batch_csv(batch_id: str):
    items = _batch_store.get(batch_id)
    if not items:
        raise HTTPException(status_code=404, detail="Batch-ът не е намерен или е изтекъл.")

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Файл", "Дата", "Търговец", "Категория", "Сума", "ДДС", "Валута", "Статус"])
    for item in items:
        if item["error"]:
            writer.writerow([item["filename"], "", "", "", "", "", "", f"Грешка: {item['error']}"])
        else:
            e = item["expense"]
            writer.writerow([
                item["filename"],
                e["date"] or "",
                e["merchant_name"] or "",
                e["category"] or "",
                f"{e['total_amount']:.2f}" if e["total_amount"] is not None else "",
                f"{e['vat_amount']:.2f}"   if e["vat_amount"]   is not None else "",
                e["currency"] or "",
                "Одобрен" if e["auto_approved"] else "Чака одобрение",
            ])

    csv_bytes = output.getvalue().encode("utf-8-sig")
    return Response(
        content=csv_bytes,
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="batch-{batch_id[:8]}.csv"'},
    )


@app.get("/api/expenses/export/{session_id}")
def export_expense_csv(session_id: str):
    expense = _expense_store.get(session_id)
    if not expense:
        raise HTTPException(status_code=404, detail="Сесията не е намерена или е изтекла.")

    output = io.StringIO()
    writer = csv.writer(output)
    currency = expense.currency or "?"
    writer.writerow(["Дата", "Търговец", "Категория", f"Сума ({currency})", f"ДДС ({currency})", "Статус"])
    writer.writerow([
        expense.date or "",
        expense.merchant_name or "",
        expense.category or "",
        f"{expense.total_amount:.2f}" if expense.total_amount is not None else "",
        f"{expense.vat_amount:.2f}" if expense.vat_amount is not None else "",
        "Одобрен" if expense.auto_approved else "Чака одобрение",
    ])

    csv_bytes = output.getvalue().encode("utf-8-sig")
    return Response(
        content=csv_bytes,
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="razhod-{session_id[:8]}.csv"'},
    )


# ── Serve React SPA (само в production build) ────────────────────────────────

if FRONTEND_DIST.exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")

    @app.get("/{full_path:path}")
    def spa_fallback(full_path: str):
        return FileResponse(FRONTEND_DIST / "index.html")
