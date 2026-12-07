import { lazy, Suspense, useState } from "react";
import { PageHeader } from "../components/ui";
import Lab2D from "../components/lab/Lab2D";
import WebGLBoundary from "../components/lab/WebGLBoundary";
import WorkstationPanel from "../components/lab/WorkstationPanel";
import { getWorkstation } from "../lib/labLayout";
import { supportsWebGL } from "../lib/webgl";
import { experimentsInCategory } from "../lib/experiments";

// The 3D scene loads only when this page needs it.
const Lab3D = lazy(() => import("../components/lab/Lab3D"));

type Mode = "3d" | "2d";

export default function Lab() {
  const webgl = supportsWebGL();
  const [mode, setMode] = useState<Mode>(webgl ? "3d" : "2d");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  const selected = selectedId ? getWorkstation(selectedId) ?? null : null;
  const effectiveMode: Mode = webgl ? mode : "2d";

  // Choosing a computer shows the first practical of its topic.
  const choose = (id: string | null) => {
    setSelectedId(id);
    const ws = id ? getWorkstation(id) : undefined;
    setActiveSlug(ws ? experimentsInCategory(ws.category)[0]?.slug ?? null : null);
  };

  const scene =
    effectiveMode === "3d" ? (
      <WebGLBoundary fallback={<Lab2D selectedId={selectedId} onSelect={choose} />}>
        <Suspense fallback={<div className="flex h-[520px] items-center justify-center rounded-2xl border border-border text-sm text-muted">Loading the 3D laboratory…</div>}>
          <div className="h-[60vh] min-h-[420px] w-full overflow-hidden rounded-2xl border border-border sm:h-[560px]">
            <Lab3D selectedId={selectedId} onSelect={choose} activeSlug={activeSlug} />
          </div>
        </Suspense>
      </WebGLBoundary>
    ) : (
      <Lab2D selectedId={selectedId} onSelect={choose} />
    );

  return (
    <div>
      <PageHeader
        title="Virtual Computer Laboratory"
        description={
          webgl
            ? "Click a computer to see its practical in 3D. Drag to move the parts and to look around the room."
            : "Your browser does not support 3D graphics, so the 2D floor plan is shown."
        }
        action={
          webgl ? (
            <div role="group" aria-label="View mode" className="inline-flex rounded-lg border border-border p-1">
              {(["3d", "2d"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  aria-pressed={mode === m}
                  className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                    mode === m ? "bg-primary text-white" : "text-ink hover:bg-gray-100"
                  }`}
                >
                  {m === "3d" ? "3D view" : "2D view"}
                </button>
              ))}
            </div>
          ) : undefined
        }
      />

      <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          {scene}
          <p className="mt-3 text-xs text-muted">
            {effectiveMode === "3d"
              ? "Drag the room to look around. Scroll to zoom. Drag the practical to move its parts."
              : "Click or press Enter on a computer to select it."}
          </p>
        </div>
        <aside className="min-w-0">
          <WorkstationPanel workstation={selected} activeSlug={activeSlug} onPick={setActiveSlug} />
        </aside>
      </div>
    </div>
  );
}
