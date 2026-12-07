import type { CategorySlug } from "./experiments";

export interface Workstation {
  id: string;
  label: string;
  category: CategorySlug;
  // Position on the floor (x, z). The desk top sits at a fixed height in the scene.
  position: [number, number, number];
  // Direction the chair faces, in radians (0 = facing the front wall).
  rotation: number;
}

// Two rows of four desks. Row 1 faces row 2 across an aisle.
export const WORKSTATIONS: Workstation[] = [
  { id: "ws-01", label: "Workstation 01", category: "arrays", position: [-6, 0, -3], rotation: 0 },
  { id: "ws-02", label: "Workstation 02", category: "stack", position: [-2, 0, -3], rotation: 0 },
  { id: "ws-03", label: "Workstation 03", category: "queue", position: [2, 0, -3], rotation: 0 },
  { id: "ws-04", label: "Workstation 04", category: "linked-lists", position: [6, 0, -3], rotation: 0 },
  { id: "ws-05", label: "Workstation 05", category: "trees", position: [-6, 0, 3], rotation: Math.PI },
  { id: "ws-06", label: "Workstation 06", category: "sorting", position: [-2, 0, 3], rotation: Math.PI },
  { id: "ws-07", label: "Workstation 07", category: "searching-and-graphs", position: [2, 0, 3], rotation: Math.PI },
  { id: "ws-08", label: "Workstation 08", category: "hashing", position: [6, 0, 3], rotation: Math.PI },
];

export function getWorkstation(id: string): Workstation | undefined {
  return WORKSTATIONS.find((w) => w.id === id);
}
