import { useState } from "react";
import StepPlayer from "./StepPlayer";
import { CellRow } from "./viz";
import { ErrorText, OpButton, toInt, type Run } from "./simulators";
import {
  buildBinarySearchSteps,
  buildLinearSearchSteps,
  SEARCH_MAX,
  type SearchState,
} from "../../lib/sim/searchOps";

type Mode = "linear" | "binary";

const DEFAULT_VALUES = [5, 12, 18, 23, 31, 42, 57, 66];

export default function SearchSimulator({ mode }: { mode: Mode }) {
  const [valuesText, setValuesText] = useState(DEFAULT_VALUES.join(", "));
  const [values, setValues] = useState<number[]>(DEFAULT_VALUES);
  const [targetText, setTargetText] = useState("31");
  const [run, setRun] = useState<Run<SearchState> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const apply = () => {
    const parts = valuesText.split(",").map((p) => p.trim()).filter((p) => p !== "");
    const nums = parts.map(toInt);
    if (nums.length < 1) return setError("Enter at least one whole number.");
    if (nums.some((n) => n === null)) return setError("Values must be whole numbers separated by commas.");
    if (nums.length > SEARCH_MAX) return setError(`At most ${SEARCH_MAX} values fit here.`);
    setError(null);
    setRun(null);
    setValues(nums as number[]);
  };

  const start = () => {
    const target = toInt(targetText);
    if (target === null) return setError("Enter a whole number to search for.");
    setError(null);
    const steps = mode === "linear" ? buildLinearSearchSteps(values, target) : buildBinarySearchSteps(values, target);
    setRun({ id: (run?.id ?? 0) + 1, steps });
  };

  const initialCells: (number | null)[] = Array(SEARCH_MAX).fill(null);
  values.forEach((v, i) => (initialCells[i] = v));

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink">
            Values (up to {SEARCH_MAX}){mode === "binary" ? ", sorted automatically" : ""}
          </span>
          <input className="input" value={valuesText} onChange={(e) => setValuesText(e.target.value)} />
        </label>
        <OpButton onClick={apply}>Set values</OpButton>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block font-medium text-ink">Search for</span>
          <input className="input w-24" value={targetText} onChange={(e) => setTargetText(e.target.value)} />
        </label>
        <button className="btn-primary" onClick={start}>
          Run {mode === "linear" ? "linear" : "binary"} search
        </button>
        <OpButton onClick={() => setRun(null)}>Reset</OpButton>
      </div>
      <ErrorText text={error} />

      {run ? (
        <StepPlayer
          key={run.id}
          steps={run.steps}
          render={(s) => (
            <div className="space-y-2">
              <CellRow
                cells={s.cells}
                highlight={s.mid}
                pointers={[
                  { label: "L", index: s.low },
                  { label: "M", index: s.mid },
                  { label: "H", index: s.high },
                ]}
              />
              <p className="text-center text-xs text-muted">Comparisons so far: {s.comparisons}</p>
            </div>
          )}
        />
      ) : (
        <div className="rounded-2xl border border-border bg-background p-4">
          <CellRow cells={initialCells} highlight={null} />
          <p className="mt-4 text-center text-sm text-muted">Press Run to start the search.</p>
        </div>
      )}
    </div>
  );
}
