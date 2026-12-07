import { Canvas, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { WORKSTATIONS, type Workstation } from "../../lib/labLayout";
import ExperimentScreen3D from "./ExperimentScreen3D";

interface Props {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  // The experiment shown on the screen in front of the selected computer.
  activeSlug: string | null;
}

const SEAT_HEIGHT = 0.45;

function WorkstationMesh({
  ws,
  selected,
  onSelect,
}: {
  ws: Workstation;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(ws.id);
  };

  return (
    <group
      position={ws.position}
      rotation={[0, ws.rotation, 0]}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "default";
      }}
    >
      {/* Selection ring on the floor */}
      {selected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.2]}>
          <ringGeometry args={[1.5, 1.7, 48]} />
          <meshBasicMaterial color="#16A34A" />
        </mesh>
      )}

      {/* Desk top */}
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 0.08, 1.1]} />
        <meshStandardMaterial color={selected ? "#DCFCE7" : "#D6D3D1"} />
      </mesh>

      {/* Desk legs */}
      {[
        [-1.1, 0.37, -0.45],
        [1.1, 0.37, -0.45],
        [-1.1, 0.37, 0.45],
        [1.1, 0.37, 0.45],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <boxGeometry args={[0.06, 0.74, 0.06]} />
          <meshStandardMaterial color="#9CA3AF" />
        </mesh>
      ))}

      {/* Monitor stand and monitor */}
      <mesh position={[0, 1.0, -0.3]}>
        <boxGeometry args={[0.08, 0.45, 0.08]} />
        <meshStandardMaterial color="#374151" />
      </mesh>
      <mesh position={[0, 1.4, -0.3]} castShadow>
        <boxGeometry args={[1.2, 0.72, 0.05]} />
        <meshStandardMaterial color="#1E201F" />
      </mesh>
      {/* Screen glows green when the workstation is selected */}
      <mesh position={[0, 1.4, -0.27]}>
        <planeGeometry args={[1.1, 0.62]} />
        <meshStandardMaterial
          color={selected ? "#16A34A" : "#1F2937"}
          emissive={selected ? "#16A34A" : "#000000"}
          emissiveIntensity={selected ? 0.5 : 0}
        />
      </mesh>

      {/* Keyboard, mouse and CPU tower */}
      <mesh position={[0, 0.81, 0.2]}>
        <boxGeometry args={[0.8, 0.02, 0.26]} />
        <meshStandardMaterial color="#374151" />
      </mesh>
      <mesh position={[0.65, 0.81, 0.2]}>
        <boxGeometry args={[0.1, 0.03, 0.16]} />
        <meshStandardMaterial color="#374151" />
      </mesh>
      <mesh position={[-0.9, 0.45, -0.25]} castShadow>
        <boxGeometry args={[0.35, 0.7, 0.6]} />
        <meshStandardMaterial color="#D1D5DB" />
      </mesh>

      {/* Chair: seat, backrest, base */}
      <mesh position={[0, SEAT_HEIGHT, 1.05]} castShadow>
        <boxGeometry args={[0.6, 0.08, 0.6]} />
        <meshStandardMaterial color="#1E201F" />
      </mesh>
      <mesh position={[0, 0.85, 1.33]} castShadow>
        <boxGeometry args={[0.6, 0.7, 0.08]} />
        <meshStandardMaterial color="#1E201F" />
      </mesh>
      <mesh position={[0, 0.2, 1.05]}>
        <cylinderGeometry args={[0.05, 0.05, 0.4, 12]} />
        <meshStandardMaterial color="#525252" />
      </mesh>
    </group>
  );
}

export default function Lab3D({ selectedId, onSelect, activeSlug }: Props) {
  const selectedWs = WORKSTATIONS.find((w) => w.id === selectedId) ?? null;
  return (
    <Canvas
      shadows
      camera={{ position: [0, 9, 14], fov: 50 }}
      dpr={[1, 1.5]}
      onPointerMissed={() => onSelect(null)}
    >
      <color attach="background" args={["#F9FAFB"]} />
      <ambientLight intensity={0.7} />
      <directionalLight
        position={[6, 12, 6]}
        intensity={0.9}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 24]} />
        <meshStandardMaterial color="#F3F4F6" />
      </mesh>

      {/* Back wall and side wall */}
      <mesh position={[0, 2.5, -12]} receiveShadow>
        <planeGeometry args={[30, 5]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>
      <mesh position={[-15, 2.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[24, 5]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>

      {WORKSTATIONS.map((ws) => (
        <WorkstationMesh
          key={ws.id}
          ws={ws}
          selected={ws.id === selectedId}
          onSelect={onSelect}
        />
      ))}

      {selectedWs && activeSlug && <ExperimentScreen3D slug={activeSlug} position={selectedWs.position} />}

      <OrbitControls
        makeDefault
        enablePan
        minDistance={5}
        maxDistance={28}
        maxPolarAngle={Math.PI / 2.05}
        target={[0, 1, 0]}
      />
    </Canvas>
  );
}
