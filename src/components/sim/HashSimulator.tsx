import { useState } from "react";
import StepPlayer from "./StepPlayer";
import { CellRow } from "./viz";
import { ErrorText, OpButton, toInt, type Run } from "./simulators";
import {
  buildChainingSteps,
  buildLinearProbeSteps,
  emptyChainTable,
  emptyLinearTable,
  HASH_FN_NAMES,
  HASH_SIZE,
  type ChainState,
  type HashFn,
  type LinearState,
  type ProbeOp,
} from "../../lib/sim/hashOps";

type Mode = "linear" | "chaining";

function ChainView({ state }: { state: ChainState }) {
  return (
    <div className="space-y-2">
      {state.buckets.map((chain, i) => {
        const active = state.bucket === i;
        return (
          <div key={i} className={`flex items-center gap-2 rounded-lg p-1.5 ${active ? "bg-green-50" : ""}`}>
            <span className={`w-16 text-right text-sm font-semibold ${active ? "text-primary" : "text-ink"}`}>[{i}]</span>
            <span className="text-muted">→</span>
            {chain.length === 0 ? (
              <span className="text-sm text-muted">empty</span>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                {chain.map((v, j) => {
                  const itemActive = active && state.item === j;
                  return (
                    <span key={j} className="flex items-center gap-1.5">
                      <span
                        className={`flex h-9 min-w-9 items-center justify-center rounded-md border-2 px-2 text-sm font-semibold ${
                          itemActive ? "border-primary bg-green-50 text-primary" : "border-border bg-background text-ink"
                        }`}
                      >
                        {v}
                      </span>
                      {j < chain.length - 1 && <span className="text-muted">→</span>}
                    </span>
                  );
                })}
                <span className="text-xs text-muted">→ NULL</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function HashSimulator({ mode }: { mode: Mode }) {
  const [hashFn, setHashFn] = useState<HashFn>("division");
  const [keyText, setKeyText] = useState("23");
  const [linearBase, setLinearBase] = useState<LinearState>(emptyLinearTable);
  const [chainBase, setChainBase] = useState<ChainState>(emptyChainTable);
  const [run, setRun] = useState<Run<LinearState | ChainState> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const execute = (kind: "insert" | "search") => {
    const key = toInt(keyText);
    if (key === null) return setError("Enter a whole number key.");
    setError(null);
    const op: ProbeOp = { kind, key };

    if (mode === "linear") {
      const steps = buildLinearProbeSteps(linearBase, op, hashFn);
      setRun({ id: (run?.id ?? 0) + 1, steps });
      setLinearBase(steps[steps.length - 1].state as LinearState);
    } else {
      const steps = buildChainingSteps(chainBase, op, hashFn);
      setRun({ id: (run?.id ?? 0) + 1, steps });
      setChainBase(steps[steps.length - 1].state as ChainState);
    }
  };

  const clear = () => {
    setRun(null);
    setLinearBase(emptyLinearTable());
    setChainBase(emptyChainTable());
    setError(null);
  };

  const loadSample = () => {
    setRun(null);
    setError(null);
    const keys = [10, 17, 24, 3, 31];
    if (mode === "linear") {
      let s = emptyLinearTable();
      for (const key of keys) {
        const steps = buildLinearProbeSteps(s, { kind: "insert", key }, hashFn);
        s = steps[steps.length - 1].state;
      }
      setLinearBase({ ...s, probe: null, home: null });
    } else {
      let s = emptyChainTable();
      for (const key of keys) {
        const steps = buildChainingSteps(s, { kind: "insert", key }, hashFn);
        s = steps[steps.length - 1].state;
      }
      setChainBase({ ...s, bucket: null, item: null });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block font-medium text-ink">Hash function</span>
          <select className="input w-auto" value={hashFn} onChange={(e) => setHashFn(e.target.value as HashFn)}>
            <option value="division">Division</option>
            <option value="multiplicative">Multiplicative</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium text-ink">Key</span>
          <input className="input w-24" value={keyText} onChange={(e) => setKeyText(e.target.value)} />
        </label>
        <button className="btn-primary" onClick={() => execute("insert")}>Insert</button>
        <OpButton onClick={() => execute("search")}>Search</OpButton>
        <OpButton onClick={loadSample}>Load sample</OpButton>
        <button className="btn-secondary ml-auto" onClick={clear}>Clear table</button>
      </div>
      <ErrorText text={error} />
      <p className="text-xs text-muted">
        {HASH_FN_NAMES[hashFn]}. {mode === "linear"
          ? `Table size ${HASH_SIZE}. Collisions are resolved by linear probing: check the next slot, wrapping around.`
          : `${HASH_SIZE} buckets. Collisions are resolved by chaining: keys in the same bucket form a linked list.`}
      </p>

      {run ? (
        <StepPlayer
          key={run.id}
          steps={run.steps}
          render={(s, h) =>
            mode === "linear" ? (
              <div className="space-y-2">
                <CellRow
                  cells={(s as LinearState).table}
                  highlight={h}
                  pointers={[{ label: "h", index: (s as LinearState).home }]}
                />
                <p className="text-center text-xs text-muted">Home slot h = hash of the key.</p>
              </div>
            ) : (
              <ChainView state={s as ChainState} />
            )
          }
        />
      ) : (
        <div className="rounded-2xl border border-border bg-background p-4">
          {mode === "linear" ? (
            <CellRow cells={linearBase.table} highlight={null} />
          ) : (
            <ChainView state={chainBase} />
          )}
          <p className="mt-4 text-center text-sm text-muted">Insert or search a key to start.</p>
        </div>
      )}
    </div>
  );
}

// The hashing experiment covers both collision strategies, so this wrapper switches between them.
export function HashingSimulator() {
  const [mode, setMode] = useState<Mode>("linear");
  return (
    <div className="space-y-5">
      <div role="group" aria-label="Collision strategy" className="inline-flex rounded-lg border border-border p-1">
        {(["linear", "chaining"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            aria-pressed={mode === m}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              mode === m ? "bg-primary text-white" : "text-ink hover:bg-gray-100"
            }`}
          >
            {m === "linear" ? "Linear probing" : "Chaining"}
          </button>
        ))}
      </div>
      <HashSimulator key={mode} mode={mode} />
    </div>
  );
}
