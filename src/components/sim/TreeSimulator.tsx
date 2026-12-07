import { useState } from "react";
import { Stage, ErrorText, OpButton, toInt, type Run } from "./simulators";
import { TreeView } from "./TreeView";
import { buildTreeSteps, MAX_TREE_NODES, treeFromValues, type TreeOp, type TreeState } from "../../lib/sim/treeOps";

type Variant = "bst" | "traversal";
type Kind = "insert" | "avlInsert" | "delete" | "search" | "inorder" | "preorder" | "postorder";

function TreeSimulator({ variant }: { variant: Variant }) {
  const [base, setBase] = useState<TreeState>(() => ({
    root: treeFromValues([50, 30, 70, 20, 40, 60, 80]),
    visited: [],
  }));
  const [initialText, setInitialText] = useState("50, 30, 70, 20, 40, 60, 80");
  const [kind, setKind] = useState<Kind>(variant === "bst" ? "insert" : "avlInsert");
  const [valueText, setValueText] = useState("35");
  const [run, setRun] = useState<Run<TreeState> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const applyInitial = () => {
    const parts = initialText.split(",").map((p) => p.trim()).filter((p) => p !== "");
    const nums = parts.map(toInt);
    if (nums.some((n) => n === null)) return setError("Initial values must be whole numbers separated by commas.");
    if (nums.length > MAX_TREE_NODES) return setError(`At most ${MAX_TREE_NODES} nodes fit in this tree.`);
    setError(null);
    setRun(null);
    setBase({ root: treeFromValues(nums as number[]), visited: [] });
  };

  const execute = () => {
    const needsValue = kind === "insert" || kind === "avlInsert" || kind === "delete" || kind === "search";
    const value = toInt(valueText);
    if (needsValue && value === null) return setError("Enter a whole number for the value.");
    setError(null);

    let op: TreeOp;
    switch (kind) {
      case "insert":
        op = { kind: "insert", value: value!, avl: false };
        break;
      case "avlInsert":
        op = { kind: "insert", value: value!, avl: true };
        break;
      case "delete":
        op = { kind, value: value! };
        break;
      case "search":
        op = { kind, value: value! };
        break;
      case "inorder":
      case "preorder":
      case "postorder":
        op = { kind };
        break;
    }

    const steps = buildTreeSteps(base, op);
    setRun({ id: (run?.id ?? 0) + 1, steps });
    setBase(steps[steps.length - 1].state);
  };

  const needsValue = kind === "insert" || kind === "avlInsert" || kind === "delete" || kind === "search";

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink">Initial values</span>
          <input className="input" value={initialText} onChange={(e) => setInitialText(e.target.value)} />
        </label>
        <OpButton onClick={applyInitial}>Set tree</OpButton>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block font-medium text-ink">Operation</span>
          <select className="input w-auto" value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
            {variant === "bst" ? (
              <>
                <option value="insert">BST insert</option>
                <option value="delete">BST delete</option>
                <option value="search">BST search</option>
              </>
            ) : (
              <>
                <option value="inorder">Inorder traversal</option>
                <option value="preorder">Preorder traversal</option>
                <option value="postorder">Postorder traversal</option>
                <option value="insert">BST insert (no balancing)</option>
                <option value="avlInsert">AVL insert (with rotations)</option>
              </>
            )}
          </select>
        </label>
        {needsValue && (
          <label className="text-sm">
            <span className="mb-1 block font-medium text-ink">Value</span>
            <input className="input w-24" value={valueText} onChange={(e) => setValueText(e.target.value)} />
          </label>
        )}
        <button className="btn-primary" onClick={execute}>Run</button>
        <OpButton
          onClick={() => {
            setRun(null);
            setBase({ root: null, visited: [] });
            setError(null);
          }}
        >
          Clear tree
        </OpButton>
      </div>
      <ErrorText text={error} />
      <p className="text-xs text-muted">
        bf is the balance factor (left height minus right height). A node is unbalanced when bf is 2 or -2 or beyond, and is shown in red.
      </p>

      <Stage<TreeState>
        run={run}
        base={base}
        render={(s, h) => (
          <div className="space-y-3">
            <TreeView root={s.root} highlight={h} />
            {s.visited.length > 0 && (
              <p className="text-center text-sm text-ink">
                <span className="text-muted">Visited:</span> {s.visited.join(" → ")}
              </p>
            )}
          </div>
        )}
      />
    </div>
  );
}

export function BinarySearchTreeSimulator() {
  return <TreeSimulator variant="bst" />;
}

export function TreeTraversalSimulator() {
  return <TreeSimulator variant="traversal" />;
}
