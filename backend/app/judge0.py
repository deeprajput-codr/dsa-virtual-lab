"""Java runner backed by Judge0 CE, a hosted code execution service.

No Docker is needed. Judge0 compiles and runs each submission in its own sandbox,
and we send the result back in the same shape as the Docker runner.
"""

import time
from typing import Any

import httpx

from .config import settings

JAVA_LANGUAGE_ID = 91  # Java (JDK 17) in Judge0 CE

# Judge0 status ids: https://ce.judge0.com
ACCEPTED = 3
TIME_LIMIT = 5
COMPILE_ERROR = 6
RUNTIME_ERRORS = {7, 8, 9, 10, 11, 12, 14}
INTERNAL_ERROR = 13


class RunnerError(Exception):
    """The runner service could not be used. The message is safe to show to students."""


def _clip(text: str) -> str:
    raw = text.encode("utf-8", errors="replace")
    if len(raw) <= settings.max_output_bytes:
        return text
    return raw[: settings.max_output_bytes].decode("utf-8", errors="ignore") + "\n… output truncated"


def _result(status: str, stdout: str, stderr: str, exit_code: int | None, time_ms: int, message: str | None = None) -> dict[str, Any]:
    return {
        "status": status,
        "stdout": _clip(stdout),
        "stderr": _clip(stderr),
        "exit_code": exit_code,
        "time_ms": time_ms,
        "message": message,
    }


def run_java_judge0(code: str, stdin_text: str) -> dict[str, Any]:
    """Send Main.java to Judge0 and wait for the result. Called from a worker thread."""
    headers = {"Content-Type": "application/json"}
    if settings.judge0_key:
        headers["X-RapidAPI-Key"] = settings.judge0_key
        headers["X-RapidAPI-Host"] = settings.judge0_host

    payload = {
        "source_code": code,
        "language_id": JAVA_LANGUAGE_ID,
        "stdin": stdin_text,
        "cpu_time_limit": settings.run_timeout_s,
        "wall_time_limit": settings.run_timeout_s + 3,
        "memory_limit": 256_000,  # kilobytes
    }

    try:
        with httpx.Client(timeout=40) as client:
            resp = client.post(
                f"{settings.judge0_url}/submissions",
                params={"base64_encoded": "false", "wait": "true"},
                headers=headers,
                json=payload,
            )
    except httpx.HTTPError as exc:
        raise RunnerError(f"Could not reach the code runner service ({exc.__class__.__name__}).") from exc

    if resp.status_code in (401, 403):
        raise RunnerError("The runner rejected its API key. Check JUDGE0_API_KEY in backend/.env.")
    if resp.status_code == 429:
        raise RunnerError("The runner's usage limit has been reached for now. Try again later.")
    if resp.status_code >= 400:
        raise RunnerError(f"The runner service returned an error ({resp.status_code}).")

    data = resp.json()
    status = data.get("status") or {}
    status_id = status.get("id")
    description = status.get("description") or ""
    stdout = data.get("stdout") or ""
    stderr = data.get("stderr") or ""
    compile_output = data.get("compile_output") or ""
    time_ms = int(float(data.get("time") or 0) * 1000)

    if status_id == COMPILE_ERROR:
        return _result("compile_error", "", compile_output, None, time_ms)
    if status_id == TIME_LIMIT:
        return _result("timeout", stdout, stderr, None, time_ms,
                       f"The program was stopped after {settings.run_timeout_s:g} seconds. Check for an infinite loop.")
    if status_id == INTERNAL_ERROR:
        return _result("runtime_error", stdout, stderr, None, time_ms, "The runner had an internal error. Try again.")
    if status_id in RUNTIME_ERRORS:
        message = "The class must be named Main, with a public static void main method." if "Main" in stderr and "not found" in stderr.lower() else description
        return _result("runtime_error", stdout, stderr, None, time_ms, message)

    # Accepted, or any status we do not treat as an error.
    return _result("ok", stdout, stderr, 0, time_ms)
