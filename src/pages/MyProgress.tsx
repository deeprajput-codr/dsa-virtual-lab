import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useAsync } from "../lib/catalog";
import { fetchProgress, type ProgressRow } from "../lib/progress";
import { PageHeader, ProgressBar, StatusBadge } from "../components/ui";

function groupByCategory(rows: ProgressRow[]) {
  const groups = new Map<string, { name: string; sort: number; items: ProgressRow[] }>();
  for (const r of rows) {
    const g = groups.get(r.categoryName) ?? { name: r.categoryName, sort: r.categorySort, items: [] };
    g.items.push(r);
    groups.set(r.categoryName, g);
  }
  return [...groups.values()].sort((a, b) => a.sort - b.sort);
}

export default function MyProgress() {
  const { user } = useAuth();
  const uid = user?.id ?? "";
  const { data, error, loading } = useAsync(() => fetchProgress(uid), [uid]);

  return (
    <div>
      <PageHeader title="My Progress" description="Your status for every practical, calculated from your saved runs." />

      {loading && <p className="text-sm text-muted">Loading your progress…</p>}
      {error && <p role="alert" className="text-sm text-red-600">Could not load progress: {error}</p>}

      <div className="grid gap-4 lg:grid-cols-2">
        {(data ? groupByCategory(data) : []).map((group) => {
          const done = group.items.filter((i) => i.status === "completed").length;
          return (
            <section key={group.name} className="card">
              <h2 className="text-base font-semibold text-ink">{group.name}</h2>
              <div className="mt-3">
                <ProgressBar value={(done / group.items.length) * 100} label={`${done} of ${group.items.length} completed`} />
              </div>
              <ul className="mt-4 divide-y divide-border">
                {group.items.map((i) => (
                  <li key={i.experimentId} className="flex items-center justify-between gap-3 py-2.5">
                    <Link to={`/experiments/${i.slug}`} className="min-w-0 truncate text-sm text-ink hover:text-primary">
                      {i.number}. {i.title}
                    </Link>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-xs text-muted">{i.attempts} {i.attempts === 1 ? "attempt" : "attempts"}</span>
                      <StatusBadge status={i.status} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
