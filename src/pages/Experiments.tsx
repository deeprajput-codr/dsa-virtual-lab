import { Link } from "react-router-dom";
import { PageHeader, EmptyState } from "../components/ui";
import { useExperiments, type DbCategory, type DbExperiment } from "../lib/catalog";

function groupByCategory(experiments: DbExperiment[]) {
  const groups = new Map<string, { category: DbCategory; items: DbExperiment[] }>();
  for (const e of experiments) {
    const group = groups.get(e.category.id) ?? { category: e.category, items: [] };
    group.items.push(e);
    groups.set(e.category.id, group);
  }
  return [...groups.values()].sort((a, b) => a.category.sort_order - b.category.sort_order);
}

export default function Experiments() {
  const { data, error, loading } = useExperiments();

  return (
    <div>
      <PageHeader title="Experiment Categories" description="Eight categories, seventeen practicals." />

      {loading && <p className="text-sm text-muted">Loading experiments…</p>}
      {error && <p role="alert" className="text-sm text-red-600">Could not load experiments: {error}</p>}
      {!loading && !error && data?.length === 0 && (
        <EmptyState title="No experiments yet" description="Experiments appear here once an administrator publishes them." />
      )}

      {data && data.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-4">
          {groupByCategory(data).map(({ category, items }) => (
            <section key={category.id} className="card">
              <h2 className="text-base font-semibold text-ink">{category.name}</h2>
              <p className="mt-1 text-sm text-muted">{category.description}</p>
              <ul className="mt-4 divide-y divide-border">
                {items.map((e) => (
                  <li key={e.id}>
                    <Link to={`/experiments/${e.slug}`} className="flex items-center justify-between py-2.5 text-sm text-ink hover:text-primary">
                      <span>{e.number}. {e.title}</span>
                      <span aria-hidden="true" className="text-muted">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
