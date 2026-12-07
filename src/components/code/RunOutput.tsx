import type { RunResult } from "../../lib/runner";
import { explainResult } from "../../lib/runOutcome";

const TONE_STYLE = {
  success: "border-green-300 bg-green-50 text-green-900",
  warning: "border-orange-300 bg-orange-50 text-orange-900",
  error: "border-red-300 bg-red-50 text-red-900",
} as const;

interface Props {
  result: RunResult | null;
  error: string | null;
  running: boolean;
  lookFor: string;
}

export default function RunOutput({ result, error, running, lookFor }: Props) {
  if (running) {
    return <p className="text-sm text-muted">Running your program…</p>;
  }
  if (error) {
    return (
      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
        <p className="font-semibold">Could not run the program.</p>
        <p className="mt-1">{error}</p>
      </div>
    );
  }
  if (!result) {
    return (
      <div className="rounded-xl border border-dashed border-border p-4 text-sm text-muted">
        Fill in the Input above, then press <span className="font-semibold text-ink">Run</span>. The result appears here.
      </div>
    );
  }

  const outcome = explainResult(result);
  return (
    <div className="space-y-3">
      <div role="status" className={`rounded-xl border p-4 text-sm ${TONE_STYLE[outcome.tone]}`}>
        <p className="font-semibold">{outcome.title}</p>
        <p className="mt-1">{outcome.details}</p>
      </div>

      <div>
        <p className="mb-1 text-xs font-semibold text-ink">Output</p>
        <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-gray-50 p-3 font-mono text-xs text-ink">
          {result.stdout || "(the program printed nothing)"}
        </pre>
      </div>

      {result.stderr && (
        <div>
          <p className="mb-1 text-xs font-semibold text-red-700">
            {result.status === "compile_error" ? "Compiler messages" : "Error messages"}
          </p>
          <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-red-50 p-3 font-mono text-xs text-red-700">
            {result.stderr}
          </pre>
        </div>
      )}

      <p className="text-xs text-muted">
        What to check: {lookFor}
      </p>
    </div>
  );
}
