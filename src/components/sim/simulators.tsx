import { useState, type ReactNode } from "react";
import StepPlayer from "./StepPlayer";
import { CellRow, CircularView, StackView } from "./viz";
import type { Step } from "../../lib/sim/types";
import { ARRAY_CAPACITY, buildArraySteps, makeArray, type ArrayOp, type ArrayState } from "../../lib/sim/arrayOps";
import { buildStackSteps, emptyStack, STACK_CAPACITY, type StackOp, type StackState } from "../../lib/sim/stackOps";
import { buildQueueSteps, emptyQueue, QUEUE_CAPACITY, type QueueOp, type QueueState } from "../../lib/sim/queueOps";
import {
  buildCircularQueueSteps,
  CQ_CAPACITY,
  emptyCircularQueue,
  type CircularQueueOp,
  type CircularQueueState,
} from "../../lib/sim/circularQueueOps";

export interface Run<S> {
  id: number;
  steps: Step<S>[];
}

// Accepts whole numbers such as 42 or -7. Returns null for anything else.
export const toInt = (text: string): number | null => {
  const t = text.trim();
  return /^-?\d+$/.test(t) ? Number(t) : null;
};

// Shows the latest run in the step player, or the current state when no run exists.
export function Stage<S>({
  run,
  base,
  render,
}: {
  run: Run<S> | null;
  base: S;
  render: (s: S, h: number | null) => ReactNode;
}) {
  if (run) return <StepPlayer key={run.id} steps={run.steps} render={render} />;
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-background p-4">{render(base, null)}</div>
      <p className="text-sm text-muted">Choose an operation to start the step-by-step run.</p>
    </div>
  );
}

export function ErrorText({ text }: { text: string | null }) {
  if (!text) return null;
  return <p role="alert" className="text-sm text-red-600">{text}</p>;
}

export function OpButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button className="btn-secondary" onClick={onClick}>
      {children}
    </button>
  );
}

// ---------- Array operations ----------

type ArrayKind = "insert" | "delete" | "update" | "search" | "traverse";

export function ArraySimulator() {
  const [base, setBase] = useState<ArrayState>(() => makeArray([10, 20, 30, 40]));
  const [initialText, setInitialText] = useState("10, 20, 30, 40");
  const [kind, setKind] = useState<ArrayKind>("insert");
  const [indexText, setIndexText] = useState("1");
  const [valueText, setValueText] = useState("99");
  const [run, setRun] = useState<Run<ArrayState> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const applyInitial = () => {
    const parts = initialText.split(",").map((p) => p.trim()).filter((p) => p !== "");
    const nums = parts.map(toInt);
    if (nums.some((n) => n === null)) return setError("Initial values must be whole numbers separated by commas.");
    if (nums.length > ARRAY_CAPACITY) return setError(`At most ${ARRAY_CAPACITY} values fit in this array.`);
    setError(null);
    setRun(null);
    setBase(makeArray(nums as number[]));
  };

  const execute = () => {
    const index = toInt(indexText);
    const value = toInt(valueText);
    const needsIndex = kind === "insert" || kind === "delete" || kind === "update";
    const needsValue = kind === "insert" || kind === "update" || kind === "search";
    if (needsIndex && index === null) return setError("Enter a whole number for the index.");
    if (needsValue && value === null) return setError("Enter a whole number for the value.");
    setError(null);

    let op: ArrayOp;
    switch (kind) {
      case "insert":
        op = { kind, index: index!, value: value! };
        break;
      case "delete":
        op = { kind, index: index! };
        break;
      case "update":
        op = { kind, index: index!, value: value! };
        break;
      case "search":
        op = { kind, value: value! };
        break;
      case "traverse":
        op = { kind };
        break;
    }

    const steps = buildArraySteps(base, op);
    setRun({ id: (run?.id ?? 0) + 1, steps });
    setBase(steps[steps.length - 1].state);
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink">Initial values</span>
          <input className="input" value={initialText} onChange={(e) => setInitialText(e.target.value)} />
        </label>
        <OpButton onClick={applyInitial}>Set array</OpButton>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block font-medium text-ink">Operation</span>
          <select className="input w-auto" value={kind} onChange={(e) => setKind(e.target.value as ArrayKind)}>
            <option value="insert">Insert at index</option>
            <option value="delete">Delete at index</option>
            <option value="update">Update at index</option>
            <option value="search">Linear search value</option>
            <option value="traverse">Traverse</option>
          </select>
        </label>
        {(kind === "insert" || kind === "delete" || kind === "update") && (
          <label className="text-sm">
            <span className="mb-1 block font-medium text-ink">Index</span>
            <input className="input w-24" value={indexText} onChange={(e) => setIndexText(e.target.value)} />
          </label>
        )}
        {(kind === "insert" || kind === "update" || kind === "search") && (
          <label className="text-sm">
            <span className="mb-1 block font-medium text-ink">Value</span>
            <input className="input w-24" value={valueText} onChange={(e) => setValueText(e.target.value)} />
          </label>
        )}
        <button className="btn-primary" onClick={execute}>Run</button>
      </div>
      <ErrorText text={error} />

      <Stage<ArrayState>
        run={run}
        base={base}
        render={(s, h) => (
          <div className="space-y-2">
            <CellRow cells={s.cells} highlight={h} />
            <p className="text-center text-xs text-muted">
              Length {s.length} of {ARRAY_CAPACITY}
            </p>
          </div>
        )}
      />
    </div>
  );
}

// ---------- Stack ----------

export function StackSimulator() {
  const [base, setBase] = useState<StackState>(emptyStack);
  const [run, setRun] = useState<Run<StackState> | null>(null);
  const [valueText, setValueText] = useState("7");
  const [error, setError] = useState<string | null>(null);

  const execute = (op: StackOp) => {
    const steps = buildStackSteps(base, op);
    setRun({ id: (run?.id ?? 0) + 1, steps });
    setBase(steps[steps.length - 1].state);
  };

  const push = () => {
    const value = toInt(valueText);
    if (value === null) return setError("Enter a whole number to push.");
    setError(null);
    execute({ kind: "push", value });
  };

  const clear = () => {
    setRun(null);
    setBase(emptyStack());
    setError(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block font-medium text-ink">Value</span>
          <input className="input w-24" value={valueText} onChange={(e) => setValueText(e.target.value)} />
        </label>
        <button className="btn-primary" onClick={push}>Push</button>
        <OpButton onClick={() => execute({ kind: "pop" })}>Pop</OpButton>
        <OpButton onClick={() => execute({ kind: "peek" })}>Peek</OpButton>
        <button className="btn-secondary ml-auto" onClick={clear}>Clear stack</button>
      </div>
      <ErrorText text={error} />
      <p className="text-xs text-muted">Capacity: {STACK_CAPACITY} elements.</p>

      <Stage<StackState>
        run={run}
        base={base}
        render={(s, h) => <StackView cells={s.cells} top={s.top} highlight={h} />}
      />
    </div>
  );
}

// ---------- Linear queue ----------

export function QueueSimulator() {
  const [base, setBase] = useState<QueueState>(emptyQueue);
  const [run, setRun] = useState<Run<QueueState> | null>(null);
  const [valueText, setValueText] = useState("5");
  const [error, setError] = useState<string | null>(null);

  const execute = (op: QueueOp) => {
    const steps = buildQueueSteps(base, op);
    setRun({ id: (run?.id ?? 0) + 1, steps });
    setBase(steps[steps.length - 1].state);
  };

  const enqueue = () => {
    const value = toInt(valueText);
    if (value === null) return setError("Enter a whole number to enqueue.");
    setError(null);
    execute({ kind: "enqueue", value });
  };

  const clear = () => {
    setRun(null);
    setBase(emptyQueue());
    setError(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block font-medium text-ink">Value</span>
          <input className="input w-24" value={valueText} onChange={(e) => setValueText(e.target.value)} />
        </label>
        <button className="btn-primary" onClick={enqueue}>Enqueue</button>
        <OpButton onClick={() => execute({ kind: "dequeue" })}>Dequeue</OpButton>
        <OpButton onClick={() => execute({ kind: "front" })}>Front</OpButton>
        <OpButton onClick={() => execute({ kind: "rear" })}>Rear</OpButton>
        <button className="btn-secondary ml-auto" onClick={clear}>Clear queue</button>
      </div>
      <ErrorText text={error} />
      <p className="text-xs text-muted">Capacity: {QUEUE_CAPACITY} slots. Front and rear are shown above the cells.</p>

      <Stage<QueueState>
        run={run}
        base={base}
        render={(s, h) => {
          const nonEmpty = s.front <= s.rear;
          const pointers = nonEmpty
            ? [
                { label: "F", index: s.front },
                { label: "R", index: s.rear },
              ]
            : [];
          return <CellRow cells={s.cells} highlight={h} pointers={pointers} />;
        }}
      />
    </div>
  );
}

// ---------- Circular queue ----------

export function CircularQueueSimulator() {
  const [base, setBase] = useState<CircularQueueState>(emptyCircularQueue);
  const [run, setRun] = useState<Run<CircularQueueState> | null>(null);
  const [valueText, setValueText] = useState("5");
  const [error, setError] = useState<string | null>(null);

  const execute = (op: CircularQueueOp) => {
    const steps = buildCircularQueueSteps(base, op);
    setRun({ id: (run?.id ?? 0) + 1, steps });
    setBase(steps[steps.length - 1].state);
  };

  const enqueue = () => {
    const value = toInt(valueText);
    if (value === null) return setError("Enter a whole number to enqueue.");
    setError(null);
    execute({ kind: "enqueue", value });
  };

  const clear = () => {
    setRun(null);
    setBase(emptyCircularQueue());
    setError(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block font-medium text-ink">Value</span>
          <input className="input w-24" value={valueText} onChange={(e) => setValueText(e.target.value)} />
        </label>
        <button className="btn-primary" onClick={enqueue}>Enqueue</button>
        <OpButton onClick={() => execute({ kind: "dequeue" })}>Dequeue</OpButton>
        <OpButton onClick={() => execute({ kind: "front" })}>Front</OpButton>
        <OpButton onClick={() => execute({ kind: "rear" })}>Rear</OpButton>
        <button className="btn-secondary ml-auto" onClick={clear}>Clear queue</button>
      </div>
      <ErrorText text={error} />
      <p className="text-xs text-muted">
        Capacity: {CQ_CAPACITY} slots. Rear wraps from the last slot back to index 0 when there is free space.
      </p>

      <Stage<CircularQueueState>
        run={run}
        base={base}
        render={(s, h) => (
          <CircularView cells={s.cells} front={s.front} rear={s.rear} count={s.count} highlight={h} />
        )}
      />
    </div>
  );
}
