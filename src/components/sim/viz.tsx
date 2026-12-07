import { useViewMode } from "../../lib/viewMode";
import { Cells3D, Stack3D } from "./viz3d";

interface Pointer {
  label: string;
  index: number | null;
}

// Horizontal row of cells, used for arrays and linear queues.
function CellRow2D({
  cells,
  highlight,
  pointers = [],
}: {
  cells: (number | null)[];
  highlight: number | null;
  pointers?: Pointer[];
}) {
  return (
    <div className="overflow-x-auto">
      <div className="mx-auto flex w-max gap-2 pb-2">
        {cells.map((value, i) => {
          const active = highlight === i;
          const ptrs = pointers.filter((p) => p.index === i).map((p) => p.label);
          return (
            <div key={i} className="flex w-14 flex-col items-center">
              <div className="flex h-6 items-end text-[11px] font-medium text-primary">{ptrs.join(" / ")}</div>
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-lg border-2 text-sm font-semibold transition-colors ${
                  active
                    ? "border-primary bg-green-50 text-primary"
                    : value === null
                      ? "border-dashed border-border text-muted"
                      : "border-border bg-background text-ink"
                }`}
              >
                {value === null ? "" : value}
              </div>
              <div className="mt-1 text-[11px] text-muted">[{i}]</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Vertical stack with the top element at the top of the drawing.
function StackView2D({
  cells,
  top,
  highlight,
}: {
  cells: (number | null)[];
  top: number;
  highlight: number | null;
}) {
  const order = [...cells.keys()].reverse();
  return (
    <div className="mx-auto flex w-max flex-col items-center gap-1.5">
      {order.map((i) => {
        const value = cells[i];
        const active = highlight === i;
        return (
          <div key={i} className="flex items-center gap-3">
            <div
              className={`flex h-10 w-28 items-center justify-center rounded-lg border-2 text-sm font-semibold transition-colors ${
                active
                  ? "border-primary bg-green-50 text-primary"
                  : value === null
                    ? "border-dashed border-border text-muted"
                    : "border-border bg-background text-ink"
              }`}
            >
              {value === null ? "" : value}
            </div>
            <span className="w-24 text-xs text-muted">
              [{i}] {i === top ? <span className="font-semibold text-primary">← top</span> : ""}
            </span>
          </div>
        );
      })}
      {top === -1 && <p className="pt-2 text-sm text-muted">Empty stack</p>}
    </div>
  );
}

// Ring of slots for a circular queue, with front and rear labels.
function CircularView2D({
  cells,
  front,
  rear,
  count,
  highlight,
}: {
  cells: (number | null)[];
  front: number;
  rear: number;
  count: number;
  highlight: number | null;
}) {
  const n = cells.length;
  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 110;
  const slot = 36;

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto h-auto w-full max-w-sm" role="img" aria-label="Circular queue">
      <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#D6D3D1" strokeWidth="2" strokeDasharray="4 6" />
      {cells.map((value, i) => {
        const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
        const x = cx + radius * Math.cos(angle);
        const y = cy + radius * Math.sin(angle);
        const active = highlight === i;
        const labelR = radius + 48;
        const lx = cx + labelR * Math.cos(angle);
        const ly = cy + labelR * Math.sin(angle);
        const labels: string[] = [];
        if (count > 0 && i === front) labels.push("F");
        if (count > 0 && i === rear) labels.push("R");
        return (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r={slot / 2}
              fill={active ? "#DCFCE7" : value === null ? "#FFFFFF" : "#FFFFFF"}
              stroke={active ? "#16A34A" : value === null ? "#D1D5DB" : "#9CA3AF"}
              strokeWidth={active ? 3 : 2}
              strokeDasharray={value === null ? "4 3" : undefined}
            />
            <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="600" fill="#1E201F">
              {value === null ? "" : value}
            </text>
            <text x={x} y={y + slot / 2 + 12} textAnchor="middle" fontSize="10" fill="#9CA3AF">
              [{i}]
            </text>
            {labels.length > 0 && (
              <text x={lx} y={ly + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#16A34A">
                {labels.join("/")}
              </text>
            )}
          </g>
        );
      })}
      <text x={cx} y={cy - 4} textAnchor="middle" fontSize="13" fill="#525252">
        {count} / {n} used
      </text>
    </svg>
  );
}


// The same props draw the 2D or the 3D version, depending on the view the student picked.
export function CellRow(props: Parameters<typeof CellRow2D>[0]) {
  const mode = useViewMode();
  if (mode === "3d") return <Cells3D cells={props.cells} highlight={props.highlight} pointers={props.pointers} />;
  return <CellRow2D {...props} />;
}

export function StackView(props: Parameters<typeof StackView2D>[0]) {
  const mode = useViewMode();
  if (mode === "3d") return <Stack3D cells={props.cells} top={props.top} highlight={props.highlight} />;
  return <StackView2D {...props} />;
}

export function CircularView(props: Parameters<typeof CircularView2D>[0]) {
  const mode = useViewMode();
  if (mode === "3d") {
    const pointers = props.count > 0 ? [{ label: "F", index: props.front }, { label: "R", index: props.rear }] : [];
    return <Cells3D cells={props.cells} highlight={props.highlight} layout="circle" pointers={pointers} />;
  }
  return <CircularView2D {...props} />;
}
