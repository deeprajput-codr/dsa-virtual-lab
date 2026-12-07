import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSimulationCompletion } from "./completion";
import type { Step } from "../../lib/sim/types";

interface Props<S> {
  steps: Step<S>[];
  render: (state: S, highlight: number | null) => ReactNode;
}

const SPEEDS = [
  { label: "Slow", ms: 1600 },
  { label: "Normal", ms: 900 },
  { label: "Fast", ms: 400 },
];

// The parent gives this component a new `key` for every run, so state starts fresh.
export default function StepPlayer<S>({ steps, render }: Props<S>) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);

  const last = steps.length - 1;
  const current = steps[index];
  const onDone = useSimulationCompletion();
  const reported = useRef(false);

  // Report once per run when the player reaches the final step.
  useEffect(() => {
    if (index === last && steps.length > 1 && !reported.current) {
      reported.current = true;
      onDone?.();
    }
  }, [index, last, steps.length, onDone]);

  // Advance one step per timer tick while playing, and stop at the end.
  useEffect(() => {
    if (!playing) return;
    if (index >= last) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setIndex((i) => i + 1), SPEEDS[speedIdx].ms);
    return () => window.clearTimeout(t);
  }, [playing, index, last, speedIdx]);

  const next = () => {
    setPlaying(false);
    setIndex((i) => Math.min(i + 1, last));
  };
  const prev = () => {
    setPlaying(false);
    setIndex((i) => Math.max(i - 1, 0));
  };
  const reset = () => {
    setPlaying(false);
    setIndex(0);
  };

  const atEnd = index >= last;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-background p-4">{render(current.state, current.highlight)}</div>

      <div className="rounded-2xl border border-border bg-gray-50 p-4" aria-live="polite">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-ink">
            Step {index + 1} of {steps.length}: {current.title}
          </p>
          <span className="text-xs text-muted">{Math.round(((index + 1) / steps.length) * 100)}%</span>
        </div>
        <p className="mt-2 text-sm text-muted">{current.explanation}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button className="btn-secondary" onClick={reset} disabled={index === 0 && !playing}>
          Reset
        </button>
        <button className="btn-secondary" onClick={prev} disabled={index === 0}>
          Previous
        </button>
        {playing ? (
          <button className="btn-primary" onClick={() => setPlaying(false)}>
            Pause
          </button>
        ) : (
          <button
            className="btn-primary"
            onClick={() => {
              if (atEnd) setIndex(0);
              setPlaying(true);
            }}
          >
            {atEnd ? "Replay" : index === 0 ? "Play" : "Resume"}
          </button>
        )}
        <button className="btn-secondary" onClick={next} disabled={atEnd}>
          Next
        </button>

        <label className="ml-auto flex items-center gap-2 text-sm text-muted">
          Speed
          <select
            className="input w-auto py-1.5"
            value={speedIdx}
            onChange={(e) => setSpeedIdx(Number(e.target.value))}
            aria-label="Animation speed"
          >
            {SPEEDS.map((s, i) => (
              <option key={s.label} value={i}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
