import type { Step } from "./types";

export const SEARCH_MAX = 12;

export interface SearchState {
  cells: (number | null)[];
  low: number | null;
  mid: number | null;
  high: number | null;
  found: number | null;
  comparisons: number;
}

const cellsOf = (values: number[]): (number | null)[] => {
  const cells: (number | null)[] = Array(SEARCH_MAX).fill(null);
  values.forEach((v, i) => (cells[i] = v));
  return cells;
};

export function buildLinearSearchSteps(values: number[], target: number): Step<SearchState>[] {
  const steps: Step<SearchState>[] = [];
  const cells = cellsOf(values);
  let comparisons = 0;

  const push = (mid: number | null, found: number | null, title: string, explanation: string) =>
    steps.push({
      state: { cells: [...cells], low: null, mid, high: null, found, comparisons },
      highlight: mid,
      title,
      explanation,
    });

  push(null, null, "Initial array", `Search for ${target} by checking each index from 0 onward. The array is not required to be sorted.`);

  for (let i = 0; i < values.length; i++) {
    comparisons += 1;
    if (values[i] === target) {
      push(i, i, "Found", `${target} is at index ${i}, after ${comparisons} comparison${comparisons > 1 ? "s" : ""}.`);
      return steps;
    }
    push(i, null, "Compare", `Index ${i} holds ${values[i]}, which is not ${target}. Move to the next index.`);
  }

  push(null, null, "Not found", `${target} is not in the array after ${comparisons} comparisons.`);
  return steps;
}

export function buildBinarySearchSteps(values: number[], target: number): Step<SearchState>[] {
  const steps: Step<SearchState>[] = [];
  const sorted = [...values].sort((a, b) => a - b);
  const cells = cellsOf(sorted);
  let comparisons = 0;

  const push = (low: number | null, mid: number | null, high: number | null, found: number | null, title: string, explanation: string) =>
    steps.push({
      state: { cells: [...cells], low, mid, high, found, comparisons },
      highlight: mid,
      title,
      explanation,
    });

  const sortedNote = JSON.stringify(values) === JSON.stringify(sorted) ? "" : " The values were sorted first, because binary search needs sorted data.";
  push(null, null, null, null, "Sorted input", `Search for ${target} in ${JSON.stringify(sorted)}.${sortedNote}`);

  let low = 0;
  let high = sorted.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    comparisons += 1;
    push(low, mid, high, null, "Compare middle", `Middle index is ${mid}, value ${sorted[mid]}. Compare it with ${target}.`);

    if (sorted[mid] === target) {
      push(low, mid, high, mid, "Found", `${target} is at index ${mid}, after ${comparisons} comparison${comparisons > 1 ? "s" : ""}.`);
      return steps;
    }
    if (target < sorted[mid]) {
      high = mid - 1;
      push(low, mid, high, null, "Search left", `${target} is smaller, so discard the right half. High moves to ${high}.`);
    } else {
      low = mid + 1;
      push(low, mid, high, null, "Search right", `${target} is larger, so discard the left half. Low moves to ${low}.`);
    }
  }

  push(null, null, null, null, "Not found", `The range is empty, so ${target} is not in the array after ${comparisons} comparisons.`);
  return steps;
}
