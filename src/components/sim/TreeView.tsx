import { balanceFactor, countNodes, height, type TNode } from "../../lib/sim/treeOps";
import { useViewMode } from "../../lib/viewMode";
import { Tree3D } from "./viz3d";

const WIDTH = 640;
const LEVEL = 80;
const TOP = 40;
const RADIUS = 20;

function TreeView2D({ root, highlight }: { root: TNode | null; highlight: number | null }) {
  if (!root) return <p className="py-8 text-center text-sm text-muted">The tree is empty.</p>;

  const total = countNodes(root);
  const depth = height(root);
  const svgHeight = TOP + depth * LEVEL + 20;

  // Position each node: x follows inorder order, y follows depth.
  const pos = new Map<TNode, { x: number; y: number }>();
  let order = 0;
  const place = (n: TNode | null, d: number) => {
    if (!n) return;
    place(n.left, d + 1);
    order += 1;
    pos.set(n, { x: (order / (total + 1)) * WIDTH, y: TOP + d * LEVEL });
    place(n.right, d + 1);
  };
  place(root, 0);

  const nodes: TNode[] = [];
  const collect = (n: TNode | null) => {
    if (!n) return;
    nodes.push(n);
    collect(n.left);
    collect(n.right);
  };
  collect(root);

  return (
    <svg viewBox={`0 0 ${WIDTH} ${svgHeight}`} className="mx-auto h-auto w-full max-w-2xl" role="img" aria-label="Binary tree">
      {nodes.flatMap((n) => {
        const p = pos.get(n)!;
        return [n.left, n.right].flatMap((child, idx) => {
          if (!child) return [];
          const c = pos.get(child)!;
          return [
            <line
              key={`${n.value}-${idx}-${child.value}`}
              x1={p.x}
              y1={p.y}
              x2={c.x}
              y2={c.y}
              stroke="#D1D5DB"
              strokeWidth="2"
            />,
          ];
        });
      })}

      {nodes.map((n) => {
        const p = pos.get(n)!;
        const active = highlight === n.value;
        const bf = balanceFactor(n);
        const unbalanced = bf > 1 || bf < -1;
        return (
          <g key={n.value}>
            <circle
              cx={p.x}
              cy={p.y}
              r={RADIUS}
              fill={active ? "#DCFCE7" : "#FFFFFF"}
              stroke={active ? "#16A34A" : unbalanced ? "#DC2626" : "#9CA3AF"}
              strokeWidth={active ? 3 : 2}
            />
            <text x={p.x} y={p.y + 5} textAnchor="middle" fontSize="14" fontWeight="600" fill="#1E201F">
              {n.value}
            </text>
            <text
              x={p.x}
              y={p.y + RADIUS + 14}
              textAnchor="middle"
              fontSize="11"
              fill={unbalanced ? "#DC2626" : "#525252"}
            >
              bf {bf}
            </text>
          </g>
        );
      })}
    </svg>
  );
}


export function TreeView(props: Parameters<typeof TreeView2D>[0]) {
  const mode = useViewMode();
  if (mode === "3d") return <Tree3D root={props.root} highlight={props.highlight} />;
  return <TreeView2D {...props} />;
}
