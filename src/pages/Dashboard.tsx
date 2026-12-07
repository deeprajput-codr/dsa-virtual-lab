import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useAsync } from "../lib/catalog";
import { fetchHistory, fetchProgress } from "../lib/progress";
import { EmptyState, PageHeader, ProgressBar, StatCard } from "../components/ui";

const KIND_LABEL = { simulation: "Simulation", code: "Java run" } as const;

export default function Dashboard() {
  const { user } = useAuth();
  const uid = user?.id ?? "";
  const name = (user?.user_metadata?.full_name as string | undefined) ?? user?.email ?? "Student";

  const progress = useAsync(() => fetchProgress(uid), [uid]);
  const recent = useAsync(() => fetchHistory(uid, 5), [uid]);

  const rows = progress.data ?? [];
  const total = rows.length;
  const completed = rows.filter((r) => r.status === "completed").length;
  const pending = total - completed;
  const overall = total === 0 ? 0 : (completed / total) * 100;
  const recommended = rows.filter((r) => r.status !== "completed").slice(0, 3);

  return (
    <div>
      <PageHeader
        title={`Welcome, ${name}`}
        description="Pick up where you left off, or start a new practical."
        action={<Link to="/lab" className="btn-primary">Enter 3D Laboratory</Link>}
      />

      {progress.error && <p role="alert" className="mb-4 text-sm text-red-600">Could not load progress: {progress.error}</p>}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total experiments" value={total} hint="Published" />
        <StatCard label="Completed" value={completed} />
        <StatCard label="Pending" value={pending} />
      </section>

      <section className="card mt-4">
        <ProgressBar value={overall} label="Overall progress" />
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-base font-semibold text-ink">Recommended next</h2>
          {recommended.length === 0 && total > 0 && (
            <EmptyState title="All practicals completed" description="Review any experiment from the list whenever you like." />
          )}
          <ul className="space-y-3">
            {recommended.map((e) => (
              <li key={e.experimentId}>
                <Link to={`/experiments/${e.slug}`} className="card block transition-colors hover:border-primary">
                  <p className="font-medium text-ink">{e.number}. {e.title}</p>
                  <p className="mt-1 text-sm text-muted">{e.categoryName}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="mb-3 text-base font-semibold text-ink">Recently attempted</h2>
          {recent.data && recent.data.length === 0 && (
            <EmptyState title="No attempts yet" description="Your recent practicals will appear here once you run a simulation or your code." />
          )}
          <ul className="space-y-3">
            {(recent.data ?? []).map((h) => (
              <li key={h.id} className="card flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{h.experimentTitle}</p>
                  <p className="text-xs text-muted">
                    {KIND_LABEL[h.kind]} · {new Date(h.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className={`shrink-0 text-xs font-medium ${h.status === "completed" ? "text-primary" : "text-muted"}`}>
                  {h.status === "completed" ? "Completed" : "Started"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
