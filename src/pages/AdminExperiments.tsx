import { useState } from "react";
import { Link } from "react-router-dom";
import { useAsync } from "../lib/catalog";
import { fetchCategoriesAdmin, fetchExperimentsAdmin, setExperimentPublished } from "../lib/admin";
import AdminTabs from "../components/admin/AdminTabs";
import { EmptyState, PageHeader } from "../components/ui";

export default function AdminExperiments() {
  const experiments = useAsync(() => fetchExperimentsAdmin(), []);
  const categories = useAsync(() => fetchCategoriesAdmin(), []);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const categoryName = (id: string) => categories.data?.find((c) => c.id === id)?.name ?? "—";

  const toggle = async (id: string, published: boolean) => {
    setBusy(id);
    setMessage(null);
    try {
      await setExperimentPublished(id, published);
      experiments.refetch();
      setMessage(published ? "Experiment published. Students can now see it." : "Experiment unpublished. Students cannot see it.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not change the status.");
    } finally {
      setBusy(null);
    }
  };

  const error = experiments.error ?? categories.error;

  return (
    <div>
      <PageHeader
        title="Experiments"
        description="Create, edit and publish practicals. Only published experiments are visible to students."
        action={<Link to="/admin/experiments/new" className="btn-primary">New experiment</Link>}
      />
      <AdminTabs />

      {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}
      {message && <p role="status" className="mb-4 text-sm text-muted">{message}</p>}

      {experiments.data && experiments.data.length === 0 && (
        <EmptyState title="No experiments" description="Create the first experiment to get started." />
      )}

      {experiments.data && experiments.data.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">No.</th>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium"> </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {experiments.data.map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-3 text-muted">{e.number}</td>
                  <td className="px-4 py-3 font-medium text-ink">{e.title}</td>
                  <td className="px-4 py-3 text-muted">{categoryName(e.category_id)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium ${e.is_published ? "text-primary" : "text-muted"}`}>
                      {e.is_published ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-4">
                      <button
                        className="text-sm font-medium text-primary hover:text-primary disabled:opacity-50"
                        disabled={busy === e.id}
                        onClick={() => toggle(e.id, !e.is_published)}
                      >
                        {e.is_published ? "Unpublish" : "Publish"}
                      </button>
                      <Link to={`/admin/experiments/${e.id}`} className="text-sm font-medium text-ink hover:text-primary">
                        Edit
                      </Link>
                    </div>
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
