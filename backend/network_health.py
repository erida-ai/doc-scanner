import asyncio
import httpx

_state: dict[str, bool] = {"online": True}
_task: asyncio.Task | None = None

PROBE_URL     = "https://accounts.google.com"
PROBE_TIMEOUT = 3.0
CHECK_INTERVAL = 10.0


async def _check_loop() -> None:
    async with httpx.AsyncClient(timeout=PROBE_TIMEOUT) as client:
        while True:
            try:
                await client.head(PROBE_URL)
                _state["online"] = True
            except Exception:
                _state["online"] = False
            await asyncio.sleep(CHECK_INTERVAL)


def start() -> None:
    """Стартира фоновия мрежов мониторинг — извиква се от FastAPI lifespan."""
    global _task
    loop = asyncio.get_event_loop()
    _task = loop.create_task(_check_loop())


def stop() -> None:
    if _task:
        _task.cancel()


def is_online() -> bool:
    return _state["online"]
