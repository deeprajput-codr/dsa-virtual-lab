import { supabase } from "./supabase";

// Student activity: attempts, progress, history and profile. All queries run under RLS,
// so a student only ever sees their own rows.

export type AttemptKind = "simulation" | "code";
export type ProgressStatus = "not_started" | "in_progress" | "completed";

function client() {
  if (!supabase) throw new Error("This feature is unavailable right now.");
  return supabase;
}

export interface RecordAttemptInput {
  experimentId: string;
  kind: AttemptKind;
  completed: boolean;
  source?: string;
  resultStatus?: "ok" | "compile_error" | "runtime_error" | "timeout";
  durationMs?: number;
}

export async function recordAttempt(input: RecordAttemptInput): Promise<void> {
  const db = client();
  const { data } = await db.auth.getUser();
  const userId = data.user?.id;
  if (!userId) throw new Error("Sign in to save your progress.");

  const { error } = await db.from("experiment_attempts").insert({
    user_id: userId,
    experiment_id: input.experimentId,
    kind: input.kind,
    status: input.completed ? "completed" : "started",
    completed_at: input.completed ? new Date().toISOString() : null,
    source: input.source ?? null,
    result_status: input.resultStatus ?? null,
    duration_ms: input.durationMs ?? null,
  });
  if (error) throw new Error(error.message);
}

export interface ProgressRow {
  experimentId: string;
  number: number;
  slug: string;
  title: string;
  categoryName: string;
  categorySort: number;
  status: ProgressStatus;
  attempts: number;
}

// One row per published experiment, joined with this student's progress (if any).
export async function fetchProgress(userId: string): Promise<ProgressRow[]> {
  if (!userId) return [];
  const db = client();
  const [exps, prog] = await Promise.all([
    db
      .from("experiments")
      .select("id, number, slug, title, category:categories(name, sort_order)")
      .eq("is_published", true)
      .order("number"),
    db.from("user_progress").select("experiment_id, status, attempts_count").eq("user_id", userId),
  ]);
  if (exps.error) throw new Error(exps.error.message);
  if (prog.error) throw new Error(prog.error.message);

  type Exp = { id: string; number: number; slug: string; title: string; category: { name: string; sort_order: number } | { name: string; sort_order: number }[] };
  type Prog = { experiment_id: string; status: "in_progress" | "completed"; attempts_count: number };
  const byExperiment = new Map((prog.data as Prog[]).map((p) => [p.experiment_id, p]));

  return ((exps.data ?? []) as unknown as Exp[]).map((e) => {
    const cat = Array.isArray(e.category) ? e.category[0] : e.category;
    const p = byExperiment.get(e.id);
    return {
      experimentId: e.id,
      number: e.number,
      slug: e.slug,
      title: e.title,
      categoryName: cat.name,
      categorySort: cat.sort_order,
      status: p ? p.status : "not_started",
      attempts: p ? p.attempts_count : 0,
    };
  });
}

export interface HistoryRow {
  id: string;
  kind: AttemptKind;
  status: "started" | "completed";
  resultStatus: string | null;
  createdAt: string;
  experimentSlug: string;
  experimentTitle: string;
}

export async function fetchHistory(userId: string, limit = 100): Promise<HistoryRow[]> {
  if (!userId) return [];
  const { data, error } = await client()
    .from("experiment_attempts")
    .select("id, kind, status, result_status, created_at, experiment:experiments(slug, title)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);

  type Raw = {
    id: string;
    kind: AttemptKind;
    status: "started" | "completed";
    result_status: string | null;
    created_at: string;
    experiment: { slug: string; title: string } | { slug: string; title: string }[];
  };
  return ((data ?? []) as unknown as Raw[]).map((r) => {
    const exp = Array.isArray(r.experiment) ? r.experiment[0] : r.experiment;
    return {
      id: r.id,
      kind: r.kind,
      status: r.status,
      resultStatus: r.result_status,
      createdAt: r.created_at,
      experimentSlug: exp.slug,
      experimentTitle: exp.title,
    };
  });
}

export interface ProfileData {
  email: string;
  fullName: string;
  role: string;
  createdAt: string;
  totalAttempts: number;
}

export async function fetchProfile(userId: string, email: string): Promise<ProfileData> {
  const db = client();
  const [user, attempts] = await Promise.all([
    db.from("users").select("full_name, role, created_at").eq("id", userId).maybeSingle(),
    db.from("experiment_attempts").select("id", { count: "exact", head: true }).eq("user_id", userId),
  ]);
  if (user.error) throw new Error(user.error.message);
  return {
    email,
    fullName: (user.data?.full_name as string | null) ?? "",
    role: (user.data?.role as string | undefined) ?? "student",
    createdAt: (user.data?.created_at as string | undefined) ?? "",
    totalAttempts: attempts.count ?? 0,
  };
}

export async function updateFullName(userId: string, fullName: string): Promise<void> {
  const { error } = await client().from("users").update({ full_name: fullName }).eq("id", userId);
  if (error) throw new Error(error.message);
}
