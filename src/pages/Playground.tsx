import { Link, useSearchParams } from "react-router-dom";
import { PageHeader } from "../components/ui";
import { useExperimentDetail } from "../lib/catalog";
import ExperimentCodePanel from "../components/code/ExperimentCodePanel";

export default function Playground() {
  const [params] = useSearchParams();
  const slug = params.get("experiment") ?? "";
  const detail = useExperimentDetail(slug);
  const experiment = detail.data;

  if (slug && detail.loading) return <p className="text-sm text-muted">Loading the practical…</p>;

  return (
    <div>
      <PageHeader
        title={experiment ? `Practice: ${experiment.title}` : "Java Code Playground"}
        description={
          experiment
            ? "Follow the four steps: look at the program, type the input, press Run, then read the result."
            : "Write your own Java program. Your code runs on the server, in an isolated sandbox."
        }
        action={
          experiment ? (
            <Link to={`/experiments/${experiment.slug}/workspace`} className="btn-secondary">
              Back to simulation
            </Link>
          ) : undefined
        }
      />

      <div className="card max-w-4xl">
        <ExperimentCodePanel
          key={experiment?.slug ?? "playground"}
          slug={experiment?.slug ?? "playground"}
          experimentId={experiment?.id}
          title={experiment?.title ?? "Java Playground"}
          initialCode={experiment?.code ?? null}
        />
      </div>
    </div>
  );
}
