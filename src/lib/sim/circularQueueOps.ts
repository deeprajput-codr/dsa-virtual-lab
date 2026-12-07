import type { Step } from "./types";

export const CQ_CAPACITY = 5;

// front and rear wrap around with modulo. `count` decides full and empty,
// so a slot is never lost to a "keep one slot empty" rule.
export interface CircularQueueState {
  cells: (number | null)[];
  front: number;
  rear: number;
  count: number;
}

export type CircularQueueOp =
  | { kind: "enqueue"; value: number }
  | { kind: "dequeue" }
  | { kind: "front" }
  | { kind: "rear" };

export function emptyCircularQueue(): CircularQueueState {
  return { cells: Array(CQ_CAPACITY).fill(null), front: 0, rear: -1, count: 0 };
}

const clone = (s: CircularQueueState): CircularQueueState => ({
  cells: [...s.cells],
  front: s.front,
  rear: s.rear,
  count: s.count,
});

export function buildCircularQueueSteps(
  initial: CircularQueueState,
  op: CircularQueueOp,
): Step<CircularQueueState>[] {
  const steps: Step<CircularQueueState>[] = [];
  const s = clone(initial);

  const push = (highlight: number | null, title: string, explanation: string) =>
    steps.push({ state: clone(s), highlight, title, explanation });

  push(null, "Initial queue", s.count === 0 ? "The queue is empty." : `${s.count} of ${CQ_CAPACITY} slots are in use.`);

  switch (op.kind) {
    case "enqueue": {
      if (s.count === CQ_CAPACITY) {
        push(null, "Full", "All slots are in use, so no element can be added. Dequeue first.");
        break;
      }
      const oldRear = s.rear;
      s.rear = (s.rear + 1) % CQ_CAPACITY;
      push(s.rear, "Advance rear", oldRear === CQ_CAPACITY - 1 && s.rear === 0
        ? "Rear was at the last slot, so it wraps around to index 0."
        : `Rear moves to index ${s.rear}.`);
      s.cells[s.rear] = op.value;
      s.count += 1;
      push(s.rear, "Enqueue", `${op.value} is stored at index ${s.rear}. ${s.count} of ${CQ_CAPACITY} slots are in use.`);
      break;
    }

    case "dequeue": {
      if (s.count === 0) {
        push(null, "Empty", "The queue is empty. There is nothing to remove.");
        break;
      }
      const removed = s.cells[s.front];
      push(s.front, "Locate front", `The front element is ${removed}.`);
      s.cells[s.front] = null;
      s.front = (s.front + 1) % CQ_CAPACITY;
      s.count -= 1;
      push(null, "Dequeue", `Removed ${removed}. Front moves to index ${s.front}. ${s.count} slots remain in use.`);
      break;
    }

    case "front": {
      if (s.count === 0) {
        push(null, "Empty", "The queue is empty. There is no front element.");
        break;
      }
      push(s.front, "Front", `The front element is ${s.cells[s.front]}.`);
      break;
    }

    case "rear": {
      if (s.count === 0) {
        push(null, "Empty", "The queue is empty. There is no rear element.");
        break;
      }
      push(s.rear, "Rear", `The rear element is ${s.cells[s.rear]}.`);
      break;
    }
  }

  return steps;
}
