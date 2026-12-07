import { useState } from "react";
import StepPlayer from "./StepPlayer";
import { ErrorText, OpButton, toInt, type Run } from "./simulators";
import {
  adjacencyList,
  adjacencyMatrix,
  buildGraphSteps,
  EXAMPLE_EDGES,
  GRAPH_NODES,
  type Edge,
  type GraphState,
} from "../../lib/sim/graphOps";
import { useViewMode } from "../../lib/viewMode";
import { Graph3D } from "./viz3d";

// Nodes sit on a circle so the layout is stable.
function nodePosition(i: number) {
  const angle = -Math.PI / 2 + (2 * Math.PI * i) / GRAPH_NODES;
  return { x: 200 + 140 * Math.cos(angle), y: 170 + 130 * Math.sin(angle) };
}

function GraphView2D({ state }: { state: GraphState }) {
  return (
    <svg viewBox="0 0 400 340" className="mx-auto h-auto w-full max-w-md" role="img" aria-label="Graph">
      {state.edges.map(([a, b]) => {
        const p = nodePosition(a);
        const q = nodePosition(b);
        const inTree = state.visited.includes(a) && state.visited.includes(b);
        return (
          <line key={`${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={inTree ? "#16A34A" : "#D1D5DB"} strokeWidth={inTree ? 3 : 2} />
        );
      })}
      {Array.from({ length: GRAPH_NODES }, (_, i) => {
        const p = nodePosition(i);
        const isCurrent = state.current === i;
        const isVisited = state.visited.includes(i);
        return (
          <g key={i}>
            <circle
              cx={p.x}
              cy={p.y}
              r="22"
              fill={isCurrent ? "#16A34A" : isVisited ? "#DCFCE7" : "#FFFFFF"}
              stroke={isCurrent ? "#15803D" : isVisited ? "#16A34A" : "#9CA3AF"}
              strokeWidth="2"
            />
            <text x={p.x} y={p.y + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill={isCurrent ? "#FFFFFF" : "#1E201F"}>
              {i}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function AdjacencyTables({ edges }: { edges: Edge[] }) {
  const matrix = adjacencyMatrix(edges);
  const list = adjacencyList(edges);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <h3 className="mb-2 text-sm font-semibold text-ink">Adjacency matrix</h3>
        <div className="overflow-x-auto">
          <table className="text-center text-sm">
            <thead>
              <tr>
                <th className="px-2 py-1 text-muted"> </th>
                {matrix.map((_, j) => (
                  <th key={j} className="px-2 py-1 font-medium text-muted">{j}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.map((row, i) => (
                <tr key={i}>
                  <th className="px-2 py-1 font-medium text-muted">{i}</th>
                  {row.map((cell, j) => (
                    <td key={j} className={`px-3 py-1 ${cell ? "font-semibold text-primary" : "text-muted"}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div>
        <h3 className="mb-2 text-sm font-semibold text-ink">Adjacency list</h3>
        <ul className="space-y-1 text-sm">
          {list.map((ns, u) => (
            <li key={u}>
              <span className="font-semibold text-ink">{u}</span>
              <span className="text-muted"> → </span>
              <span className="text-ink">{ns.length ? ns.join(", ") : "none"}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function GraphSimulator() {
  const [edges, setEdges] = useState<Edge[]>(EXAMPLE_EDGES);
  const [fromText, setFromText] = useState("1");
  const [toText, setToText] = useState("4");
  const [start, setStart] = useState(0);
  const [algo, setAlgo] = useState<"bfs" | "dfs">("bfs");
  const [run, setRun] = useState<Run<GraphState> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addEdge = () => {
    const a = toInt(fromText);
    const b = toInt(toText);
    if (a === null || b === null) return setError("Enter node numbers for both ends of the edge.");
    if (a < 0 || b < 0 || a >= GRAPH_NODES || b >= GRAPH_NODES) return setError(`Nodes must be between 0 and ${GRAPH_NODES - 1}.`);
    if (a === b) return setError("A node cannot connect to itself in this graph.");
    const exists = edges.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
    if (exists) return setError(`An edge between ${a} and ${b} already exists.`);
    setError(null);
    setRun(null);
    setEdges([...edges, [a, b]]);
  };

  const runTraversal = () => {
    setError(null);
    const steps = buildGraphSteps(edges, start, algo);
    setRun({ id: (run?.id ?? 0) + 1, steps });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block font-medium text-ink">Edge from</span>
          <input className="input w-20" value={fromText} onChange={(e) => setFromText(e.target.value)} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium text-ink">to</span>
          <input className="input w-20" value={toText} onChange={(e) => setToText(e.target.value)} />
        </label>
        <OpButton onClick={addEdge}>Add edge</OpButton>
        <OpButton
          onClick={() => {
            setEdges(EXAMPLE_EDGES);
            setRun(null);
            setError(null);
          }}
        >
          Load example
        </OpButton>
        <OpButton
          onClick={() => {
            setEdges([]);
            setRun(null);
            setError(null);
          }}
        >
          Clear edges
        </OpButton>
      </div>
      <ErrorText text={error} />

      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block font-medium text-ink">Algorithm</span>
          <select className="input w-auto" value={algo} onChange={(e) => setAlgo(e.target.value as "bfs" | "dfs")}>
            <option value="bfs">BFS (queue)</option>
            <option value="dfs">DFS (recursion)</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium text-ink">Start node</span>
          <select className="input w-auto" value={start} onChange={(e) => setStart(Number(e.target.value))}>
            {Array.from({ length: GRAPH_NODES }, (_, i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
        </label>
        <button className="btn-primary" onClick={runTraversal}>Run {algo.toUpperCase()}</button>
      </div>

      {run ? (
        <StepPlayer
          key={run.id}
          steps={run.steps}
          render={(s) => (
            <div className="space-y-3">
              <GraphView state={s} />
              <p className="text-center text-sm text-ink">
                <span className="text-muted">{algo === "bfs" ? "Queue" : "Recursion path"}:</span>{" "}
                {s.frontier.length ? s.frontier.join(" → ") : "empty"}
              </p>
              <p className="text-center text-sm text-ink">
                <span className="text-muted">Visit order:</span> {s.order.length ? s.order.join(" → ") : "none yet"}
              </p>
            </div>
          )}
        />
      ) : (
        <div className="rounded-2xl border border-border bg-background p-4">
          <GraphView state={{ edges, visited: [], current: null, frontier: [], order: [] }} />
          <p className="mt-2 text-center text-sm text-muted">Press Run to start the traversal.</p>
        </div>
      )}

      <AdjacencyTables edges={edges} />
    </div>
  );
}


function GraphView(props: { state: GraphState }) {
  const mode = useViewMode();
  if (mode === "3d") {
    return <Graph3D nodeCount={GRAPH_NODES} edges={props.state.edges} visited={props.state.visited} current={props.state.current} />;
  }
  return <GraphView2D state={props.state} />;
}
