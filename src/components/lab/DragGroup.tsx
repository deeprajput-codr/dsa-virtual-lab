import { useEffect, useRef, useState, type ReactNode } from "react";
import { useThree } from "@react-three/fiber";
import type { Vector3 } from "three";

// Lets the student drag what is inside it. The camera stops orbiting while the drag is active.
export default function DragGroup({ position, children }: { position: [number, number, number]; children: ReactNode }) {
  const controls = useThree((s) => s.controls) as unknown as { enabled: boolean } | null;
  const [offset, setOffset] = useState<[number, number]>([0, 0]);
  const drag = useRef<{ start: Vector3; base: [number, number] } | null>(null);

  useEffect(() => {
    const end = () => {
      if (!drag.current) return;
      drag.current = null;
      if (controls) controls.enabled = true;
    };
    window.addEventListener("pointerup", end);
    return () => window.removeEventListener("pointerup", end);
  }, [controls]);

  return (
    <group
      position={[position[0] + offset[0], position[1] + offset[1], position[2]]}
      onPointerDown={(e) => {
        e.stopPropagation();
        drag.current = { start: e.point.clone(), base: offset };
        if (controls) controls.enabled = false;
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        setOffset([d.base[0] + e.point.x - d.start.x, d.base[1] + e.point.y - d.start.y]);
      }}
    >
      {children}
    </group>
  );
}
