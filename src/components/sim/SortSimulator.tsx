import { useState } from "react";
import StepPlayer from "./StepPlayer";
import { ErrorText, OpButton, toInt, type Run } from "./simulators";
import {
  buildSortSteps,
  SORT_MAX,
  SORT_NAMES,
  type SortAlgorithm,
  type SortState,
} from "../../lib/sim/sortOps";
import { useViewMode } from "../../lib/viewMode";
import { Cells3D } from "./viz3d";

const DEFAULT_VALUES = [64, 34, 25, 12, 22, 11, 90];

function Bars2D({ state }: { state: SortState }) {
  const max = Math.max(1, ...state.arr.map((v) => Math.abs(v)));
  return (
    <div>
      <div className="flex h-56 items-end justify-center gap-2">
        {state.arr.map((v, i) => {
          const isDone = state.done.includes(i);
          const isActive = state.active.includes(i);
          const color = isActive ? "bg-primary" : isDone ? "bg-primary-dark" : "bg-gray-300";
          return (
            <div key={i} className="flex w-10 flex-col items-center justify-end">
              <span className="mb-1 text-xs font-semibold text-ink">{v}</span>
              <div
                className={`w-full rounded-t-md transition-all ${color}`}
                style={{ height: `${Math.max(8, (Math.abs(v) / max) * 180)}px` }}
              />
              <span className="mt-1 text-[11px] text-muted">[{i}]</span>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex justify-center gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded bg-primary" /> comparing or moving</span>
        <span className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded bg-primary-dark" /> in final place</span>
        <span className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded bg-gray-300" /> not yet placed</span>
      </div>
      <p className="mt-3 text-center text-xs text-muted">
        Comparisons: {state.comparisons} · Swaps or shifts: {state.swaps}
      </p>
    </div>
  );
}

export default function SortSimulator({ algorithm }: { algorithm: SortAlgorithm }) {
  const [valuesText, setValuesText] = useState(DEFAULT_VALUES.join(", "));
  const [values, setValues] = useState<number[]>(DEFAULT_VALUES);
  const [run, setRun] = useState<Run<SortState> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const apply = () => {
    const parts = valuesText.split(",").map((p) => p.trim()).filter((p) => p !== "");
    const nums = parts.map(toInt);
    if (nums.length < 2) return setError("Enter at least two whole numbers.");
    if (nums.some((n) => n === null)) return setError("Values must be whole numbers separated by commas.");
    if (nums.length > SORT_MAX) return setError(`At most ${SORT_MAX} values can be sorted here.`);
    setError(null);
    setRun(null);
    setValues(nums as number[]);
  };

  const start = () => {
    const steps = buildSortSteps(values, algorithm);
    setRun({ id: (run?.id ?? 0) + 1, steps });
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink">Values to sort (up to {SORT_MAX})</span>
          <input className="input" value={valuesText} onChange={(e) => setValuesText(e.target.value)} />
        </label>
        <OpButton onClick={apply}>Set values</OpButton>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn-primary" onClick={start}>Run {SORT_NAMES[algorithm]}</button>
        <OpButton
          onClick={() => {
            setRun(null);
          }}
        >
          Reset
        </OpButton>
      </div>
      <ErrorText text={error} />

      {run ? (
        <StepPlayer key={run.id} steps={run.steps} render={(s) => <Bars state={s} />} />
      ) : (
        <div className="rounded-2xl border border-border bg-background p-4">
          <Bars state={{ arr: values, done: [], active: [], comparisons: 0, swaps: 0 }} />
          <p className="mt-4 text-center text-sm text-muted">Press Run to start the step-by-step sort.</p>
        </div>
      )}
    </div>
  );
}


function Bars({ state }: { state: SortState }) {
  const mode = useViewMode();
  if (mode === "3d") {
    return <Cells3D cells={state.arr} highlight={null} layout="bars" active={state.active} done={state.done} />;
  }
  return <Bars2D state={state} />;
}
