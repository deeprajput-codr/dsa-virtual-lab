import { useEffect, useMemo, useState } from "react";
import {
  buildLines,
  currentValues,
  defaultBuilderState,
  experimentInputFor,
  syncLists,
  type BuilderState,
  type ExperimentInput,
  type FieldsSpec,
  type MenuSpec,
} from "../../lib/experimentInputs";
import { loadBuilder, saveBuilder } from "../../lib/savedCode";

interface Props {
  slug: string;
  // Gets the exact text the program will read, and whether every answer is valid.
  onChange: (text: string, valid: boolean) => void;
}

// Chooses the right form for the experiment. Experiments without a spec get a plain input box.
export default function ExperimentInputBuilder({ slug, onChange }: Props) {
  const spec = experimentInputFor(slug);
  if (!spec) return <PlainInput onChange={onChange} />;
  return <Builder key={slug} slug={slug} spec={spec} onChange={onChange} />;
}

function PlainInput({ onChange }: { onChange: (text: string, valid: boolean) => void }) {
  const [text, setText] = useState("");
  useEffect(() => {
    onChange(text, text.trim() !== "");
    // onChange is not a dependency on purpose, so the parent is not updated in a loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted">Type the input your program reads, one value per line.</p>
      <textarea
        aria-label="Input"
        className="input h-28 font-mono text-xs"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
    </div>
  );
}

function Builder({ slug, spec, onChange }: { slug: string; spec: ExperimentInput; onChange: (text: string, valid: boolean) => void }) {
  const [state, setState] = useState<BuilderState>(() => {
    const saved = loadBuilder<BuilderState>(slug);
    return syncLists(spec, saved ?? defaultBuilderState(spec));
  });
  const [newOption, setNewOption] = useState(() => (spec.mode === "menu" ? spec.options[0].id : ""));
  const [newValue, setNewValue] = useState(() => {
    if (spec.mode !== "menu") return "";
    return String(spec.options[0].valueDef ?? "");
  });

  const built = useMemo(() => buildLines(spec, state), [spec, state]);

  useEffect(() => {
    saveBuilder(slug, state);
  }, [slug, state]);

  useEffect(() => {
    onChange(built.lines.join("\n"), built.errors.length === 0);
    // onChange is not a dependency on purpose, so the parent is not updated in a loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [built]);

  const setNumber = (id: string, raw: string) =>
    setState((s) => syncLists(spec, { ...s, numbers: { ...s.numbers, [id]: raw } }));

  const resetExample = () => setState(defaultBuilderState(spec));

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-gray-50 p-3 text-sm text-ink">
        <p className="font-semibold">What this program does</p>
        <p className="mt-1 text-muted">{spec.summary}</p>
      </div>

      {spec.mode === "fields" ? (
        <FieldsForm spec={spec} state={state} setNumber={setNumber} setState={setState} />
      ) : (
        <MenuForm
          spec={spec}
          state={state}
          setNumber={setNumber}
          setState={setState}
          newOption={newOption}
          setNewOption={setNewOption}
          newValue={newValue}
          setNewValue={setNewValue}
        />
      )}

      {built.errors.length > 0 ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
          <p className="font-semibold">Fix these before you press Run:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            {built.errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p role="status" className="text-sm font-medium text-primary">
          All answers are valid. Press Run.
        </p>
      )}

      <details className="rounded-xl border border-border p-3 text-sm">
        <summary className="cursor-pointer font-medium text-ink">
          What the program will receive ({built.lines.length} lines)
        </summary>
        <ol className="mt-2 space-y-1 font-mono text-xs text-muted">
          {built.explained.map((e, i) => (
            <li key={i}>
              <span className="text-ink">Line {i + 1}</span> {e.text} → <span className="font-semibold text-ink">{e.value}</span>
            </li>
          ))}
        </ol>
      </details>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-secondary" onClick={resetExample}>
          Reset to example values
        </button>
      </div>
    </div>
  );
}

function FieldsForm({
  spec,
  state,
  setNumber,
  setState,
}: {
  spec: FieldsSpec;
  state: BuilderState;
  setNumber: (id: string, raw: string) => void;
  setState: (updater: (s: BuilderState) => BuilderState) => void;
}) {
  const live = currentValues(spec, state);
  let step = 0;
  return (
    <div className="space-y-4">
      {spec.fields.map((f) => {
        if (f.when && !f.when(live)) return null;
        if (f.kind === "number") {
          step += 1;
          return (
            <div key={f.id}>
              <label htmlFor={`f-${f.id}`} className="mb-1 block text-sm font-medium text-ink">
                {step}. {f.label}
              </label>
              <input
                id={`f-${f.id}`}
                inputMode="numeric"
                className="input w-40"
                value={state.numbers[f.id] ?? ""}
                onChange={(e) => setNumber(f.id, e.target.value)}
              />
            </div>
          );
        }
        step += 1;
        const items = state.lists[f.id] ?? [];
        return (
          <div key={f.id} className="space-y-2">
            <p className="text-sm font-medium text-ink">
              {step}. {f.label}s ({items.length} {items.length === 1 ? "value" : "values"})
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {items.map((value, i) => (
                <label key={i} className="flex items-center gap-2 text-xs text-muted">
                  <span className="w-24 shrink-0">
                    {f.label} {i + 1}
                  </span>
                  <input
                    inputMode="numeric"
                    className="input font-mono"
                    value={value}
                    onChange={(e) =>
                      setState((s) => ({
                        ...s,
                        lists: {
                          ...s.lists,
                          [f.id]: (s.lists[f.id] ?? []).map((x, idx) => (idx === i ? e.target.value : x)),
                        },
                      }))
                    }
                  />
                </label>
              ))}
              {items.length === 0 && <p className="text-xs text-muted">Enter the size above to add values.</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function MenuForm({
  spec,
  state,
  setNumber,
  setState,
  newOption,
  setNewOption,
  newValue,
  setNewValue,
}: {
  spec: MenuSpec;
  state: BuilderState;
  setNumber: (id: string, raw: string) => void;
  setState: (updater: (s: BuilderState) => BuilderState) => void;
  newOption: string;
  setNewOption: (id: string) => void;
  newValue: string;
  setNewValue: (v: string) => void;
}) {
  const chosen = spec.options.find((o) => o.id === newOption) ?? spec.options[0];

  const addStep = () => {
    setState((s) => ({ ...s, steps: [...s.steps, { option: chosen.id, value: chosen.valueLabel ? newValue : "" }] }));
  };

  return (
    <div className="space-y-4">
      {spec.setup.map((f, i) => (
        <div key={f.id}>
          <label htmlFor={`setup-${f.id}`} className="mb-1 block text-sm font-medium text-ink">
            {i + 1}. {f.label}
          </label>
          <input
            id={`setup-${f.id}`}
            inputMode="numeric"
            className="input w-40"
            value={state.numbers[f.id] ?? ""}
            onChange={(e) => setNumber(f.id, e.target.value)}
          />
        </div>
      ))}

      <div className="rounded-xl border border-border p-3">
        <p className="text-sm font-semibold text-ink">
          {spec.setup.length + 1}. Build the steps the menu will receive
        </p>
        <p className="mt-1 text-xs text-muted">
          Choose an operation, fill its value if asked, then press Add step. Steps run in the order you add them.
        </p>
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="text-xs text-muted">
            Operation
            <select
              className="input mt-1 w-56"
              value={chosen.id}
              onChange={(e) => {
                setNewOption(e.target.value);
                const opt = spec.options.find((o) => o.id === e.target.value);
                setNewValue(String(opt?.valueDef ?? ""));
              }}
            >
              {spec.options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          {chosen.valueLabel && (
            <label className="text-xs text-muted">
              {chosen.valueLabel}
              <input
                inputMode="numeric"
                className="input mt-1 w-32 font-mono"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
              />
            </label>
          )}
          <button type="button" className="btn-primary" onClick={addStep}>
            Add step
          </button>
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-semibold text-ink">Steps ({state.steps.length})</p>
          {state.steps.length > 0 && (
            <button
              type="button"
              className="text-xs font-medium text-red-600 hover:text-red-700"
              onClick={() => setState((s) => ({ ...s, steps: [] }))}
            >
              Clear all steps
            </button>
          )}
        </div>
        {state.steps.length === 0 && <p className="text-sm text-muted">No steps yet. Add one above.</p>}
        <ol className="space-y-2">
          {state.steps.map((step, i) => {
            const opt = spec.options.find((o) => o.id === step.option);
            return (
              <li key={i} className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm">
                <span>
                  <span className="font-semibold text-ink">{i + 1}.</span> {opt?.label ?? "Unknown step"}
                  {opt?.valueLabel && <span className="font-mono text-ink"> {step.value}</span>}
                </span>
                <span className="flex gap-3 text-xs">
                  <button
                    type="button"
                    className="font-medium text-muted hover:text-ink disabled:opacity-40"
                    disabled={i === 0}
                    onClick={() =>
                      setState((s) => {
                        const steps = [...s.steps];
                        [steps[i - 1], steps[i]] = [steps[i], steps[i - 1]];
                        return { ...s, steps };
                      })
                    }
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    className="font-medium text-red-600 hover:text-red-700"
                    onClick={() => setState((s) => ({ ...s, steps: s.steps.filter((_, idx) => idx !== i) }))}
                  >
                    Remove
                  </button>
                </span>
              </li>
            );
          })}
        </ol>
        <p className="mt-2 text-xs text-muted">
          The program exits automatically at the end (menu choice {spec.exitChoice}).
        </p>
      </div>
    </div>
  );
}
