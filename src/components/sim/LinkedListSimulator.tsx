import { useState } from "react";
import { Stage, ErrorText, OpButton, toInt, type Run } from "./simulators";
import { LinkedListView } from "./LinkedListView";
import { buildLinkedSteps, LIST_CAPACITY, makeList, type LLOp, type LLState } from "../../lib/sim/linkedListOps";

type Kind = "insert" | "delete" | "search" | "traverse" | "traverseBack";

function LinkedListSimulator({ doubly }: { doubly: boolean }) {
  const [base, setBase] = useState<LLState>(() => makeList([10, 20, 30]));
  const [initialText, setInitialText] = useState("10, 20, 30");
  const [kind, setKind] = useState<Kind>("insert");
  const [posText, setPosText] = useState("1");
  const [valueText, setValueText] = useState("99");
  const [run, setRun] = useState<Run<LLState> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const applyInitial = () => {
    const parts = initialText.split(",").map((p) => p.trim()).filter((p) => p !== "");
    const nums = parts.map(toInt);
    if (nums.some((n) => n === null)) return setError("Initial values must be whole numbers separated by commas.");
    if (nums.length > LIST_CAPACITY) return setError(`At most ${LIST_CAPACITY} nodes fit in this list.`);
    setError(null);
    setRun(null);
    setBase(makeList(nums as number[]));
  };

  const execute = () => {
    const pos = toInt(posText);
    const value = toInt(valueText);
    if (kind === "insert" && pos === null) return setError("Enter a whole number for the position.");
    if ((kind === "insert" || kind === "delete" || kind === "search") && value === null) {
      return setError("Enter a whole number for the value.");
    }
    setError(null);

    let op: LLOp;
    switch (kind) {
      case "insert":
        op = { kind, pos: pos!, value: value! };
        break;
      case "delete":
        op = { kind, value: value! };
        break;
      case "search":
        op = { kind, value: value! };
        break;
      case "traverse":
        op = { kind };
        break;
      case "traverseBack":
        op = { kind };
        break;
    }

    const steps = buildLinkedSteps(base, op, doubly);
    setRun({ id: (run?.id ?? 0) + 1, steps });
    setBase(steps[steps.length - 1].state);
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink">Initial values (head to tail)</span>
          <input className="input" value={initialText} onChange={(e) => setInitialText(e.target.value)} />
        </label>
        <OpButton onClick={applyInitial}>Set list</OpButton>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block font-medium text-ink">Operation</span>
          <select className="input w-auto" value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
            <option value="insert">Insert at position</option>
            <option value="delete">Delete value</option>
            <option value="search">Search value</option>
            <option value="traverse">Traverse forward</option>
            {doubly && <option value="traverseBack">Traverse backward</option>}
          </select>
        </label>
        {kind === "insert" && (
          <label className="text-sm">
            <span className="mb-1 block font-medium text-ink">Position</span>
            <input className="input w-24" value={posText} onChange={(e) => setPosText(e.target.value)} />
          </label>
        )}
        {(kind === "insert" || kind === "delete" || kind === "search") && (
          <label className="text-sm">
            <span className="mb-1 block font-medium text-ink">Value</span>
            <input className="input w-24" value={valueText} onChange={(e) => setValueText(e.target.value)} />
          </label>
        )}
        <button className="btn-primary" onClick={execute}>Run</button>
        <OpButton
          onClick={() => {
            setRun(null);
            setBase(makeList([]));
            setError(null);
          }}
        >
          Clear list
        </OpButton>
      </div>
      <ErrorText text={error} />
      <p className="text-xs text-muted">
        Capacity: {LIST_CAPACITY} nodes.{" "}
        {doubly ? "Each node has prev and next pointers, shown as ⇄." : "Each node has one next pointer, shown as →."}
      </p>

      <Stage<LLState>
        run={run}
        base={base}
        render={(s, h) => (
          <div className="space-y-2">
            <LinkedListView nodes={s.nodes} cursor={h} pending={s.pending} doubly={doubly} />
            <p className="text-center text-xs text-muted">
              {s.nodes.length} of {LIST_CAPACITY} nodes
            </p>
          </div>
        )}
      />
    </div>
  );
}

export function SinglyLinkedSimulator() {
  return <LinkedListSimulator doubly={false} />;
}

export function DoublyLinkedSimulator() {
  return <LinkedListSimulator doubly={true} />;
}
