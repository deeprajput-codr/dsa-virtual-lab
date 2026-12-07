import type { Step } from "./types";

export const SORT_MAX = 12;

export type SortAlgorithm = "bubble" | "selection" | "insertion" | "merge" | "quick";

export interface SortState {
  arr: number[];
  // Indices already in their final position.
  done: number[];
  // Indices being compared or moved right now.
  active: number[];
  comparisons: number;
  swaps: number;
}

export const SORT_NAMES: Record<SortAlgorithm, string> = {
  bubble: "Bubble Sort",
  selection: "Selection Sort",
  insertion: "Insertion Sort",
  merge: "Merge Sort",
  quick: "Quick Sort",
};

export function initialSortState(values: number[]): SortState {
  return { arr: [...values], done: [], active: [], comparisons: 0, swaps: 0 };
}

export function buildSortSteps(input: number[], algorithm: SortAlgorithm): Step<SortState>[] {
  const steps: Step<SortState>[] = [];
  const s = initialSortState(input);

  const push = (active: number[], title: string, explanation: string) =>
    steps.push({
      state: { arr: [...s.arr], done: [...s.done], active: [...active], comparisons: s.comparisons, swaps: s.swaps },
      highlight: active.length ? active[0] : null,
      title,
      explanation,
    });

  const swap = (i: number, j: number) => {
    [s.arr[i], s.arr[j]] = [s.arr[j], s.arr[i]];
    s.swaps += 1;
  };

  push([], "Initial array", `Sort ${s.arr.length} values using ${SORT_NAMES[algorithm]}.`);

  switch (algorithm) {
    case "bubble": {
      const n = s.arr.length;
      for (let pass = 0; pass < n - 1; pass++) {
        let swapped = false;
        for (let j = 0; j < n - pass - 1; j++) {
          s.comparisons += 1;
          push([j, j + 1], "Compare", `Compare ${s.arr[j]} and ${s.arr[j + 1]}.`);
          if (s.arr[j] > s.arr[j + 1]) {
            swap(j, j + 1);
            swapped = true;
            push([j, j + 1], "Swap", `${s.arr[j + 1]} is larger, so the two values are swapped.`);
          }
        }
        s.done.push(n - pass - 1);
        push([], "Pass complete", `The largest remaining value, ${s.arr[n - pass - 1]}, is in its final place.`);
        if (!swapped) break;
      }
      for (let i = 0; i < n; i++) if (!s.done.includes(i)) s.done.push(i);
      push([], "Sorted", "No swaps were needed in the last pass, so the array is sorted.");
      break;
    }

    case "selection": {
      const n = s.arr.length;
      for (let i = 0; i < n - 1; i++) {
        let min = i;
        push([i], "Start pass", `Assume index ${i} holds the minimum, which is ${s.arr[i]}.`);
        for (let j = i + 1; j < n; j++) {
          s.comparisons += 1;
          push([min, j], "Compare", `Compare ${s.arr[j]} with the current minimum ${s.arr[min]}.`);
          if (s.arr[j] < s.arr[min]) {
            min = j;
            push([min], "New minimum", `${s.arr[min]} is smaller, so the minimum is now at index ${min}.`);
          }
        }
        if (min !== i) {
          swap(i, min);
          push([i, min], "Swap", `Swap the minimum into position ${i}.`);
        }
        s.done.push(i);
        push([], "Position fixed", `Index ${i} now holds ${s.arr[i]} and will not move again.`);
      }
      for (let i = 0; i < n; i++) if (!s.done.includes(i)) s.done.push(i);
      push([], "Sorted", "Every position has its final value.");
      break;
    }

    case "insertion": {
      const n = s.arr.length;
      for (let i = 1; i < n; i++) {
        const key = s.arr[i];
        push([i], "Pick key", `Take ${key} at index ${i} as the key to insert into the sorted part on its left.`);
        let j = i - 1;
        while (j >= 0) {
          s.comparisons += 1;
          push([j, j + 1], "Compare", `Compare key ${key} with ${s.arr[j]}.`);
          if (s.arr[j] <= key) break;
          s.arr[j + 1] = s.arr[j];
          s.swaps += 1;
          push([j, j + 1], "Shift right", `${s.arr[j + 1]} is larger than ${key}, so it shifts one place right.`);
          j -= 1;
        }
        s.arr[j + 1] = key;
        push([j + 1], "Insert key", `Place ${key} at index ${j + 1}. Indices 0 to ${i} are now sorted.`);
      }
      for (let i = 0; i < n; i++) s.done.push(i);
      push([], "Sorted", "Every value has been inserted in order.");
      break;
    }

    case "merge": {
      const mergeSort = (lo: number, hi: number) => {
        if (lo >= hi) return;
        const mid = Math.floor((lo + hi) / 2);
        push(range(lo, hi), "Divide", `Split indices ${lo} to ${hi} into halves at ${mid}.`);
        mergeSort(lo, mid);
        mergeSort(mid + 1, hi);

        const left = s.arr.slice(lo, mid + 1);
        const right = s.arr.slice(mid + 1, hi + 1);
        let i = 0;
        let j = 0;
        let k = lo;
        push(range(lo, hi), "Merge", `Merge the sorted halves ${JSON.stringify(left)} and ${JSON.stringify(right)}.`);
        while (i < left.length && j < right.length) {
          s.comparisons += 1;
          push([k], "Compare", `Compare ${left[i]} with ${right[j]}. Write the smaller one at index ${k}.`);
          if (left[i] <= right[j]) s.arr[k++] = left[i++];
          else s.arr[k++] = right[j++];
          push([k - 1], "Write", `Index ${k - 1} now holds ${s.arr[k - 1]}.`);
        }
        while (i < left.length) {
          s.arr[k++] = left[i++];
          push([k - 1], "Copy left", `Copy the remaining ${s.arr[k - 1]} to index ${k - 1}.`);
        }
        while (j < right.length) {
          s.arr[k++] = right[j++];
          push([k - 1], "Copy right", `Copy the remaining ${s.arr[k - 1]} to index ${k - 1}.`);
        }
      };
      mergeSort(0, s.arr.length - 1);
      s.done = s.arr.map((_, i) => i);
      push([], "Sorted", "All sorted halves have been merged into one sorted array.");
      break;
    }

    case "quick": {
      const quickSort = (lo: number, hi: number) => {
        if (lo > hi) return;
        if (lo === hi) {
          if (!s.done.includes(lo)) s.done.push(lo);
          return;
        }
        const pivot = s.arr[hi];
        push([hi], "Choose pivot", `Use the last value, ${pivot}, as the pivot.`);
        let i = lo - 1;
        for (let j = lo; j < hi; j++) {
          s.comparisons += 1;
          push([j, hi], "Compare", `Compare ${s.arr[j]} with the pivot ${pivot}.`);
          if (s.arr[j] <= pivot) {
            i += 1;
            if (i !== j) {
              swap(i, j);
              push([i, j], "Swap", `${s.arr[i]} is not greater than the pivot, so it moves to the left side at index ${i}.`);
            }
          }
        }
        swap(i + 1, hi);
        push([i + 1], "Place pivot", `The pivot ${pivot} is now at its final index ${i + 1}.`);
        s.done.push(i + 1);
        quickSort(lo, i);
        quickSort(i + 2, hi);
      };
      quickSort(0, s.arr.length - 1);
      for (let i = 0; i < s.arr.length; i++) if (!s.done.includes(i)) s.done.push(i);
      push([], "Sorted", "Every partition is sorted, so the whole array is sorted.");
      break;
    }
  }

  return steps;
}

const range = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, k) => lo + k);
