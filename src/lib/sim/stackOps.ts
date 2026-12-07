import type { Step } from "./types";

export const STACK_CAPACITY = 6;

// `top` is the index of the top element, or -1 when the stack is empty.
export interface StackState {
  cells: (number | null)[];
  top: number;
}

export type StackOp = { kind: "push"; value: number } | { kind: "pop" } | { kind: "peek" };

export function emptyStack(): StackState {
  return { cells: Array(STACK_CAPACITY).fill(null), top: -1 };
}

const clone = (s: StackState): StackState => ({ cells: [...s.cells], top: s.top });

export function buildStackSteps(initial: StackState, op: StackOp): Step<StackState>[] {
  const steps: Step<StackState>[] = [];
  const s = clone(initial);

  const push = (highlight: number | null, title: string, explanation: string) =>
    steps.push({ state: clone(s), highlight, title, explanation });

  push(null, "Initial stack", s.top === -1 ? "The stack is empty." : `The stack has ${s.top + 1} elements. Top is ${s.cells[s.top]}.`);

  switch (op.kind) {
    case "push": {
      if (s.top === STACK_CAPACITY - 1) {
        push(null, "Overflow", `The stack holds ${STACK_CAPACITY} elements and is full. ${op.value} cannot be pushed.`);
        break;
      }
      push(s.top + 1, "Check space", `Top is ${s.top}, so there is room for ${op.value}.`);
      s.top += 1;
      s.cells[s.top] = op.value;
      push(s.top, "Push", `Increase top to ${s.top} and store ${op.value} there.`);
      break;
    }

    case "pop": {
      if (s.top === -1) {
        push(null, "Underflow", "The stack is empty. There is nothing to pop.");
        break;
      }
      const removed = s.cells[s.top];
      push(s.top, "Locate top", `The top element is ${removed}.`);
      s.cells[s.top] = null;
      s.top -= 1;
      push(null, "Pop", `Removed ${removed}. Top is now ${s.top}.`);
      break;
    }

    case "peek": {
      if (s.top === -1) {
        push(null, "Underflow", "The stack is empty. Peek has no value to return.");
        break;
      }
      push(s.top, "Peek", `The top element is ${s.cells[s.top]}. The stack is not changed.`);
      break;
    }
  }

  return steps;
}
