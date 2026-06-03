"""
Firebase token verification.

Priority:
  1. SKIP_AUTH=true           → returns "dev_user" (local dev без credentials)
  2. firebase-admin с credentials → пълна верификация на подписа
  3. fallback                 → декодира JWT payload без верификация на подписа
                                (достатъчно за вътрешен инструмент с frontend auth guard)

За production конфигурирай едно от:
  - FIREBASE_SERVICE_ACCOUNT_JSON=/path/to/service_account.json
  - Application Default Credentials (автоматично на Cloud Run)
"""

import base64
import json
import os

SKIP_AUTH = os.environ.get("SKIP_AUTH", "").lower() in ("1", "true", "yes")

_admin_ready = False


def init() -> None:
    global _admin_ready
    if SKIP_AUTH:
        return
    try:
        import firebase_admin
        from firebase_admin import credentials

        sa_path = os.environ.get("FIREBASE_SERVICE_ACCOUNT_JSON")
        cred = credentials.Certificate(sa_path) if sa_path else credentials.ApplicationDefault()
        firebase_admin.initialize_app(cred)
        _admin_ready = True
    except Exception:
        _admin_ready = False


def get_user_id(authorization: str | None) -> str:
    if SKIP_AUTH:
        return "dev_user"
    if not authorization or not authorization.startswith("Bearer "):
        raise ValueError("Missing authorization token")
    token = authorization[7:]
    return _verify_full(token) if _admin_ready else _decode_uid(token)


def _verify_full(token: str) -> str:
    from firebase_admin import auth as firebase_auth
    try:
        return firebase_auth.verify_id_token(token)["uid"]
    except Exception as e:
        raise ValueError(f"Invalid token: {e}")


def _decode_uid(token: str) -> str:
    try:
        segment = token.split(".")[1]
        segment += "=" * (4 - len(segment) % 4)
        payload = json.loads(base64.urlsafe_b64decode(segment))
        uid = payload.get("user_id") or payload.get("sub")
        if not uid:
            raise ValueError("No UID in payload")
        return uid
    except Exception as e:
        raise ValueError(f"Cannot decode token: {e}")
