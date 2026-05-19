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

from backend import gemini_client, network_health, pdf_generator
from backend.demo import cache as demo_cache
from backend.document_registry import REGISTRY, BY_ID, get_by_size
from backend.models import DocumentAnalysis

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
FRONTEND_DIST  = Path(__file__).parent.parent / "frontend" / "dist"

# Съхранява analysis + image bytes за всяка активна сесия (LRU, max 20)
_session_store: OrderedDict[str, tuple[DocumentAnalysis, bytes]] = OrderedDict()
MAX_STORE = 20


def _save_session(session_id: str, analysis: DocumentAnalysis, image_bytes: bytes) -> None:
    if len(_session_store) >= MAX_STORE:
        _session_store.popitem(last=False)
    _session_store[session_id] = (analysis, image_bytes)


@asynccontextmanager
async def lifespan(app: FastAPI):
    if GEMINI_API_KEY:
        gemini_client.init(GEMINI_API_KEY)
    network_health.start()
    yield
    network_health.stop()


app = FastAPI(title="Virtual Archive API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:8000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    online = network_health.is_online()
    return {
        "online":    online,
        "demo_mode": not online or not GEMINI_API_KEY,
        "model":     "gemini-3.1-flash-lite",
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
    demo_mode  = not network_health.is_online() or not GEMINI_API_KEY

    if demo_mode:
        analysis = demo_cache.get_cached(image_bytes)
    else:
        doc_type_hint = get_by_size(len(image_bytes))
        try:
            analysis = gemini_client.analyze_document(
                image_bytes, session_id, extra_prompt=doc_type_hint.extra_prompt
            )
        except Exception as e:
            raise HTTPException(status_code=503, detail=f"Gemini грешка: {e}")

    _save_session(session_id, analysis, image_bytes)

    matched   = BY_ID.get(analysis.document_type)
    questions = matched.quick_questions if matched else REGISTRY[-1].quick_questions

    return {
        "session_id":      session_id,
        "analysis":        analysis.model_dump(),
        "demo_mode":       demo_mode,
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

    demo_mode = not network_health.is_online() or not GEMINI_API_KEY

    if demo_mode:
        answer = demo_cache.get_chat_answer(req.question)
    else:
        try:
            answer = gemini_client.ask_followup(req.session_id, req.question)
        except ValueError as e:
            raise HTTPException(status_code=404, detail=str(e))
        except Exception as e:
            raise HTTPException(status_code=503, detail=f"Gemini грешка: {e}")

    return {"answer": answer, "demo_mode": demo_mode}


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


# ── Serve React SPA (само в production build) ────────────────────────────────

if FRONTEND_DIST.exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")

    @app.get("/{full_path:path}")
    def spa_fallback(full_path: str):
        return FileResponse(FRONTEND_DIST / "index.html")
