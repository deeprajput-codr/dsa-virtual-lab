import { supabase } from "./supabase";

export const RUNNER_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:8000";

export type RunStatus = "ok" | "compile_error" | "runtime_error" | "timeout";

export interface RunResult {
  status: RunStatus;
  stdout: string;
  stderr: string;
  exit_code: number | null;
  time_ms: number;
  message: string | null;
}

// Sends the code to the sandbox. The result always comes from a real run on the server.
export async function runJava(code: string, stdin: string): Promise<RunResult> {
  if (!supabase) {
    throw new Error("Your sign-in cannot be checked right now. Please try again later.");
  }
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) {
    throw new Error("Your session has ended. Sign in again to run code.");
  }

  let res: Response;
  try {
    res = await fetch(`${RUNNER_URL}/api/run`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ code, stdin }),
    });
  } catch {
    throw new Error(`Could not reach the code runner at ${RUNNER_URL}. Check that the backend is running.`);
  }

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { detail?: string };
    throw new Error(body.detail ?? `The runner returned an error (${res.status}).`);
  }

  return (await res.json()) as RunResult;
}
