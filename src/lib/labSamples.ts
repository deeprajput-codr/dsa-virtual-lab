// A small, fixed example for each experiment, drawn in 3D inside the laboratory.

export interface TreeData {
  value: number;
  left: TreeData | null;
  right: TreeData | null;
}

export type Sample =
  | {
      kind: "cells";
      cells: (number | null)[];
      highlight: number | null;
      layout?: "row" | "bars" | "circle";
      active?: number[];
      done?: number[];
      pointers?: { label: string; index: number | null }[];
    }
  | { kind: "stack"; cells: (number | null)[]; top: number; highlight: number | null }
  | { kind: "tree"; root: TreeData | null; highlight: number | null }
  | { kind: "graph"; nodeCount: number; edges: [number, number][]; visited: number[]; current: number | null };

const bst: TreeData = {
  value: 50,
  left: {
    value: 30,
    left: { value: 20, left: null, right: null },
    right: { value: 40, left: null, right: null },
  },
  right: {
    value: 70,
    left: { value: 60, left: null, right: null },
    right: { value: 80, left: null, right: null },
  },
};

export function sampleFor(slug: string): Sample {
  switch (slug) {
    case "stack":
      return { kind: "stack", cells: [10, 20, 30, null, null], top: 2, highlight: 2 };
    case "queue":
      return { kind: "cells", cells: [5, 10, 15, null, null], highlight: 0, pointers: [{ label: "F", index: 0 }, { label: "R", index: 2 }] };
    case "circular-queue":
      return { kind: "cells", cells: [5, 10, 15, null, null], highlight: 2, layout: "circle" };
    case "singly-linked-list":
    case "doubly-linked-list":
      return { kind: "cells", cells: [10, 20, 30], highlight: 1 };
    case "binary-search-tree":
    case "tree-traversal":
      return { kind: "tree", root: bst, highlight: 40 };
    case "bubble-sort":
    case "selection-sort":
    case "insertion-sort":
    case "merge-sort":
    case "quick-sort":
      return { kind: "cells", cells: [64, 34, 25, 12, 22], highlight: 2, layout: "bars", active: [2], done: [3, 4] };
    case "linear-search":
    case "binary-search":
      return { kind: "cells", cells: [5, 12, 18, 23, 31], highlight: 3 };
    case "bfs-and-dfs":
      return { kind: "graph", nodeCount: 5, edges: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]], visited: [0, 1, 2], current: 1 };
    case "hashing":
      return { kind: "cells", cells: [null, 10, 17, 24, 3, 31, null], highlight: 3 };
    default:
      return { kind: "cells", cells: [10, 20, 30, 40, null], highlight: 0, pointers: [{ label: "0", index: 0 }] };
  }
}
