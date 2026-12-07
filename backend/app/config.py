import os
from dataclasses import dataclass, field
from pathlib import Path

from dotenv import load_dotenv

# Load backend/.env if it exists. Real environment variables still take priority.
load_dotenv(Path(__file__).resolve().parent.parent / ".env")


def _origins() -> list[str]:
    raw = os.environ.get("ALLOWED_ORIGINS", "http://localhost:5173")
    return [o.strip() for o in raw.split(",") if o.strip()]


@dataclass(frozen=True)
class Settings:
    # Supabase project used to verify student sessions. Only the anon key is needed here.
    supabase_url: str = os.environ.get("SUPABASE_URL", "")
    supabase_anon_key: str = os.environ.get("SUPABASE_ANON_KEY", "")

    allowed_origins: list[str] = field(default_factory=_origins)

    # Which runner executes Java: "judge0" (hosted), "local" (installed JDK, development only), or "docker".
    runner_provider: str = os.environ.get("RUNNER_PROVIDER", "judge0")

    # Judge0 CE. On RapidAPI the host and key come from the Judge0 CE page.
    judge0_url: str = os.environ.get("JUDGE0_URL", "https://judge0-ce.p.rapidapi.com")
    judge0_key: str = os.environ.get("JUDGE0_API_KEY", "")
    judge0_host: str = os.environ.get("JUDGE0_HOST", "judge0-ce.p.rapidapi.com")

    # Docker runner only.
    java_image: str = os.environ.get("JAVA_IMAGE", "eclipse-temurin:17-jdk-alpine")

    compile_timeout_s: float = float(os.environ.get("COMPILE_TIMEOUT_S", "10"))
    run_timeout_s: float = float(os.environ.get("RUN_TIMEOUT_S", "5"))

    max_code_chars: int = 20_000
    max_stdin_chars: int = 4_000
    max_output_bytes: int = 64_000

    runs_per_minute: int = int(os.environ.get("RUNS_PER_MINUTE", "20"))
    max_parallel_runs: int = int(os.environ.get("MAX_PARALLEL_RUNS", "4"))


settings = Settings()
