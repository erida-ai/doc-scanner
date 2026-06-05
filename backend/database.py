import base64
from datetime import datetime, timezone

from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ReturnDocument

_client: AsyncIOMotorClient | None = None
_db = None


def init(uri: str, db_name: str) -> None:
    global _client, _db
    _client = AsyncIOMotorClient(uri)
    _db = _client[db_name]


def _docs():
    return _db["documents"]


def _counters():
    return _db["counters"]


async def seed_counter(value: int) -> None:
    """Initialize scan counter from existing scan_counter.json value (called once at startup)."""
    existing = await _counters().find_one({"_id": "scan_number"})
    if not existing:
        await _counters().insert_one({"_id": "scan_number", "value": value})


async def next_scan_number() -> int:
    result = await _counters().find_one_and_update(
        {"_id": "scan_number"},
        {"$inc": {"value": 1}},
        upsert=True,
        return_document=ReturnDocument.AFTER,
    )
    return result["value"]


async def save_document(
    session_id: str,
    user_id: str,
    analysis: dict,
    image_bytes: bytes,
    scan_number: int,
) -> None:
    await _docs().insert_one({
        "_id": session_id,
        "user_id": user_id,
        "analyzed_at": datetime.now(timezone.utc).isoformat(),
        "scan_number": scan_number,
        "analysis": analysis,
        "image_b64": base64.b64encode(image_bytes).decode(),
    })


async def get_history(user_id: str, limit: int = 20, skip: int = 0, q: str = "") -> tuple[list[dict], int]:
    col   = _docs()
    query: dict = {"user_id": user_id}
    if q:
        pattern = {"$regex": q, "$options": "i"}
        query["$or"] = [
            {"analysis.summary": pattern},
            {"analysis.document_type": pattern},
            {"analysis.fields.value": pattern},
            # backward compat with old records
            {"analysis.vendor_or_parties": pattern},
        ]
    total  = await col.count_documents(query)
    cursor = col.find(query, {"image_b64": 0}).sort("analyzed_at", -1).skip(skip).limit(limit)
    return [_to_dict(doc) async for doc in cursor], total


async def get_document(doc_id: str) -> dict | None:
    doc = await _docs().find_one({"_id": doc_id})
    return _to_dict(doc) if doc else None


async def delete_document(doc_id: str, user_id: str) -> bool:
    result = await _docs().delete_one({"_id": doc_id, "user_id": user_id})
    return result.deleted_count == 1


async def clear_history(user_id: str) -> int:
    result = await _docs().delete_many({"user_id": user_id})
    return result.deleted_count


def _to_dict(doc: dict | None) -> dict | None:
    if doc is None:
        return None
    result = dict(doc)
    result["id"] = str(result.pop("_id"))
    return result
