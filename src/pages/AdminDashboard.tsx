import { useAsync } from "../lib/catalog";
import { countStudents, fetchExperimentStats, fetchRecentActivity } from "../lib/admin";
import AdminTabs from "../components/admin/AdminTabs";
import { EmptyState, PageHeader, StatCard } from "../components/ui";

const KIND_LABEL = { simulation: "Simulation", code: "Java run" } as const;

export default function AdminDashboard() {
  const students = useAsync(() => countStudents(), []);
  const stats = useAsync(() => fetchExperimentStats(), []);
  const activity = useAsync(() => fetchRecentActivity(30), []);

  const rows = stats.data ?? [];
  const started = rows.reduce((sum, r) => sum + Number(r.students_started), 0);
  const completed = rows.reduce((sum, r) => sum + Number(r.students_completed), 0);
  const published = rows.filter((r) => r.published).length;
  const error = students.error ?? stats.error ?? activity.error;

  return (
    <div>
      <PageHeader title="Admin Dashboard" description="Students, experiment completion, and recent activity." />
      <AdminTabs />

      {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <StatCard label="Students" value={students.data ?? "—"} />
        <StatCard label="Published experiments" value={`${published} / ${rows.length}`} />
        <StatCard label="Students who started" value={started} hint="Summed across experiments" />
        <StatCard label="Completions" value={completed} hint="Summed across experiments" />
      </section>

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section>
          <h2 className="mb-3 text-base font-semibold text-ink">Completion by experiment</h2>
          {rows.length === 0 && !stats.loading && <EmptyState title="No experiments" description="Create one from the Experiments tab." />}
          <div className="overflow-x-auto rounded-2xl border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">No.</th>
                  <th className="px-4 py-3 font-medium">Experiment</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Started</th>
                  <th className="px-4 py-3 font-medium">Completed</th>
                  <th className="px-4 py-3 font-medium">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((r) => {
                  const s = Number(r.students_started);
                  const c = Number(r.students_completed);
                  return (
                    <tr key={r.experiment_id}>
                      <td className="px-4 py-3 text-muted">{r.experiment_number}</td>
                      <td className="px-4 py-3 font-medium text-ink">{r.experiment_title}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium ${r.published ? "text-primary" : "text-muted"}`}>
                          {r.published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="px-4 py-3">{s}</td>
                      <td className="px-4 py-3">{c}</td>
                      <td className="px-4 py-3">{s === 0 ? "—" : `${Math.round((c / s) * 100)}%`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-base font-semibold text-ink">Recent student activity</h2>
          {activity.data && activity.data.length === 0 && (
            <EmptyState title="No activity yet" description="Student runs and completions appear here." />
          )}
          <ul className="space-y-2">
            {(activity.data ?? []).map((a) => (
              <li key={a.attempt_id} className="rounded-xl border border-border p-3 text-sm">
                <p className="font-medium text-ink">{a.student_name || "Unnamed student"}</p>
                <p className="text-muted">
                  {KIND_LABEL[a.activity_kind]} · {a.experiment_title}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {a.activity_status === "completed" ? "Completed" : "Started"}
                  {a.result ? ` · ${a.result}` : ""} · {new Date(a.attempted_at).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
