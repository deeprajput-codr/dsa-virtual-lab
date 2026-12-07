import { Html } from "@react-three/drei";
import { SampleGroup } from "../sim/viz3d";
import DragGroup from "./DragGroup";
import { sampleFor } from "../../lib/labSamples";
import { getExperimentBySlug } from "../../lib/experiments";

// A screen that floats in front of the chosen computer and shows its practical in 3D.
// Drag the drawing to move the elements around the screen.
export default function ExperimentScreen3D({ slug, position }: { slug: string; position: [number, number, number] }) {
  const title = getExperimentBySlug(slug)?.title ?? "Practical";
  return (
    <group position={[position[0], 2.7, position[2] + 0.9]}>
      <mesh position={[0, 0, -0.06]}>
        <boxGeometry args={[4.4, 3.0, 0.08]} />
        <meshStandardMaterial color="#1E201F" />
      </mesh>
      <mesh>
        <planeGeometry args={[4.2, 2.8]} />
        <meshStandardMaterial color="#FBFAF7" />
      </mesh>
      <Html position={[0, 1.22, 0.1]} center>
        <div className="whitespace-nowrap rounded bg-white px-2 py-0.5 text-xs font-semibold text-ink">{title}</div>
      </Html>
      <DragGroup position={[0, -0.25, 0.1]}>
        <group scale={0.42}>
          <SampleGroup sample={sampleFor(slug)} />
        </group>
      </DragGroup>
    </group>
  );
}
