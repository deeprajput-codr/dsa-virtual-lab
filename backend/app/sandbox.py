"""Runs student Java code in an isolated Docker container.

Each run gets its own container with:
- no network access (--network none)
- a memory cap and a CPU cap
- a limit on processes, so fork bombs fail
- all Linux capabilities dropped and privilege escalation blocked
- a read-only root filesystem, with writes only to a small /tmp and the run folder
- a non-root user (nobody)
- a hard timeout; the container is killed if it runs past it

Student code never runs inside the API process.
"""

import os
import shutil
import subprocess
import tempfile
import time
import uuid
from typing import Any

from .config import settings

DOCKER_LIMITS = [
    "--network", "none",
    "--memory", "256m",
    "--memory-swap", "256m",
    "--cpus", "0.5",
    "--pids-limit", "64",
    "--ulimit", "nofile=64:64",
    "--cap-drop", "ALL",
    "--security-opt", "no-new-privileges",
    "--read-only",
    "--tmpfs", "/tmp:rw,size=32m",
    "--user", "65534:65534",
]

JAVA_RUN_FLAGS = ["-Xmx128m", "-XX:+UseSerialGC", "-XX:-UsePerfData", "-Duser.home=/tmp"]


def _clip(text: str) -> str:
    raw = text.encode("utf-8", errors="replace")
    if len(raw) <= settings.max_output_bytes:
        return text
    return raw[: settings.max_output_bytes].decode("utf-8", errors="ignore") + "\n… output truncated"


def _result(status: str, stdout: str, stderr: str, exit_code: int | None, started: float, message: str | None = None) -> dict[str, Any]:
    return {
        "status": status,
        "stdout": _clip(stdout),
        "stderr": _clip(stderr),
        "exit_code": exit_code,
        "time_ms": int((time.monotonic() - started) * 1000),
        "message": message,
    }


def _docker_run(name: str, command: list[str], host_dir: str, mount: str, stdin_text: str, timeout: float):
    """Start one container. Returns (completed_process, timed_out)."""
    args = [
        "docker", "run", "--rm", "-i",
        "--name", name,
        *DOCKER_LIMITS,
        "-v", f"{host_dir}:/code:{mount}",
        "-w", "/code",
        settings.java_image,
        *command,
    ]
    try:
        proc = subprocess.run(
            args,
            input=stdin_text.encode("utf-8"),
            capture_output=True,
            timeout=timeout,
        )
        return proc, False
    except subprocess.TimeoutExpired:
        # Killing the docker client does not stop the container, so stop it by name.
        subprocess.run(["docker", "kill", name], capture_output=True, timeout=10)
        return None, True


def run_java(code: str, stdin_text: str) -> dict[str, Any]:
    """Compile and run Main.java. Called from a worker thread, never from the event loop."""
    started = time.monotonic()
    run_id = uuid.uuid4().hex[:12]
    work_dir = tempfile.mkdtemp(prefix=f"run-{run_id}-")
    os.chmod(work_dir, 0o777)  # the container user must write Main.class here
    try:
        src = os.path.join(work_dir, "Main.java")
        with open(src, "w", encoding="utf-8") as f:
            f.write(code)
        os.chmod(src, 0o644)

        # Step 1: compile.
        proc, timed_out = _docker_run(
            f"dsa-{run_id}-compile",
            ["javac", "-encoding", "UTF-8", "Main.java"],
            work_dir,
            "rw",
            "",
            settings.compile_timeout_s,
        )
        if timed_out:
            return _result("timeout", "", "", None, started, "Compilation took too long and was stopped.")
        if proc.returncode != 0:
            return _result("compile_error", "", proc.stderr.decode("utf-8", errors="replace"), proc.returncode, started)

        # Step 2: run, read-only mount of the compiled class.
        proc, timed_out = _docker_run(
            f"dsa-{run_id}-run",
            ["java", *JAVA_RUN_FLAGS, "-cp", "/code", "Main"],
            work_dir,
            "ro",
            stdin_text,
            settings.run_timeout_s,
        )
        if timed_out:
            return _result(
                "timeout", "", "", None, started,
                f"The program was stopped after {settings.run_timeout_s:g} seconds. Check for an infinite loop.",
            )

        stdout = proc.stdout.decode("utf-8", errors="replace")
        stderr = proc.stderr.decode("utf-8", errors="replace")
        if "Could not find or load main class Main" in stderr:
            return _result("runtime_error", stdout, stderr, proc.returncode, started,
                           "The class must be named Main, with a public static void main method.")
        status = "ok" if proc.returncode == 0 else "runtime_error"
        return _result(status, stdout, stderr, proc.returncode, started)
    finally:
        shutil.rmtree(work_dir, ignore_errors=True)
