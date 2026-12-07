# Code runner backend

This FastAPI service runs student Java code. The frontend calls `POST /api/run` with the student's Supabase session token. The service checks the token with Supabase, then sends the code to a runner.

Two runners are available, chosen with `RUNNER_PROVIDER` in `.env`:

- **judge0** (default): a hosted service. You do not need Docker. Use this for development and for a simple deployment.
- **docker**: runs each program in a locked-down local container. Needs Docker. Use this when you run your own server.

## Run with Judge0 (no Docker)

### 1. Get a Judge0 key (free)

1. Go to https://rapidapi.com and create a free account.
2. Search for **Judge0 CE** and open it.
3. Click **Subscribe to Test** and choose the free **Basic** plan.
4. Open the **Code Snippets** section. Copy the value of `X-RapidAPI-Key`.

The free plan has a daily limit, which is enough for development.

### 2. Create `backend/.env`

Copy `.env.example` to `.env` in the `backend` folder, then fill in:

```
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-anon-public-key
ALLOWED_ORIGINS=http://localhost:5173
RUNNER_PROVIDER=judge0
JUDGE0_API_KEY=the-key-you-copied
```

### 3. Install and start

Open PowerShell in the `backend` folder:

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --port 8000
```

On Mac or Linux, activate with `source .venv/bin/activate`.

Check it: open http://localhost:8000/api/health. It should show `{"status":"ok"}`.

Keep this window open while you use the app. The frontend's `.env.local` should contain `VITE_API_URL=http://localhost:8000`.

## Run with Docker (optional)

Requires Docker Desktop running. Set `RUNNER_PROVIDER=docker` in `.env`, then:

```bash
docker pull eclipse-temurin:17-jdk-alpine
docker build -t dsa-runner-api .
docker run --rm -p 8000:8000 --env-file .env -v /var/run/docker.sock:/var/run/docker.sock dsa-runner-api
```

On Windows, use `-v //var/run/docker.sock:/var/run/docker.sock`.

## How it stays safe

- **Auth first.** Every run needs a valid Supabase session. The user id is never taken from the request body.
- **Isolation.** Judge0 runs each program in its own sandbox. With the Docker runner, each run gets its own container with no network, a read-only filesystem, dropped capabilities, and a non-root user.
- **Limits.** Time, memory, source size (20 KB), output size (64 KB), 20 runs per user per minute, and a cap on parallel runs.

Student code never executes inside the API process.

## Deploy later

Host this service on any server that runs Python (for example Render, Railway, or a small VM). Set the same environment variables there, set `ALLOWED_ORIGINS` to your Vercel URL, and set `VITE_API_URL` in Vercel to the server's address.
