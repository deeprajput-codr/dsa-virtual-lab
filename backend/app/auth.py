import httpx
from fastapi import Header, HTTPException

from .config import settings


async def current_user(authorization: str | None = Header(default=None)) -> dict:
    """Return the Supabase user for the bearer token, or raise 401.

    The token is checked by Supabase itself. The user id is never taken from the request body.
    """
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Sign in to run code.")

    token = authorization.split(" ", 1)[1].strip()
    if not settings.supabase_url or not settings.supabase_anon_key:
        raise HTTPException(status_code=500, detail="Runner is not configured with Supabase settings.")

    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.get(
            f"{settings.supabase_url}/auth/v1/user",
            headers={"Authorization": f"Bearer {token}", "apikey": settings.supabase_anon_key},
        )

    if resp.status_code != 200:
        raise HTTPException(status_code=401, detail="Your session has expired. Sign in again.")
    return resp.json()
