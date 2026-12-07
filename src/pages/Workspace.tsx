import type { ComponentType } from "react";
import { Link, useParams } from "react-router-dom";
import { PageHeader } from "../components/ui";
import { useState } from "react";
import { useExperimentDetail } from "../lib/catalog";
import { recordAttempt } from "../lib/progress";
import { SimulationCompletionContext } from "../components/sim/completion";
import { ViewModeContext, type ViewMode } from "../lib/viewMode";
import { supportsWebGL } from "../lib/webgl";
import ExperimentCodePanel from "../components/code/ExperimentCodePanel";
import {
  ArraySimulator,
  CircularQueueSimulator,
  QueueSimulator,
  StackSimulator,
} from "../components/sim/simulators";
import { DoublyLinkedSimulator, SinglyLinkedSimulator } from "../components/sim/LinkedListSimulator";
import { BinarySearchTreeSimulator, TreeTraversalSimulator } from "../components/sim/TreeSimulator";
import SortSimulator from "../components/sim/SortSimulator";
import SearchSimulator from "../components/sim/SearchSimulator";
import GraphSimulator from "../components/sim/GraphSimulator";
import { HashingSimulator } from "../components/sim/HashSimulator";

// Simulator components, keyed by the simulator_key stored in the database.
const SIMULATORS: Record<string, ComponentType> = {
  "array-operations": ArraySimulator,
  stack: StackSimulator,
  queue: QueueSimulator,
  "circular-queue": CircularQueueSimulator,
  "singly-linked-list": SinglyLinkedSimulator,
  "doubly-linked-list": DoublyLinkedSimulator,
  "binary-search-tree": BinarySearchTreeSimulator,
  "tree-traversal": TreeTraversalSimulator,
  "bubble-sort": () => <SortSimulator algorithm="bubble" />,
  "selection-sort": () => <SortSimulator algorithm="selection" />,
  "insertion-sort": () => <SortSimulator algorithm="insertion" />,
  "merge-sort": () => <SortSimulator algorithm="merge" />,
  "quick-sort": () => <SortSimulator algorithm="quick" />,
  "linear-search": () => <SearchSimulator mode="linear" />,
  "binary-search": () => <SearchSimulator mode="binary" />,
  "bfs-and-dfs": GraphSimulator,
  hashing: HashingSimulator,
};

export default function Workspace() {
  const { slug = "" } = useParams();
  const { data: experiment, error, loading } = useExperimentDetail(slug);
  const [notice, setNotice] = useState<string | null>(null);
  // 3D is the default when the browser supports it. The student can switch at any time.
  const [viewMode, setViewMode] = useState<ViewMode>(() => (supportsWebGL() ? "3d" : "2d"));

  if (loading) return <p className="text-sm text-muted">Loading workspace…</p>;

  if (error || !experiment) {
    return (
      <div>
        <PageHeader title="Experiment not found" description={error ?? "This practical does not exist or is not published."} />
        <Link to="/experiments" className="btn-secondary">Back to experiments</Link>
      </div>
    );
  }

  const Simulator = SIMULATORS[experiment.slug];
  const experimentId = experiment.id;

  const onSimulationFinished = () => {
    recordAttempt({ experimentId, kind: "simulation", completed: true })
      .then(() => setNotice("Simulation finished. Saved to your progress."))
      .catch((err: unknown) => setNotice(err instanceof Error ? err.message : "Could not save this run."));
  };

  return (
    // Keyed by slug, so switching experiments starts with a clean simulator and code panel.
    <div key={experiment.slug}>
      <p className="text-sm text-muted">
        <Link to={`/experiments/${experiment.slug}`} className="hover:text-primary">{experiment.title}</Link>
        {" / Workspace"}
      </p>
      <PageHeader title={`${experiment.number}. ${experiment.title}`} description={experiment.category.name} />

      <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(200px,260px)_minmax(0,1fr)]">
        <aside className="space-y-4">
          <section className="card">
            <h2 className="text-sm font-semibold text-ink">Aim</h2>
            <p className="mt-2 text-sm text-muted">{experiment.aim}</p>
          </section>
          <section className="card">
            <h2 className="text-sm font-semibold text-ink">Complexity</h2>
            <dl className="mt-2 space-y-2 text-sm">
              <div>
                <dt className="text-muted">Time</dt>
                <dd className="font-medium text-ink">{experiment.time_complexity}</dd>
              </div>
              <div>
                <dt className="text-muted">Space</dt>
                <dd className="font-medium text-ink">{experiment.space_complexity}</dd>
              </div>
            </dl>
          </section>
        </aside>

        <section className="card min-w-0">
          <h2 className="mb-4 text-base font-semibold text-ink">Simulation</h2>
          {notice && <p className="mb-3 text-sm text-muted">{notice}</p>}
          {Simulator ? (
            <ViewModeContext.Provider value={viewMode}>
              <div role="group" aria-label="Simulation view" className="mb-4 inline-flex rounded-lg border border-border p-1">
                {(["2d", "3d"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={viewMode === m}
                    onClick={() => setViewMode(m)}
                    className={`rounded-md px-4 py-1.5 text-sm font-medium ${viewMode === m ? "bg-primary text-white" : "text-ink hover:bg-gray-100"}`}
                  >
                    {m === "2d" ? "2D view" : "3D view"}
                  </button>
                ))}
              </div>
              <SimulationCompletionContext.Provider value={onSimulationFinished}>
                <Simulator />
              </SimulationCompletionContext.Provider>
            </ViewModeContext.Provider>
          ) : (
            <p className="text-sm text-muted">No simulation is registered for this experiment yet.</p>
          )}
        </section>

        <aside className="card min-w-0 lg:col-span-2">
          <h2 className="mb-3 text-base font-semibold text-ink">Java code</h2>
          <ExperimentCodePanel slug={experiment.slug} experimentId={experimentId} title={experiment.title} initialCode={experiment.code} />
        </aside>
      </div>
    </div>
  );
}
