import { useRef, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, Line, OrbitControls } from "@react-three/drei";
import type { Mesh } from "three";
import type { Sample, TreeData } from "../../lib/labSamples";

// Green for active and done parts, light stone for the rest. Boxes slide and stretch on each step.
const EMPTY = "#F5F5F4";
const FILLED = "#D6D3D1";
const ACTIVE = "#16A34A";
const DONE = "#15803D";
const VISITED = "#86EFAC";
const EDGE = "#1E201F";

export function Scene3D({ height = 330, children }: { height?: number; children: ReactNode }) {
  return (
    <div className="w-full overflow-hidden rounded-xl border border-border bg-background" style={{ height }}>
      <Canvas camera={{ position: [0, 2.5, 9], fov: 45 }} dpr={[1, 1.5]}>
        <color attach="background" args={["#F8F7F4"]} />
        <ambientLight intensity={0.9} />
        <directionalLight position={[4, 8, 6]} intensity={0.8} />
        {children}
        <OrbitControls makeDefault enablePan={false} minDistance={4} maxDistance={16} />
      </Canvas>
    </div>
  );
}

function Label({ at, text, strong = false }: { at: [number, number, number]; text: string; strong?: boolean }) {
  if (!text) return null;
  return (
    <Html position={at} center>
      <div
        className={`whitespace-nowrap rounded px-1 text-xs ${strong ? "font-bold text-ink" : "font-medium text-muted"}`}
        style={{ background: "rgba(248,247,244,0.9)" }}
      >
        {text}
      </div>
    </Html>
  );
}

// A box that glides to its x and y, and stretches to height h.
function Block({ x, y, h, color, top, bottom }: { x: number; y: number; h: number; color: string; top: string; bottom: string }) {
  const ref = useRef<Mesh>(null);
  const target = useRef({ x, y, h });
  target.current = { x, y, h };

  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    const t = target.current;
    m.position.x += (t.x - m.position.x) * 0.12;
    m.scale.y += (t.h - m.scale.y) * 0.12;
    m.position.y += (t.y + t.h / 2 - m.position.y) * 0.12;
  });

  return (
    <group>
      <mesh ref={ref}>
        <boxGeometry args={[0.9, 1, 0.9]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <Label at={[x, y + h + 0.35, 0]} text={top} strong />
      <Label at={[x, y - 0.35, 0]} text={bottom} />
    </group>
  );
}

// ---------- groups (no canvas of their own, so the lab can use them) ----------

export interface CellsProps {
  cells: (number | null)[];
  highlight: number | null;
  layout?: "row" | "bars" | "circle";
  active?: number[];
  done?: number[];
  pointers?: { label: string; index: number | null }[];
}

export function CellsGroup({ cells, highlight, layout = "row", active = [], done = [], pointers = [] }: CellsProps) {
  const n = cells.length;
  const maxVal = Math.max(1, ...cells.map((v) => Math.abs(v ?? 0)));

  if (layout === "circle") {
    return (
      <group>
        {cells.map((v, i) => {
          const a = -Math.PI / 2 + (2 * Math.PI * i) / Math.max(1, n);
          const x = Math.cos(a) * 3;
          const y = Math.sin(a) * 3;
          const ptr = pointers.filter((p) => p.index === i).map((p) => p.label).join(" / ");
          return (
            <group key={i}>
              <mesh position={[x, y, 0]}>
                <sphereGeometry args={[0.42, 24, 24]} />
                <meshStandardMaterial color={i === highlight ? ACTIVE : v === null ? EMPTY : FILLED} />
              </mesh>
              <Label at={[x, y, 0.6]} text={v === null ? "" : String(v)} strong />
              <Label at={[x, y - 0.7, 0]} text={`${ptr ? ptr + " " : ""}[${i}]`} />
            </group>
          );
        })}
      </group>
    );
  }

  return (
    <group>
      {cells.map((v, i) => {
        const x = (i - (n - 1) / 2) * 1.25;
        const h = layout === "bars" ? 0.3 + (Math.abs(v ?? 0) / maxVal) * 3 : v === null ? 0.3 : 1.5;
        const color = i === highlight || active.includes(i) ? ACTIVE : done.includes(i) ? DONE : v === null ? EMPTY : FILLED;
        const ptr = pointers.filter((p) => p.index === i).map((p) => p.label).join(" / ");
        return (
          <Block
            key={i}
            x={x}
            y={0}
            h={h}
            color={color}
            top={v === null ? "" : String(v)}
            bottom={`${ptr ? ptr + " " : ""}[${i}]`}
          />
        );
      })}
    </group>
  );
}

export function StackGroup({ cells, top, highlight }: { cells: (number | null)[]; top: number; highlight: number | null }) {
  return (
    <group>
      {cells.map((v, i) => (
        <Block
          key={i}
          x={0}
          y={i * 1.05}
          h={v === null ? 0.3 : 0.9}
          color={i === highlight ? ACTIVE : v === null ? EMPTY : FILLED}
          top={v === null ? "" : `${v}${i === top ? "  ← top" : ""}`}
          bottom={`[${i}]`}
        />
      ))}
    </group>
  );
}

function countTree(n: TreeData | null): number {
  return n ? 1 + countTree(n.left) + countTree(n.right) : 0;
}

export function TreeGroup({ root, highlight }: { root: TreeData | null; highlight: number | null }) {
  if (!root) return <group />;
  const total = countTree(root);
  const pos = new Map<TreeData, { x: number; y: number }>();
  const nodes: TreeData[] = [];
  let order = 0;
  const place = (n: TreeData | null, depth: number) => {
    if (!n) return;
    place(n.left, depth + 1);
    order += 1;
    pos.set(n, { x: (order - (total + 1) / 2) * 1.2, y: -depth * 1.5 });
    nodes.push(n);
    place(n.right, depth + 1);
  };
  place(root, 0);

  return (
    <group>
      {nodes.flatMap((n) => {
        const p = pos.get(n)!;
        return [n.left, n.right]
          .filter((c): c is TreeData => c !== null)
          .map((c) => {
            const q = pos.get(c)!;
            return <Line key={`${n.value}-${c.value}`} points={[[p.x, p.y, 0], [q.x, q.y, 0]]} color={EDGE} lineWidth={2} />;
          });
      })}
      {nodes.map((n) => {
        const p = pos.get(n)!;
        return (
          <group key={`${n.value}-${p.x}`}>
            <mesh position={[p.x, p.y, 0]}>
              <sphereGeometry args={[0.45, 28, 28]} />
              <meshStandardMaterial color={highlight === n.value ? ACTIVE : FILLED} />
            </mesh>
            <Label at={[p.x, p.y, 0.7]} text={String(n.value)} strong />
          </group>
        );
      })}
    </group>
  );
}

export function GraphGroup({
  nodeCount,
  edges,
  visited,
  current,
}: {
  nodeCount: number;
  edges: [number, number][];
  visited: number[];
  current: number | null;
}) {
  const at = (i: number) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / nodeCount;
    return { x: Math.cos(a) * 3, y: Math.sin(a) * 3 };
  };
  return (
    <group>
      {edges.map(([a, b]) => {
        const p = at(a);
        const q = at(b);
        const both = visited.includes(a) && visited.includes(b);
        return <Line key={`${a}-${b}`} points={[[p.x, p.y, 0], [q.x, q.y, 0]]} color={both ? DONE : EDGE} lineWidth={both ? 3 : 1.5} />;
      })}
      {Array.from({ length: nodeCount }, (_, i) => {
        const p = at(i);
        const color = current === i ? DONE : visited.includes(i) ? VISITED : FILLED;
        return (
          <group key={i}>
            <mesh position={[p.x, p.y, 0]}>
              <sphereGeometry args={[0.42, 24, 24]} />
              <meshStandardMaterial color={color} />
            </mesh>
            <Label at={[p.x, p.y, 0.65]} text={String(i)} strong />
          </group>
        );
      })}
    </group>
  );
}

// Draws any sample: used by the laboratory's experiment screen.
export function SampleGroup({ sample }: { sample: Sample }) {
  switch (sample.kind) {
    case "cells":
      return (
        <CellsGroup
          cells={sample.cells}
          highlight={sample.highlight}
          layout={sample.layout}
          active={sample.active}
          done={sample.done}
          pointers={sample.pointers}
        />
      );
    case "stack":
      return <StackGroup cells={sample.cells} top={sample.top} highlight={sample.highlight} />;
    case "tree":
      return <TreeGroup root={sample.root} highlight={sample.highlight} />;
    case "graph":
      return <GraphGroup nodeCount={sample.nodeCount} edges={sample.edges} visited={sample.visited} current={sample.current} />;
  }
}

// ---------- wrappers for the 2D simulators (each one adds its own canvas) ----------

export function Cells3D(props: CellsProps) {
  return (
    <Scene3D>
      <CellsGroup {...props} />
    </Scene3D>
  );
}

export function Stack3D(props: { cells: (number | null)[]; top: number; highlight: number | null }) {
  return (
    <Scene3D height={360}>
      <StackGroup {...props} />
    </Scene3D>
  );
}

export function Tree3D(props: { root: TreeData | null; highlight: number | null }) {
  return (
    <Scene3D height={360}>
      <TreeGroup {...props} />
    </Scene3D>
  );
}

export function Graph3D(props: { nodeCount: number; edges: [number, number][]; visited: number[]; current: number | null }) {
  return (
    <Scene3D height={360}>
      <GraphGroup {...props} />
    </Scene3D>
  );
}
