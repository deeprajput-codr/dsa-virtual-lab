import { supabase } from "./supabase";

const HEARTBEAT_MS = 2 * 60 * 1000;

// Records one row in user_sessions per browser tab, and refreshes last_seen_at while the app is open.
// Returns a cleanup function for useEffect.
export function startSessionTracking(userId: string): () => void {
  if (!supabase) return () => {};
  const db = supabase;
  const storageKey = `dsa-lab-session:${userId}`;
  let sessionId: string | null = sessionStorage.getItem(storageKey);
  let active = true;

  const ensureSession = async (): Promise<string | null> => {
    if (sessionId) return sessionId;
    const { data, error } = await db
      .from("user_sessions")
      .insert({ user_id: userId, user_agent: navigator.userAgent.slice(0, 500) })
      .select("id")
      .single();
    if (!error && data && active) {
      sessionId = data.id as string;
      sessionStorage.setItem(storageKey, sessionId);
    }
    return sessionId;
  };

  const heartbeat = async () => {
    const id = await ensureSession();
    if (id && active) {
      await db.from("user_sessions").update({ last_seen_at: new Date().toISOString() }).eq("id", id);
    }
  };

  heartbeat();
  const timer = window.setInterval(heartbeat, HEARTBEAT_MS);
  return () => {
    active = false;
    window.clearInterval(timer);
  };
}
