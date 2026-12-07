import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import { useAsync } from "../lib/catalog";
import {
  deleteStep,
  fetchCategoriesAdmin,
  fetchDefaultCode,
  fetchExperimentsAdmin,
  fetchSimulation,
  fetchSteps,
  saveDefaultCode,
  saveExperiment,
  saveSimulation,
  saveStep,
  type AdminExperiment,
  type AdminStep,
  type SimulationSettings,
} from "../lib/admin";
import { SIMULATOR_KEYS } from "../lib/simulatorKeys";
import AdminTabs from "../components/admin/AdminTabs";
import { PageHeader } from "../components/ui";

const SLUG_RE = /^[a-z0-9-]+$/;

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="card space-y-4">
      <div>
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Message({ text }: { text: string | null }) {
  if (!text) return null;
  return <p role="status" className="text-sm text-muted">{text}</p>;
}

// ---------- Details ----------

type Details = Omit<AdminExperiment, "id">;

function DetailsForm({
  experiment,
  onSaved,
}: {
  experiment: AdminExperiment | null;
  onSaved: (id: string) => void;
}) {
  const categories = useAsync(() => fetchCategoriesAdmin(), []);
  const [form, setForm] = useState<Details>({
    number: experiment?.number ?? 1,
    slug: experiment?.slug ?? "",
    category_id: experiment?.category_id ?? "",
    title: experiment?.title ?? "",
    aim: experiment?.aim ?? "",
    time_complexity: experiment?.time_complexity ?? "",
    space_complexity: experiment?.space_complexity ?? "",
    is_published: experiment?.is_published ?? false,
  });
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof Details>(key: K, value: Details[K]) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!Number.isInteger(form.number) || form.number < 1) return setMessage("The experiment number must be a whole number, 1 or more.");
    if (!SLUG_RE.test(form.slug)) return setMessage("Slug may only contain lowercase letters, numbers and hyphens.");
    if (!form.category_id) return setMessage("Choose a category.");
    if (form.title.trim().length < 3) return setMessage("Enter a title with at least 3 characters.");
    if (form.aim.trim().length < 10) return setMessage("Describe the aim in at least 10 characters.");
    if (!form.time_complexity.trim() || !form.space_complexity.trim()) return setMessage("Enter both complexities.");

    setSaving(true);
    try {
      const id = await saveExperiment({
        ...form,
        id: experiment?.id,
        title: form.title.trim(),
        aim: form.aim.trim(),
        time_complexity: form.time_complexity.trim(),
        space_complexity: form.space_complexity.trim(),
      });
      setMessage("Details saved.");
      onSaved(id);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not save the experiment.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
        <div>
          <label htmlFor="number" className="mb-1 block text-sm font-medium text-ink">Number</label>
          <input id="number" type="number" min={1} className="input" value={form.number} onChange={(e) => set("number", Number(e.target.value))} />
        </div>
        <div>
          <label htmlFor="slug" className="mb-1 block text-sm font-medium text-ink">Slug (URL)</label>
          <input id="slug" className="input" value={form.slug} onChange={(e) => set("slug", e.target.value.toLowerCase())} />
        </div>
      </div>
      <div>
        <label htmlFor="category" className="mb-1 block text-sm font-medium text-ink">Category</label>
        <select id="category" className="input" value={form.category_id} onChange={(e) => set("category_id", e.target.value)}>
          <option value="">Choose a category</option>
          {(categories.data ?? []).map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium text-ink">Title</label>
        <input id="title" className="input" value={form.title} onChange={(e) => set("title", e.target.value)} />
      </div>
      <div>
        <label htmlFor="aim" className="mb-1 block text-sm font-medium text-ink">Aim</label>
        <textarea id="aim" className="input h-20" value={form.aim} onChange={(e) => set("aim", e.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="tc" className="mb-1 block text-sm font-medium text-ink">Time complexity</label>
          <input id="tc" className="input" value={form.time_complexity} onChange={(e) => set("time_complexity", e.target.value)} />
        </div>
        <div>
          <label htmlFor="sc" className="mb-1 block text-sm font-medium text-ink">Space complexity</label>
          <input id="sc" className="input" value={form.space_complexity} onChange={(e) => set("space_complexity", e.target.value)} />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-ink">
        <input type="checkbox" checked={form.is_published} onChange={(e) => set("is_published", e.target.checked)} />
        Published (visible to students)
      </label>
      <Message text={message} />
      <button type="submit" className="btn-primary" disabled={saving || categories.loading}>
        {saving ? "Saving…" : experiment ? "Save details" : "Create experiment"}
      </button>
    </form>
  );
}

// ---------- Simulation settings ----------

function SimulationEditor({ experimentId }: { experimentId: string }) {
  const loaded = useAsync<SimulationSettings | null>(() => fetchSimulation(experimentId), [experimentId]);
  const [key, setKey] = useState<string>(SIMULATOR_KEYS[0]);
  const [settingsText, setSettingsText] = useState("{}");
  const [message, setMessage] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  if (!loaded.loading && !ready) {
    setReady(true);
    if (loaded.data) {
      setKey(loaded.data.simulator_key);
      setSettingsText(JSON.stringify(loaded.data.settings ?? {}, null, 2));
    }
  }

  const save = async () => {
    setMessage(null);
    let settings: Record<string, unknown>;
    try {
      settings = JSON.parse(settingsText || "{}") as Record<string, unknown>;
      if (typeof settings !== "object" || settings === null || Array.isArray(settings)) throw new Error();
    } catch {
      return setMessage("Settings must be a JSON object, for example {} .");
    }
    try {
      await saveSimulation(experimentId, { simulator_key: key, settings });
      setMessage("Simulation settings saved.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not save the settings.");
    }
  };

  return (
    <Section title="Simulation" description="Which interactive simulation this practical uses, and any extra settings as JSON.">
      <div className="grid gap-4 sm:grid-cols-[260px_1fr]">
        <div>
          <label htmlFor="sim-key" className="mb-1 block text-sm font-medium text-ink">Simulator</label>
          <select id="sim-key" className="input" value={key} onChange={(e) => setKey(e.target.value)}>
            {SIMULATOR_KEYS.map((k) => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="sim-settings" className="mb-1 block text-sm font-medium text-ink">Settings (JSON)</label>
          <textarea id="sim-settings" className="input h-24 font-mono text-xs" value={settingsText} onChange={(e) => setSettingsText(e.target.value)} />
        </div>
      </div>
      <Message text={message} />
      <button className="btn-secondary" onClick={save}>Save simulation</button>
    </Section>
  );
}

// ---------- Java example ----------

function CodeEditor({ experimentId }: { experimentId: string }) {
  const loaded = useAsync(() => fetchDefaultCode(experimentId), [experimentId]);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!loaded.loading && !ready) {
    setReady(true);
    setCode(loaded.data?.source ?? "");
  }

  const save = async () => {
    setMessage(null);
    if (!code.trim()) return setMessage("The Java example cannot be empty.");
    setSaving(true);
    try {
      await saveDefaultCode(experimentId, code);
      setMessage("Java example saved. Students see it in the workspace and playground.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not save the example.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Section title="Java example" description="The program students start from. It must have a class named Main.">
      <div className="overflow-hidden rounded-xl border border-border">
        <Editor
          height="360px"
          language="java"
          theme="vs"
          value={code}
          onChange={(v) => setCode(v ?? "")}
          options={{ minimap: { enabled: false }, fontSize: 13, scrollBeyondLastLine: false, tabSize: 4, automaticLayout: true }}
        />
      </div>
      <Message text={message} />
      <button className="btn-secondary" onClick={save} disabled={saving || loaded.loading}>
        {saving ? "Saving…" : "Save Java example"}
      </button>
    </Section>
  );
}

// ---------- Theory and algorithm steps ----------

const EMPTY_STEP: Omit<AdminStep, "id" | "position"> = { kind: "theory", title: "", body: "" };

function StepRow({ step, experimentId, onChanged }: { step: AdminStep; experimentId: string; onChanged: () => void }) {
  const [draft, setDraft] = useState<AdminStep>(step);
  const [message, setMessage] = useState<string | null>(null);

  const save = async () => {
    setMessage(null);
    if (draft.title.trim().length < 2 || draft.body.trim().length < 2) return setMessage("Title and text are required.");
    try {
      await saveStep(experimentId, { ...draft, title: draft.title.trim(), body: draft.body.trim() });
      onChanged();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not save the step.");
    }
  };

  const remove = async () => {
    if (!window.confirm("Delete this step?")) return;
    try {
      await deleteStep(step.id);
      onChanged();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not delete the step.");
    }
  };

  return (
    <li className="space-y-2 rounded-xl border border-border p-4">
      <div className="grid gap-2 sm:grid-cols-[90px_80px_1fr]">
        <input type="number" className="input" aria-label="Position" value={draft.position} onChange={(e) => setDraft({ ...draft, position: Number(e.target.value) })} />
        <select className="input" aria-label="Kind" value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value as AdminStep["kind"] })}>
          <option value="theory">Theory</option>
          <option value="algorithm">Algorithm</option>
          <option value="note">Note</option>
        </select>
        <input className="input" aria-label="Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
      </div>
      <textarea className="input h-20" aria-label="Text" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
      <Message text={message} />
      <div className="flex gap-3">
        <button className="btn-secondary" onClick={save}>Save step</button>
        <button className="text-sm font-medium text-red-600 hover:text-red-700" onClick={remove}>Delete</button>
      </div>
    </li>
  );
}

function StepsEditor({ experimentId }: { experimentId: string }) {
  const steps = useAsync(() => fetchSteps(experimentId), [experimentId]);
  const [draft, setDraft] = useState(EMPTY_STEP);
  const [message, setMessage] = useState<string | null>(null);

  const nextPosition = (steps.data?.reduce((max, s) => Math.max(max, s.position), 0) ?? 0) + 1;

  const add = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (draft.title.trim().length < 2 || draft.body.trim().length < 2) return setMessage("Enter a title and text for the step.");
    try {
      await saveStep(experimentId, { position: nextPosition, kind: draft.kind, title: draft.title.trim(), body: draft.body.trim() });
      setDraft(EMPTY_STEP);
      steps.refetch();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not add the step.");
    }
  };

  return (
    <Section title="Theory and algorithm" description="Ordered text shown alongside the practical. Positions must be unique.">
      {steps.error && <p role="alert" className="text-sm text-red-600">{steps.error}</p>}
      <ol className="space-y-3">
        {(steps.data ?? []).map((s) => (
          <StepRow key={`${s.id}-${s.position}`} step={s} experimentId={experimentId} onChanged={() => steps.refetch()} />
        ))}
      </ol>

      <form onSubmit={add} className="space-y-2 rounded-xl border border-dashed border-border p-4" noValidate>
        <p className="text-sm font-medium text-ink">Add step at position {nextPosition}</p>
        <div className="grid gap-2 sm:grid-cols-[80px_1fr]">
          <select className="input" aria-label="New step kind" value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value as AdminStep["kind"] })}>
            <option value="theory">Theory</option>
            <option value="algorithm">Algorithm</option>
            <option value="note">Note</option>
          </select>
          <input className="input" aria-label="New step title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        </div>
        <textarea className="input h-20" aria-label="New step text" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
        <Message text={message} />
        <button type="submit" className="btn-secondary">Add step</button>
      </form>
    </Section>
  );
}

// ---------- Page ----------

export default function AdminExperimentForm() {
  const { id = "new" } = useParams();
  const isNew = id === "new";
  const navigate = useNavigate();
  const experiment = useAsync<AdminExperiment | null>(async () => {
    if (isNew) return null;
    const all = await fetchExperimentsAdmin();
    return all.find((e) => e.id === id) ?? null;
  }, [id]);

  if (!isNew && experiment.loading) return <p className="text-sm text-muted">Loading experiment…</p>;
  if (!isNew && !experiment.data) {
    return (
      <div>
        <PageHeader title="Experiment not found" />
        <Link to="/admin/experiments" className="btn-secondary">Back to experiments</Link>
      </div>
    );
  }

  const current = experiment.data;

  return (
    <div>
      <PageHeader
        title={current ? `Edit: ${current.title}` : "New experiment"}
        description={current ? `Experiment ${current.number}` : "Fill in the details, then add the simulation, Java example and steps."}
        action={<Link to="/admin/experiments" className="btn-secondary">Back to list</Link>}
      />
      <AdminTabs />

      <div className="grid gap-6 xl:grid-cols-2">
        <Section title="Details" description="Shown on the experiment page and in the catalog.">
          <DetailsForm
            key={current?.id ?? "new"}
            experiment={current}
            onSaved={(savedId) => {
              if (isNew) navigate(`/admin/experiments/${savedId}`, { replace: true });
              else experiment.refetch();
            }}
          />
        </Section>

        {current ? (
          <div className="space-y-6">
            <SimulationEditor experimentId={current.id} />
            <CodeEditor experimentId={current.id} />
          </div>
        ) : (
          <p className="text-sm text-muted xl:col-span-1">
            Save the details first. The simulation, Java example and steps appear here after that.
          </p>
        )}

        {current && (
          <div className="xl:col-span-2">
            <StepsEditor experimentId={current.id} />
          </div>
        )}
      </div>
    </div>
  );
}
