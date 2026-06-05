import base64
import json
import os
import uuid
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, File, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from backend import auth as auth_module, database, gemini_client, pdf_generator
from backend.models import DocumentAnalysis

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
MONGODB_URI    = os.environ.get("MONGODB_URI", "mongodb://localhost:27017")
MONGODB_DB     = os.environ.get("MONGODB_DB", "virtual_archive")
COUNTER_FILE   = Path("scan_counter.json")
FRONTEND_DIST  = Path(__file__).parent.parent / "frontend" / "dist"

GENERIC_QUESTIONS = [
    "Какво е основното съдържание на документа?",
    "Какви действия трябва да предприема?",
    "Какви са важните дати и срокове?",
    "Има ли правни или финансови задължения?",
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY не е зададен. Добави го в .env файла.")

    gemini_client.init(GEMINI_API_KEY)
    auth_module.init()
    database.init(MONGODB_URI, MONGODB_DB)

    # Seed MongoDB counter from existing scan_counter.json (migration)
    if COUNTER_FILE.exists():
        try:
            data = json.loads(COUNTER_FILE.read_text())
            await database.seed_counter(data.get("count", 0))
        except Exception:
            pass

    yield


app = FastAPI(title="Virtual Archive API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"http://localhost:\d+",
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Auth dependency ──────────────────────────────────────────────────────────

async def current_user(authorization: str | None = Header(default=None)) -> str:
    try:
        return auth_module.get_user_id(authorization)
    except ValueError:
        raise HTTPException(status_code=401, detail="Неоторизиран достъп.")


# ── Endpoints ────────────────────────────────────────────────────────────────

@app.get("/api/health")
def health():
    return {"model": gemini_client.MODEL}


@app.post("/api/analyze")
async def analyze(
    file: UploadFile = File(...),
    authorization: str | None = Header(default=None),
):
    user_id = await current_user(authorization)
    image_bytes = await file.read()
    if len(image_bytes) > 20 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Файлът е прекалено голям (макс. 20 MB).")

    session_id = str(uuid.uuid4())

    try:
        analysis = gemini_client.analyze_document(image_bytes, session_id)
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Gemini грешка: {e}")

    scan_number = await database.next_scan_number()
    await database.save_document(session_id, user_id, analysis.model_dump(), image_bytes, scan_number)

    return {
        "session_id":      session_id,
        "analysis":        analysis.model_dump(),
        "quick_questions": analysis.quick_questions or GENERIC_QUESTIONS,
        "scan_number":     scan_number,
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
async def export_pdf(
    session_id: str,
    authorization: str | None = Header(default=None),
):
    user_id = await current_user(authorization)
    doc = await database.get_document(session_id)
    if not doc or doc["user_id"] != user_id:
        raise HTTPException(status_code=404, detail="Документът не е намерен.")

    analysis    = DocumentAnalysis(**doc["analysis"])
    image_bytes = base64.b64decode(doc["image_b64"])
    scan_number = doc["scan_number"]

    try:
        pdf_bytes = pdf_generator.generate(analysis, image_bytes, scan_number)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Грешка при генериране на PDF: {e}")

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="arhiv-{session_id[:8]}.pdf"'},
    )


@app.get("/api/history")
async def get_history(
    limit: int = 20,
    skip: int = 0,
    q: str = "",
    authorization: str | None = Header(default=None),
):
    user_id = await current_user(authorization)
    docs, total = await database.get_history(user_id, min(limit, 50), skip, q)
    return {"documents": docs, "total": total}


@app.get("/api/history/{doc_id}")
async def get_history_document(
    doc_id: str,
    authorization: str | None = Header(default=None),
):
    user_id = await current_user(authorization)
    doc = await database.get_document(doc_id)
    if not doc or doc["user_id"] != user_id:
        raise HTTPException(status_code=404, detail="Документът не е намерен.")
    return doc


@app.delete("/api/history/{doc_id}")
async def delete_document(
    doc_id: str,
    authorization: str | None = Header(default=None),
):
    user_id = await current_user(authorization)
    deleted = await database.delete_document(doc_id, user_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Документът не е намерен.")
    return {"deleted": True}


@app.delete("/api/history")
async def delete_history(
    authorization: str | None = Header(default=None),
):
    user_id = await current_user(authorization)
    deleted = await database.clear_history(user_id)
    return {"deleted": deleted}


@app.post("/api/history/{doc_id}/restore")
async def restore_document(
    doc_id: str,
    authorization: str | None = Header(default=None),
):
    user_id = await current_user(authorization)
    doc = await database.get_document(doc_id)
    if not doc or doc["user_id"] != user_id:
        raise HTTPException(status_code=404, detail="Документът не е намерен.")

    image_bytes      = base64.b64decode(doc["image_b64"])
    analysis_summary = json.dumps(doc["analysis"], ensure_ascii=False)

    try:
        gemini_client.restore_session(doc_id, image_bytes, analysis_summary)
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Gemini грешка: {e}")

    questions = doc["analysis"].get("quick_questions") or GENERIC_QUESTIONS

    return {
        "session_id":      doc_id,
        "analysis":        doc["analysis"],
        "quick_questions": questions,
    }


# ── Serve React SPA (само в production build) ────────────────────────────────

if FRONTEND_DIST.exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")

    @app.get("/{full_path:path}")
    def spa_fallback(full_path: str):
        return FileResponse(FRONTEND_DIST / "index.html")
