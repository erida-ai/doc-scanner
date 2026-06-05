import base64
from datetime import datetime, timezone

from google.cloud import firestore
from google.cloud.firestore_v1 import async_transactional

_db: firestore.AsyncClient | None = None


def init(project: str | None = None) -> None:
    global _db
    _db = firestore.AsyncClient(project=project)


def _docs():
    return _db.collection("documents")


def _counters():
    return _db.collection("counters")


async def seed_counter(value: int) -> None:
    ref = _counters().document("scan_number")
    doc = await ref.get()
    if not doc.exists:
        await ref.set({"value": value})


async def next_scan_number() -> int:
    ref = _counters().document("scan_number")

    @async_transactional
    async def _txn(transaction, ref):
        doc = await ref.get(transaction=transaction)
        new_val = (doc.get("value") or 0) + 1
        transaction.set(ref, {"value": new_val})
        return new_val

    return await _txn(_db.transaction(), ref)


async def save_document(
    session_id: str,
    user_id: str,
    analysis: dict,
    image_bytes: bytes,
    scan_number: int,
) -> None:
    await _docs().document(session_id).set({
        "user_id": user_id,
        "analyzed_at": datetime.now(timezone.utc).isoformat(),
        "scan_number": scan_number,
        "analysis": analysis,
        "image_b64": base64.b64encode(image_bytes).decode(),
    })


_HISTORY_FIELDS = ["user_id", "analyzed_at", "scan_number", "analysis"]


async def get_history(user_id: str, limit: int = 20, skip: int = 0, q: str = "") -> tuple[list[dict], int]:
    base_query = _docs().where("user_id", "==", user_id)

    if q:
        raw = await base_query.select(_HISTORY_FIELDS).get()
        q_lower = q.lower()
        results = []
        for doc in raw:
            d = doc.to_dict()
            analysis = d.get("analysis", {})
            searchable = " ".join([
                str(analysis.get("summary", "")),
                str(analysis.get("document_type", "")),
                " ".join(str(f.get("value", "")) for f in analysis.get("fields", [])),
                str(analysis.get("vendor_or_parties", "")),
            ]).lower()
            if q_lower in searchable:
                results.append(_to_dict(doc.id, d))
        results.sort(key=lambda x: x.get("analyzed_at", ""), reverse=True)
        total = len(results)
        return results[skip : skip + limit], total

    all_ids = await base_query.select([]).get()
    total = len(all_ids)
    docs = await (
        base_query
        .select(_HISTORY_FIELDS)
        .order_by("analyzed_at", direction=firestore.Query.DESCENDING)
        .limit(limit)
        .offset(skip)
        .get()
    )
    return [_to_dict(doc.id, doc.to_dict()) for doc in docs], total


async def get_document(doc_id: str) -> dict | None:
    doc = await _docs().document(doc_id).get()
    return _to_dict(doc.id, doc.to_dict()) if doc.exists else None


async def delete_document(doc_id: str, user_id: str) -> bool:
    ref = _docs().document(doc_id)
    doc = await ref.get()
    if not doc.exists or doc.get("user_id") != user_id:
        return False
    await ref.delete()
    return True


async def clear_history(user_id: str) -> int:
    docs = await _docs().where("user_id", "==", user_id).select([]).get()
    if not docs:
        return 0
    batch = _db.batch()
    for i, doc in enumerate(docs):
        batch.delete(doc.reference)
        if (i + 1) % 500 == 0:
            await batch.commit()
            batch = _db.batch()
    await batch.commit()
    return len(docs)


def _to_dict(doc_id: str, data: dict) -> dict:
    result = dict(data)
    result["id"] = doc_id
    return result
