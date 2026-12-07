import { useEffect, useState } from "react";
import { supabase } from "./supabase";

export interface DbCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  sort_order: number;
}

export interface DbExperiment {
  id: string;
  number: number;
  slug: string;
  title: string;
  aim: string;
  time_complexity: string;
  space_complexity: string;
  category: DbCategory;
}

export interface DbExperimentDetail extends DbExperiment {
  code: string | null;
}

const EXPERIMENT_COLUMNS =
  "id, number, slug, title, aim, time_complexity, space_complexity, category:categories(id, slug, name, description, sort_order)";

// PostgREST returns many-to-one embeds as an object. Accept an array too, to be safe.
type RawExperiment = Omit<DbExperiment, "category"> & { category: DbCategory | DbCategory[] };

function normalize(row: RawExperiment): DbExperiment {
  return { ...row, category: Array.isArray(row.category) ? row.category[0] : row.category };
}

function requireClient() {
  if (!supabase) throw new Error("This page is unavailable right now. Please try again later.");
  return supabase;
}

// Published experiments in catalog order. RLS also hides unpublished rows from students.
export async function fetchExperiments(): Promise<DbExperiment[]> {
  const { data, error } = await requireClient()
    .from("experiments")
    .select(EXPERIMENT_COLUMNS)
    .eq("is_published", true)
    .order("number");
  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as RawExperiment[]).map(normalize);
}

export async function fetchExperimentDetail(slug: string): Promise<DbExperimentDetail | null> {
  if (!slug) return null;
  const { data, error } = await requireClient()
    .from("experiments")
    .select(`${EXPERIMENT_COLUMNS}, code_examples(source, is_default)`)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;

  const row = data as unknown as RawExperiment & { code_examples: { source: string; is_default: boolean }[] };
  const def = row.code_examples.find((c) => c.is_default);
  return { ...normalize(row), code: def?.source ?? null };
}

export interface AsyncState<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
  refetch: () => void;
}

export function useAsync<T>(fn: () => Promise<T | null>, deps: unknown[]): AsyncState<T> {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<Omit<AsyncState<T>, "refetch">>({ data: null, error: null, loading: true });

  useEffect(() => {
    let active = true;
    setState((prev) => ({ ...prev, error: null, loading: true }));
    fn()
      .then((data) => {
        if (active) setState({ data, error: null, loading: false });
      })
      .catch((e: unknown) => {
        if (active) {
          setState({ data: null, error: e instanceof Error ? e.message : "Something went wrong.", loading: false });
        }
      });
    return () => {
      active = false;
    };
    // The caller decides when to load by passing deps. `version` changes on refetch().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version]);

  return { ...state, refetch: () => setVersion((v) => v + 1) };
}

export function useExperiments(): AsyncState<DbExperiment[]> {
  return useAsync(fetchExperiments, []);
}

export function useExperimentDetail(slug: string): AsyncState<DbExperimentDetail> {
  return useAsync(() => fetchExperimentDetail(slug), [slug]);
}
