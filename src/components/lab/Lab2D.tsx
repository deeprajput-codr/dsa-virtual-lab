import type { KeyboardEvent } from "react";
import { WORKSTATIONS } from "../../lib/labLayout";

interface Props {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

// Maps the 3D floor (x from -15 to 15, z from -12 to 12) onto a 800 x 480 SVG viewBox.
const VIEW_W = 800;
const VIEW_H = 480;
function toSvg(x: number, z: number) {
  return {
    cx: ((x + 15) / 30) * VIEW_W,
    cy: ((z + 12) / 24) * VIEW_H,
  };
}

const DESK_W = 96;
const DESK_H = 52;

export default function Lab2D({ selectedId, onSelect }: Props) {
  const handleKey = (e: KeyboardEvent<SVGGElement>, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(id);
    }
  };

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className="h-auto w-full rounded-2xl border border-border bg-gray-50"
      role="group"
      aria-label="Laboratory floor plan. Select a workstation."
      onClick={() => onSelect(null)}
    >
      {/* Walls */}
      <rect x="2" y="2" width={VIEW_W - 4} height={VIEW_H - 4} fill="none" stroke="#D1D5DB" strokeWidth="3" rx="8" />
      <text x="16" y="28" fontSize="12" fill="#525252">Back wall</text>

      {WORKSTATIONS.map((ws) => {
        const { cx, cy } = toSvg(ws.position[0], ws.position[2]);
        const selected = ws.id === selectedId;
        return (
          <g
            key={ws.id}
            role="button"
            tabIndex={0}
            aria-label={`${ws.label}, ${ws.category}`}
            aria-pressed={selected}
            className="cursor-pointer focus:outline-none"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(ws.id);
            }}
            onKeyDown={(e) => handleKey(e, ws.id)}
          >
            {selected && (
              <rect
                x={cx - DESK_W / 2 - 6}
                y={cy - DESK_H / 2 - 6}
                width={DESK_W + 12}
                height={DESK_H + 12}
                rx="12"
                fill="none"
                stroke="#16A34A"
                strokeWidth="3"
              />
            )}
            <rect
              x={cx - DESK_W / 2}
              y={cy - DESK_H / 2}
              width={DESK_W}
              height={DESK_H}
              rx="8"
              fill={selected ? "#DCFCE7" : "#FFFFFF"}
              stroke={selected ? "#16A34A" : "#D6D3D1"}
              strokeWidth="2"
            />
            <text x={cx} y={cy - 4} textAnchor="middle" fontSize="12" fontWeight="600" fill="#1E201F">
              {ws.label.replace("Workstation ", "WS ")}
            </text>
            <text x={cx} y={cy + 12} textAnchor="middle" fontSize="10" fill="#525252">
              {ws.category.replace(/-/g, " ")}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
