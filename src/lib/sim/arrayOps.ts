import type { Step } from "./types";

export const ARRAY_CAPACITY = 8;

export interface ArrayState {
  cells: (number | null)[];
  length: number;
}

export type ArrayOp =
  | { kind: "insert"; index: number; value: number }
  | { kind: "delete"; index: number }
  | { kind: "update"; index: number; value: number }
  | { kind: "search"; value: number }
  | { kind: "traverse" };

export function makeArray(values: number[]): ArrayState {
  const cells: (number | null)[] = Array(ARRAY_CAPACITY).fill(null);
  values.forEach((v, i) => (cells[i] = v));
  return { cells, length: values.length };
}

const clone = (s: ArrayState): ArrayState => ({ cells: [...s.cells], length: s.length });

export function buildArraySteps(initial: ArrayState, op: ArrayOp): Step<ArrayState>[] {
  const steps: Step<ArrayState>[] = [];
  const s = clone(initial);

  const push = (highlight: number | null, title: string, explanation: string) =>
    steps.push({ state: clone(s), highlight, title, explanation });

  push(null, "Initial array", `The array holds ${s.length} of ${ARRAY_CAPACITY} slots.`);

  switch (op.kind) {
    case "insert": {
      if (op.index < 0 || op.index > s.length) {
        push(null, "Invalid index", `Index must be between 0 and ${s.length} for insertion.`);
        break;
      }
      if (s.length >= ARRAY_CAPACITY) {
        push(null, "Overflow", "The array is full. Nothing can be inserted until an element is deleted.");
        break;
      }
      push(op.index, "Find position", `Insert ${op.value} at index ${op.index}. Elements from that index onward shift one place right.`);
      for (let j = s.length; j > op.index; j--) {
        s.cells[j] = s.cells[j - 1];
        push(j, "Shift right", `Copy the element at index ${j - 1} into index ${j}.`);
      }
      s.cells[op.index] = op.value;
      s.length += 1;
      push(op.index, "Insert value", `Place ${op.value} at index ${op.index}. The array now has ${s.length} elements.`);
      break;
    }

    case "delete": {
      if (op.index < 0 || op.index >= s.length) {
        push(null, "Invalid index", `Index must be between 0 and ${s.length - 1} for deletion.`);
        break;
      }
      push(op.index, "Locate element", `Element ${s.cells[op.index]} at index ${op.index} will be removed.`);
      for (let j = op.index; j < s.length - 1; j++) {
        s.cells[j] = s.cells[j + 1];
        push(j, "Shift left", `Copy the element at index ${j + 1} into index ${j}.`);
      }
      s.cells[s.length - 1] = null;
      s.length -= 1;
      push(null, "Delete complete", `The array now has ${s.length} elements.`);
      break;
    }

    case "update": {
      if (op.index < 0 || op.index >= s.length) {
        push(null, "Invalid index", `Index must be between 0 and ${s.length - 1} for update.`);
        break;
      }
      const old = s.cells[op.index];
      s.cells[op.index] = op.value;
      push(op.index, "Update value", `Index ${op.index} changes from ${old} to ${op.value}.`);
      break;
    }

    case "search": {
      for (let i = 0; i < s.length; i++) {
        const match = s.cells[i] === op.value;
        push(i, match ? "Found" : "Compare", match
          ? `${op.value} found at index ${i}.`
          : `Index ${i} holds ${s.cells[i]}, which is not ${op.value}.`);
        if (match) return steps;
      }
      push(null, "Not found", `${op.value} is not in the array.`);
      break;
    }

    case "traverse": {
      for (let i = 0; i < s.length; i++) {
        push(i, "Visit", `Visit index ${i}, value ${s.cells[i]}.`);
      }
      push(null, "Traversal complete", `All ${s.length} elements were visited once.`);
      break;
    }
  }

  return steps;
}
