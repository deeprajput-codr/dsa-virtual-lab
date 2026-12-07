"""Runs Java on the computer where the backend is running, using an installed JDK.

No Docker and no API key. This is for local development only. Student code runs with the
permissions of your user account, so do not use this runner on a public server. For a server,
use the judge0 or docker runner.
"""

import os
import shutil
import subprocess
import tempfile
import time
from typing import Any

from .config import settings
from .judge0 import RunnerError, _clip, _result


def _find_tool(name: str) -> str | None:
    java_home = os.environ.get("JAVA_HOME")
    if java_home:
        candidate = os.path.join(java_home, "bin", name + (".exe" if os.name == "nt" else ""))
        if os.path.isfile(candidate):
            return candidate
    return shutil.which(name)


def run_java_local(code: str, stdin_text: str) -> dict[str, Any]:
    javac = _find_tool("javac")
    java = _find_tool("java")
    if not javac or not java:
        raise RunnerError(
            "Java (JDK) is not installed on this computer. Install JDK 17 or newer, "
            "then restart the backend. You can also set JAVA_HOME in backend/.env."
        )

    started = time.monotonic()
    work_dir = tempfile.mkdtemp(prefix="dsa-run-")
    try:
        return _compile_and_run(javac, java, work_dir, code, stdin_text, started)
    except OSError as exc:
        raise RunnerError(f"Could not start Java: {exc}. Check that JDK is installed and JAVA_HOME is set.") from exc
    finally:
        shutil.rmtree(work_dir, ignore_errors=True)


def _compile_and_run(javac: str, java: str, work_dir: str, code: str, stdin_text: str, started: float) -> dict[str, Any]:
    with open(os.path.join(work_dir, "Main.java"), "w", encoding="utf-8") as f:
        f.write(code)

    try:
        compiled = subprocess.run(
            [javac, "-encoding", "UTF-8", "Main.java"],
            cwd=work_dir, capture_output=True, timeout=settings.compile_timeout_s,
        )
    except subprocess.TimeoutExpired:
        return _result("timeout", "", "", None, int((time.monotonic() - started) * 1000),
                       "Compilation took too long and was stopped.")
    if compiled.returncode != 0:
        return _result("compile_error", "", compiled.stderr.decode("utf-8", "replace"), compiled.returncode,
                       int((time.monotonic() - started) * 1000))

    try:
        ran = subprocess.run(
            [java, "-Xmx128m", "-XX:+UseSerialGC", "-cp", work_dir, "Main"],
            cwd=work_dir, input=stdin_text.encode("utf-8"), capture_output=True,
            timeout=settings.run_timeout_s,
        )
    except subprocess.TimeoutExpired:
        return _result("timeout", "", "", None, int((time.monotonic() - started) * 1000),
                       f"The program was stopped after {settings.run_timeout_s:g} seconds. Check for an infinite loop.")

    stdout = ran.stdout.decode("utf-8", "replace")
    stderr = ran.stderr.decode("utf-8", "replace")
    elapsed = int((time.monotonic() - started) * 1000)
    if "Could not find or load main class Main" in stderr:
        return _result("runtime_error", stdout, stderr, ran.returncode, elapsed,
                       "The class must be named Main, with a public static void main method.")
    status = "ok" if ran.returncode == 0 else "runtime_error"
    return _result(status, stdout, stderr, ran.returncode, elapsed)
