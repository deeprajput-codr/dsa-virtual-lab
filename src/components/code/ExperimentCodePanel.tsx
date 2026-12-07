import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import { Link } from "react-router-dom";
import { starterCode } from "../../lib/javaStarter";
import { runJava, type RunResult } from "../../lib/runner";
import { recordAttempt } from "../../lib/progress";
import { clearCode, loadCode, saveCode } from "../../lib/savedCode";
import ExperimentInputBuilder from "./ExperimentInputBuilder";
import { defineLabTheme } from "../../lib/monacoTheme";
import RunOutput from "./RunOutput";
import { experimentInputFor } from "../../lib/experimentInputs";

interface Props {
  // Used to store edits and answers. Use "playground" when there is no experiment.
  slug: string;
  experimentId?: string;
  title: string;
  // The original program from the database. Falls back to a starter template when empty.
  initialCode: string | null;
  // Links back to the experiment page, if there is one.
  backTo?: { to: string; label: string };
}

export default function ExperimentCodePanel({ slug, experimentId, title, initialCode, backTo }: Props) {
  const original = initialCode ?? starterCode(title);
  const spec = experimentInputFor(slug);
  const [code, setCode] = useState(() => loadCode(slug) ?? original);
  const [stdin, setStdin] = useState("");
  const [inputValid, setInputValid] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [saveNote, setSaveNote] = useState<string | null>(null);

  // Keep the student's edits in this browser, so they survive a reload.
  useEffect(() => {
    if (code === original) clearCode(slug);
    else saveCode(slug, code);
  }, [code, original, slug]);

  const edited = code !== original;

  const reset = () => {
    clearCode(slug);
    setCode(original);
    setResult(null);
  };

  const run = async () => {
    setRunning(true);
    setError(null);
    setResult(null);
    setSaveNote(null);
    try {
      const outcome = await runJava(code, stdin);
      setResult(outcome);
      if (experimentId) {
        recordAttempt({
          experimentId,
          kind: "code",
          completed: outcome.status === "ok",
          source: code,
          resultStatus: outcome.status,
          durationMs: outcome.time_ms,
        })
          .then(() => setSaveNote("Saved to your progress."))
          .catch((err: unknown) => setSaveNote(err instanceof Error ? err.message : "Could not save this run."));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong while running the code.");
    } finally {
      setRunning(false);
    }
  };

  const canRun = !running && code.trim() !== "" && inputValid;

  return (
    <div className="space-y-6">
      {/* Step 1: the program */}
      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="border-l-4 border-red-600 pl-2 text-sm font-semibold text-ink">
            Step 1 · The Java program {edited && <span className="ml-1 text-xs font-normal text-primary">(edited, saved in this browser)</span>}
          </h3>
          <button
            className="text-xs font-medium text-primary hover:text-primary disabled:opacity-50"
            onClick={reset}
            disabled={running || !edited}
          >
            Reset to original
          </button>
        </div>
        <div className="overflow-hidden rounded-xl border border-border">
          <Editor
            height="340px"
            language="java"
            theme="lab-colors"
            beforeMount={defineLabTheme}
            value={code}
            onChange={(v) => setCode(v ?? "")}
            options={{ minimap: { enabled: false }, fontSize: 13, scrollBeyondLastLine: false, tabSize: 4, automaticLayout: true }}
          />
        </div>
        <p className="text-xs text-muted">The class must stay named Main.</p>
      </section>

      {/* Step 2: the input */}
      <section className="space-y-2">
        <h3 className="border-l-4 border-green-600 pl-2 text-sm font-semibold text-ink">Step 2 · Type the input</h3>
        {spec ? (
          <p className="text-xs text-muted">Fill in each box. The program reads them in this order.</p>
        ) : null}
        <ExperimentInputBuilder
          slug={slug}
          onChange={(text, valid) => {
            setStdin(text);
            setInputValid(valid);
          }}
        />
      </section>

      {/* Step 3: run */}
      <section className="space-y-2">
        <h3 className="border-l-4 border-orange-600 pl-2 text-sm font-semibold text-ink">Step 3 · Press Run</h3>
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn-primary" onClick={run} disabled={!canRun}>
            {running ? "Running…" : "Run"}
          </button>
          {!inputValid && <span className="text-xs text-muted">Fix the input above to enable Run.</span>}
          {backTo && (
            <Link to={backTo.to} className="text-xs font-medium text-primary hover:text-primary">
              {backTo.label}
            </Link>
          )}
        </div>
        {saveNote && <p className="text-xs text-muted">{saveNote}</p>}
      </section>

      {/* Step 4: result */}
      <section className="space-y-2">
        <h3 className="border-l-4 border-violet-600 pl-2 text-sm font-semibold text-ink">Step 4 · Read the result</h3>
        <RunOutput result={result} error={error} running={running} lookFor={spec?.lookFor ?? "The Output shows what the program printed."} />
      </section>
    </div>
  );
}
