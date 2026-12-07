import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useAsync } from "../lib/catalog";
import { fetchHistory } from "../lib/progress";
import { EmptyState, PageHeader } from "../components/ui";

const RESULT_LABEL: Record<string, string> = {
  ok: "Ran without errors",
  compile_error: "Compile error",
  runtime_error: "Runtime error",
  timeout: "Timed out",
};

export default function History() {
  const { user } = useAuth();
  const uid = user?.id ?? "";
  const { data, error, loading } = useAsync(() => fetchHistory(uid, 100), [uid]);

  return (
    <div>
      <PageHeader title="Experiment History" description="Your most recent simulation runs and Java runs, newest first." />

      {loading && <p className="text-sm text-muted">Loading history…</p>}
      {error && <p role="alert" className="text-sm text-red-600">Could not load history: {error}</p>}
      {data && data.length === 0 && (
        <EmptyState title="Nothing here yet" description="Finish a simulation or run your Java code, and it will be listed here." />
      )}

      {data && data.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">When</th>
                <th className="px-4 py-3 font-medium">Practical</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.map((h) => (
                <tr key={h.id}>
                  <td className="whitespace-nowrap px-4 py-3 text-muted">{new Date(h.createdAt).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <Link to={`/experiments/${h.experimentSlug}/workspace`} className="font-medium text-ink hover:text-primary">
                      {h.experimentTitle}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-ink">{h.kind === "simulation" ? "Simulation" : "Java run"}</td>
                  <td className="px-4 py-3">
                    {h.kind === "simulation" ? (
                      <span className={h.status === "completed" ? "text-primary" : "text-muted"}>
                        {h.status === "completed" ? "Finished" : "Started"}
                      </span>
                    ) : (
                      <span className={h.resultStatus === "ok" ? "text-primary" : "text-red-600"}>
                        {RESULT_LABEL[h.resultStatus ?? ""] ?? "Not recorded"}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
