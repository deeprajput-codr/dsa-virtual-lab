import asyncio
import time
from collections import defaultdict, deque

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .auth import current_user
from .config import settings
from .judge0 import RunnerError, run_java_judge0
from .local import run_java_local
from .sandbox import run_java

app = FastAPI(title="DSA Virtual Lab code runner", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
)


class RunRequest(BaseModel):
    code: str = Field(min_length=1, max_length=settings.max_code_chars)
    stdin: str = Field(default="", max_length=settings.max_stdin_chars)


# Limits how many containers run at once on this host.
_slots = asyncio.Semaphore(settings.max_parallel_runs)
# Sliding one-minute window of run timestamps per user.
_recent: dict[str, deque[float]] = defaultdict(deque)


def _check_rate_limit(user_id: str) -> None:
    now = time.monotonic()
    window = _recent[user_id]
    while window and now - window[0] > 60:
        window.popleft()
    if len(window) >= settings.runs_per_minute:
        raise HTTPException(status_code=429, detail="Too many runs. Wait a minute and try again.")
    window.append(now)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/run")
async def run(body: RunRequest, user: dict = Depends(current_user)) -> dict:
    if "\x00" in body.code or "\x00" in body.stdin:
        raise HTTPException(status_code=400, detail="The code contains characters that are not allowed.")

    _check_rate_limit(user["id"])

    runners = {"judge0": run_java_judge0, "local": run_java_local, "docker": run_java}
    runner = runners.get(settings.runner_provider, run_java_judge0)
    async with _slots:
        # Both runners block while they wait, so they run in a worker thread.
        try:
            return await asyncio.to_thread(runner, body.code, body.stdin)
        except RunnerError as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc
        except Exception as exc:
            # HTTPException responses keep the CORS headers, so the browser shows this message
            # instead of "could not reach the runner".
            raise HTTPException(status_code=500, detail=f"Runner error: {exc.__class__.__name__}: {exc}") from exc
