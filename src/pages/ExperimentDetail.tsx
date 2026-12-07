import { Link, useParams } from "react-router-dom";
import { PageHeader, StatCard } from "../components/ui";
import { useExperimentDetail } from "../lib/catalog";

export default function ExperimentDetail() {
  const { slug = "" } = useParams();
  const { data: experiment, error, loading } = useExperimentDetail(slug);

  if (loading) return <p className="text-sm text-muted">Loading experiment…</p>;

  if (error || !experiment) {
    return (
      <div>
        <PageHeader title="Experiment not found" description={error ?? "This practical does not exist or is not published."} />
        <Link to="/experiments" className="btn-secondary">Back to experiments</Link>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-muted">
        <Link to="/experiments" className="hover:text-primary">Experiments</Link>
        {" / "}
        {experiment.category.name}
      </p>
      <PageHeader title={`${experiment.number}. ${experiment.title}`} description={experiment.aim} />

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Time complexity" value={experiment.time_complexity} />
        <StatCard label="Space complexity" value={experiment.space_complexity} />
      </div>

      <section className="card mt-6">
        <h2 className="text-base font-semibold text-ink">Workspace</h2>
        <p className="mt-1 text-sm text-muted">
          The interactive simulation and the Java program for this practical open in the workspace.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to={`/experiments/${experiment.slug}/workspace`} className="btn-primary">Open workspace</Link>
          <Link to={`/playground?experiment=${experiment.slug}`} className="btn-secondary">Open Java Playground</Link>
        </div>
      </section>
    </div>
  );
}
