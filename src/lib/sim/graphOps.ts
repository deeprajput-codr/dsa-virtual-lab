import type { Step } from "./types";

export const GRAPH_NODES = 6;

export type Edge = [number, number];

export interface GraphState {
  edges: Edge[];
  visited: number[];
  // Node being processed right now.
  current: number | null;
  // BFS: the queue contents. DFS: the recursion path, from the start node to the current node.
  frontier: number[];
  // Order in which nodes were visited.
  order: number[];
}

export const EXAMPLE_EDGES: Edge[] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
  [3, 4],
];

// Returns the neighbours of u in ascending order, so results are predictable.
export function neighbors(edges: Edge[], u: number): number[] {
  const set = new Set<number>();
  for (const [a, b] of edges) {
    if (a === u) set.add(b);
    if (b === u) set.add(a);
  }
  return [...set].sort((x, y) => x - y);
}

export function adjacencyMatrix(edges: Edge[]): number[][] {
  const m = Array.from({ length: GRAPH_NODES }, () => Array(GRAPH_NODES).fill(0));
  for (const [a, b] of edges) {
    m[a][b] = 1;
    m[b][a] = 1;
  }
  return m;
}

export function adjacencyList(edges: Edge[]): number[][] {
  return Array.from({ length: GRAPH_NODES }, (_, u) => neighbors(edges, u));
}

export function buildGraphSteps(edges: Edge[], start: number, algo: "bfs" | "dfs"): Step<GraphState>[] {
  const steps: Step<GraphState>[] = [];
  const visited: number[] = [];
  const order: number[] = [];
  let frontier: number[] = [];
  let current: number | null = null;

  const push = (title: string, explanation: string) =>
    steps.push({
      state: { edges, visited: [...visited], current, frontier: [...frontier], order: [...order] },
      highlight: current,
      title,
      explanation,
    });

  push(
    "Start",
    `${algo === "bfs" ? "Breadth-first" : "Depth-first"} search starts at node ${start}. Neighbours are visited in ascending order.`,
  );

  if (algo === "bfs") {
    visited.push(start);
    frontier = [start];
    push("Enqueue start", `Mark ${start} as visited and add it to the queue.`);

    while (frontier.length > 0) {
      current = frontier.shift()!;
      order.push(current);
      push("Dequeue", `Remove ${current} from the front of the queue and process it.`);

      for (const v of neighbors(edges, current)) {
        if (visited.includes(v)) {
          push("Already visited", `${v} was already visited, so skip it.`);
          continue;
        }
        visited.push(v);
        frontier.push(v);
        push("Enqueue neighbour", `${v} is a new neighbour of ${current}. Mark it visited and add it to the queue.`);
      }
      current = null;
      push("Node done", `All neighbours of ${order[order.length - 1]} have been queued.`);
    }
  } else {
    const dfs = (u: number) => {
      visited.push(u);
      order.push(u);
      frontier.push(u);
      current = u;
      push("Visit", `Visit ${u} and mark it visited. The recursion path is now ${frontier.join(" → ")}.`);

      for (const v of neighbors(edges, u)) {
        if (visited.includes(v)) {
          push("Already visited", `${v} was already visited, so skip it.`);
          continue;
        }
        push("Go deeper", `${v} is unvisited. Recurse into it from ${u}.`);
        dfs(v);
        current = u;
        push("Backtrack", `Finished the branch below ${v}. Back at ${u}.`);
      }

      frontier.pop();
      current = frontier.length ? frontier[frontier.length - 1] : null;
    };
    dfs(start);
  }

  const reachable = order.length;
  const finalText =
    reachable === GRAPH_NODES
      ? `Traversal complete. Order: ${order.join(", ")}.`
      : `Traversal complete. Reached ${reachable} of ${GRAPH_NODES} nodes, because the rest are not connected to ${start}. Order: ${order.join(", ")}.`;
  current = null;
  frontier = [];
  push("Complete", finalText);

  return steps;
}
