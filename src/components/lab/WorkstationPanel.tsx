import { Link } from "react-router-dom";
import { CATEGORIES, experimentsInCategory } from "../../lib/experiments";
import type { Workstation } from "../../lib/labLayout";

interface Props {
  workstation: Workstation | null;
  activeSlug: string | null;
  onPick: (slug: string) => void;
}

export default function WorkstationPanel({ workstation, activeSlug, onPick }: Props) {
  if (!workstation) {
    return (
      <div className="card">
        <h2 className="text-base font-semibold text-ink">Pick a computer</h2>
        <p className="mt-2 text-sm text-muted">
          Click a computer. Its practical appears in 3D in front of it. Drag the drawing to move the parts, and drag the room
          to look around.
        </p>
      </div>
    );
  }

  const category = CATEGORIES.find((c) => c.slug === workstation.category);
  const experiments = experimentsInCategory(workstation.category);
  const active = experiments.find((e) => e.slug === activeSlug) ?? experiments[0];

  return (
    <div className="card space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Selected computer</p>
        <h2 className="mt-1 text-lg font-semibold text-ink">{workstation.label}</h2>
        <p className="mt-1 text-sm text-muted">{category?.description}</p>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-ink">Practicals on this computer</p>
        <ul className="space-y-1.5">
          {experiments.map((e) => (
            <li key={e.slug}>
              <button
                type="button"
                onClick={() => onPick(e.slug)}
                aria-pressed={active?.slug === e.slug}
                className={`w-full rounded-lg px-3 py-2 text-left text-sm ${
                  active?.slug === e.slug ? "bg-primary font-semibold text-white" : "text-ink hover:bg-gray-100"
                }`}
              >
                {e.id}. {e.title}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {active && (
        <div className="grid gap-2 sm:grid-cols-2">
          <Link to={`/experiments/${active.slug}/workspace`} className="btn-primary">Open simulation</Link>
          <Link to={`/playground?experiment=${active.slug}`} className="btn-secondary">Open Java code</Link>
        </div>
      )}
    </div>
  );
}
