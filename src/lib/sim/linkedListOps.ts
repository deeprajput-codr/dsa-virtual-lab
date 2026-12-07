import type { Step } from "./types";

export const LIST_CAPACITY = 8;

// nodes is the ordered list of values from head to tail. cursor is the node the
// temporary pointer is on. pending is a newly created node that is not linked yet.
export interface LLState {
  nodes: number[];
  cursor: number | null;
  pending: number | null;
}

export type LLOp =
  | { kind: "insert"; pos: number; value: number }
  | { kind: "delete"; value: number }
  | { kind: "search"; value: number }
  | { kind: "traverse" }
  | { kind: "traverseBack" };

export function makeList(values: number[]): LLState {
  return { nodes: [...values], cursor: null, pending: null };
}

const ref = (v: number | null) => (v === null ? "NULL" : `node ${v}`);

export function buildLinkedSteps(initial: LLState, op: LLOp, doubly: boolean): Step<LLState>[] {
  const steps: Step<LLState>[] = [];
  const s: LLState = { nodes: [...initial.nodes], cursor: null, pending: null };
  const n = () => s.nodes.length;
  const ptrs = doubly ? "prev and next" : "next";

  const push = (title: string, explanation: string) =>
    steps.push({
      state: { nodes: [...s.nodes], cursor: s.cursor, pending: s.pending },
      highlight: s.cursor,
      title,
      explanation,
    });

  push(
    "Initial list",
    n() === 0 ? "The list is empty, so head is NULL." : `The list has ${n()} nodes. Head holds ${s.nodes[0]}.`,
  );

  switch (op.kind) {
    case "insert": {
      const { pos, value } = op;
      if (pos < 0 || pos > n()) {
        push("Invalid position", `Position must be between 0 and ${n()}.`);
        break;
      }
      if (n() >= LIST_CAPACITY) {
        push("Overflow", `The list already has ${LIST_CAPACITY} nodes.`);
        break;
      }

      // Walk to the node just before the insertion point.
      for (let i = 0; i < pos; i++) {
        s.cursor = i;
        push("Traverse", `Move the temporary pointer to node ${s.nodes[i]}. Follow its next pointer to reach position ${pos}.`);
      }

      s.cursor = null;
      s.pending = value;
      push("Create node", `Allocate a new node with data ${value}. Its ${ptrs} pointers are not set yet.`);

      s.nodes.splice(pos, 0, value);
      s.pending = null;
      const before = pos > 0 ? s.nodes[pos - 1] : null;
      const after = pos + 1 < n() ? s.nodes[pos + 1] : null;

      const parts: string[] = [];
      parts.push(before === null ? "head = new node" : `${ref(before)}.next = new node`);
      parts.push(`new node.next = ${ref(after)}`);
      if (doubly) {
        if (after !== null) parts.push(`${ref(after)}.prev = new node`);
        parts.push(`new node.prev = ${ref(before)}`);
      }
      s.cursor = pos;
      push("Link node", `${parts.join("; ")}.`);

      s.cursor = null;
      push("Insert complete", `The list now has ${n()} nodes.`);
      break;
    }

    case "delete": {
      let found = -1;
      for (let i = 0; i < n(); i++) {
        s.cursor = i;
        const match = s.nodes[i] === op.value;
        push(
          match ? "Found" : "Compare",
          match ? `Node ${op.value} is at position ${i}.` : `Node ${s.nodes[i]} is not ${op.value}. Follow the next pointer.`,
        );
        if (match) {
          found = i;
          break;
        }
      }

      if (found === -1) {
        s.cursor = null;
        push("Not found", `${op.value} is not in the list. Nothing is deleted.`);
        break;
      }

      const before = found > 0 ? s.nodes[found - 1] : null;
      const after = found + 1 < n() ? s.nodes[found + 1] : null;
      const unlink: string[] = [];
      unlink.push(before === null ? `head = ${ref(after)}` : `${ref(before)}.next = ${ref(after)}`);
      if (doubly && after !== null) unlink.push(`${ref(after)}.prev = ${ref(before)}`);
      push("Unlink node", `Bypass node ${op.value}: ${unlink.join("; ")}.`);

      s.nodes.splice(found, 1);
      s.cursor = null;
      push("Delete complete", `Node ${op.value} is removed. The list now has ${n()} nodes.`);
      break;
    }

    case "search": {
      for (let i = 0; i < n(); i++) {
        s.cursor = i;
        const match = s.nodes[i] === op.value;
        push(match ? "Found" : "Compare", match ? `${op.value} found at position ${i}.` : `Node ${s.nodes[i]} is not ${op.value}.`);
        if (match) {
          s.cursor = null;
          return steps;
        }
      }
      s.cursor = null;
      push("Not found", `${op.value} is not in the list.`);
      break;
    }

    case "traverse": {
      for (let i = 0; i < n(); i++) {
        s.cursor = i;
        const nextText = i + 1 < n() ? `Follow next to node ${s.nodes[i + 1]}.` : "Next is NULL, so the traversal ends.";
        push("Visit", `Visit node ${s.nodes[i]}. ${nextText}`);
      }
      s.cursor = null;
      push("Traversal complete", `All ${n()} nodes were visited from head to tail.`);
      break;
    }

    case "traverseBack": {
      if (!doubly) {
        push("Not supported", "Backward traversal needs a doubly linked list.");
        break;
      }
      for (let i = n() - 1; i >= 0; i--) {
        s.cursor = i;
        const prevText = i > 0 ? `Follow prev to node ${s.nodes[i - 1]}.` : "Prev is NULL, so the traversal ends.";
        push("Visit backward", `Visit node ${s.nodes[i]}. ${prevText}`);
      }
      s.cursor = null;
      push("Traversal complete", `All ${n()} nodes were visited from tail to head.`);
      break;
    }
  }

  return steps;
}
