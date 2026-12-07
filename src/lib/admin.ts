import { supabase } from "./supabase";

function db() {
  if (!supabase) throw new Error("This feature is unavailable right now.");
  return supabase;
}

function fail(message: string): never {
  throw new Error(message);
}

export interface AdminCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  sort_order: number;
  is_published: boolean;
}

export interface AdminExperiment {
  id: string;
  number: number;
  slug: string;
  category_id: string;
  title: string;
  aim: string;
  time_complexity: string;
  space_complexity: string;
  is_published: boolean;
}

export interface AdminStep {
  id: string;
  position: number;
  kind: "theory" | "algorithm" | "note";
  title: string;
  body: string;
}

export interface ExperimentStats {
  experiment_id: string;
  experiment_number: number;
  experiment_title: string;
  published: boolean;
  students_started: number;
  students_completed: number;
}

export interface ActivityRow {
  attempt_id: string;
  student_name: string | null;
  experiment_title: string;
  activity_kind: "simulation" | "code";
  activity_status: "started" | "completed";
  result: string | null;
  attempted_at: string;
}

// ---------- Categories ----------

export async function fetchCategoriesAdmin(): Promise<AdminCategory[]> {
  const { data, error } = await db()
    .from("categories")
    .select("id, slug, name, description, sort_order, is_published")
    .order("sort_order");
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminCategory[];
}

export async function saveCategory(input: Omit<AdminCategory, "id"> & { id?: string }): Promise<void> {
  const { id, ...fields } = input;
  const result = id
    ? await db().from("categories").update(fields).eq("id", id)
    : await db().from("categories").insert(fields);
  if (result.error) throw new Error(result.error.message);
}

// ---------- Experiments ----------

export async function fetchExperimentsAdmin(): Promise<AdminExperiment[]> {
  const { data, error } = await db()
    .from("experiments")
    .select("id, number, slug, category_id, title, aim, time_complexity, space_complexity, is_published")
    .order("number");
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminExperiment[];
}

export async function saveExperiment(input: Omit<AdminExperiment, "id"> & { id?: string }): Promise<string> {
  const { id, ...fields } = input;
  if (id) {
    const { error } = await db().from("experiments").update(fields).eq("id", id);
    if (error) throw new Error(error.message);
    return id;
  }
  const { data, error } = await db().from("experiments").insert(fields).select("id").single();
  if (error || !data) throw new Error(error?.message ?? "Could not create the experiment.");
  return data.id as string;
}

export async function setExperimentPublished(id: string, published: boolean): Promise<void> {
  const { error } = await db().from("experiments").update({ is_published: published }).eq("id", id);
  if (error) throw new Error(error.message);
}

// ---------- Steps (theory and algorithm text) ----------

export async function fetchSteps(experimentId: string): Promise<AdminStep[]> {
  const { data, error } = await db()
    .from("experiment_steps")
    .select("id, position, kind, title, body")
    .eq("experiment_id", experimentId)
    .order("position");
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminStep[];
}

export async function saveStep(experimentId: string, step: Omit<AdminStep, "id"> & { id?: string }): Promise<void> {
  const { id, ...fields } = step;
  const result = id
    ? await db().from("experiment_steps").update(fields).eq("id", id)
    : await db().from("experiment_steps").insert({ ...fields, experiment_id: experimentId });
  if (result.error) throw new Error(result.error.message);
}

export async function deleteStep(id: string): Promise<void> {
  const { error } = await db().from("experiment_steps").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ---------- Simulation settings ----------

export interface SimulationSettings {
  simulator_key: string;
  settings: Record<string, unknown>;
}

export async function fetchSimulation(experimentId: string): Promise<SimulationSettings | null> {
  const { data, error } = await db()
    .from("simulations")
    .select("simulator_key, settings")
    .eq("experiment_id", experimentId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as SimulationSettings | null) ?? null;
}

export async function saveSimulation(experimentId: string, value: SimulationSettings): Promise<void> {
  const { error } = await db()
    .from("simulations")
    .upsert({ experiment_id: experimentId, ...value }, { onConflict: "experiment_id" });
  if (error) throw new Error(error.message);
}

// ---------- Java examples ----------

export async function fetchDefaultCode(experimentId: string): Promise<{ id: string; source: string } | null> {
  const { data, error } = await db()
    .from("code_examples")
    .select("id, source")
    .eq("experiment_id", experimentId)
    .eq("is_default", true)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as { id: string; source: string } | null) ?? null;
}

// The default example is updated in place, or created the first time.
export async function saveDefaultCode(experimentId: string, source: string): Promise<void> {
  if (source.length > 20000) fail("The Java source is too long (limit 20,000 characters).");
  const existing = await fetchDefaultCode(experimentId);
  const result = existing
    ? await db().from("code_examples").update({ source }).eq("id", existing.id)
    : await db().from("code_examples").insert({ experiment_id: experimentId, source, is_default: true, language: "java", title: "Main.java" });
  if (result.error) throw new Error(result.error.message);
}

// ---------- Statistics and activity ----------

export async function fetchExperimentStats(): Promise<ExperimentStats[]> {
  const { data, error } = await db().rpc("admin_experiment_stats");
  if (error) throw new Error(error.message);
  return (data ?? []) as ExperimentStats[];
}

export async function fetchRecentActivity(limit = 50): Promise<ActivityRow[]> {
  const { data, error } = await db().rpc("admin_recent_activity", { max_rows: limit });
  if (error) throw new Error(error.message);
  return (data ?? []) as ActivityRow[];
}

export async function countStudents(): Promise<number> {
  const { count, error } = await db()
    .from("users")
    .select("id", { count: "exact", head: true })
    .eq("role", "student");
  if (error) throw new Error(error.message);
  return count ?? 0;
}
