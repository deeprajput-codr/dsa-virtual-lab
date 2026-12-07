import type { Step } from "./types";

export const QUEUE_CAPACITY = 6;

// front starts at 0 and rear at -1. The queue is empty when front > rear.
export interface QueueState {
  cells: (number | null)[];
  front: number;
  rear: number;
}

export type QueueOp =
  | { kind: "enqueue"; value: number }
  | { kind: "dequeue" }
  | { kind: "front" }
  | { kind: "rear" };

export function emptyQueue(): QueueState {
  return { cells: Array(QUEUE_CAPACITY).fill(null), front: 0, rear: -1 };
}

const clone = (s: QueueState): QueueState => ({ cells: [...s.cells], front: s.front, rear: s.rear });

export function buildQueueSteps(initial: QueueState, op: QueueOp): Step<QueueState>[] {
  const steps: Step<QueueState>[] = [];
  const s = clone(initial);
  const isEmpty = () => s.front > s.rear;

  const push = (highlight: number | null, title: string, explanation: string) =>
    steps.push({ state: clone(s), highlight, title, explanation });

  push(null, "Initial queue", isEmpty() ? "The queue is empty." : `Front is at index ${s.front}, rear is at index ${s.rear}.`);

  switch (op.kind) {
    case "enqueue": {
      if (s.rear === QUEUE_CAPACITY - 1) {
        push(null, "Overflow", "Rear is at the last slot, so no new element can be added. In a linear queue, space freed at the front is not reused.");
        break;
      }
      s.rear += 1;
      push(s.rear, "Advance rear", `Rear moves to index ${s.rear}.`);
      s.cells[s.rear] = op.value;
      push(s.rear, "Enqueue", `${op.value} is stored at the rear.`);
      break;
    }

    case "dequeue": {
      if (isEmpty()) {
        push(null, "Underflow", "The queue is empty. There is nothing to remove.");
        break;
      }
      const removed = s.cells[s.front];
      push(s.front, "Locate front", `The front element is ${removed}.`);
      s.cells[s.front] = null;
      s.front += 1;
      push(null, "Dequeue", `Removed ${removed}. Front moves to index ${s.front}.`);
      break;
    }

    case "front": {
      if (isEmpty()) {
        push(null, "Empty", "The queue is empty. There is no front element.");
        break;
      }
      push(s.front, "Front", `The front element is ${s.cells[s.front]}.`);
      break;
    }

    case "rear": {
      if (isEmpty()) {
        push(null, "Empty", "The queue is empty. There is no rear element.");
        break;
      }
      push(s.rear, "Rear", `The rear element is ${s.cells[s.rear]}.`);
      break;
    }
  }

  return steps;
}
