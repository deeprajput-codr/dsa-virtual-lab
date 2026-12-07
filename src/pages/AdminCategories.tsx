import { useState, type FormEvent } from "react";
import { useAsync } from "../lib/catalog";
import { fetchCategoriesAdmin, saveCategory, type AdminCategory } from "../lib/admin";
import AdminTabs from "../components/admin/AdminTabs";
import { PageHeader } from "../components/ui";

const SLUG_RE = /^[a-z0-9-]+$/;

const EMPTY: Omit<AdminCategory, "id"> = { slug: "", name: "", description: "", sort_order: 0, is_published: true };

export default function AdminCategories() {
  const categories = useAsync(() => fetchCategoriesAdmin(), []);
  const [editing, setEditing] = useState<Omit<AdminCategory, "id"> & { id?: string }>(EMPTY);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => categories.refetch();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!SLUG_RE.test(editing.slug)) return setMessage("Slug may only contain lowercase letters, numbers and hyphens.");
    if (editing.name.trim().length < 2) return setMessage("Enter a name for the category.");
    setSaving(true);
    try {
      await saveCategory({ ...editing, name: editing.name.trim() });
      setMessage("Category saved.");
      setEditing(EMPTY);
      load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not save the category.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="Categories" description="Topics that group experiments in the catalog." />
      <AdminTabs />

      {categories.error && <p role="alert" className="mb-4 text-sm text-red-600">{categories.error}</p>}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Slug</th>
                <th className="px-4 py-3 font-medium">Visible</th>
                <th className="px-4 py-3 font-medium"> </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(categories.data ?? []).map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 text-muted">{c.sort_order}</td>
                  <td className="px-4 py-3 font-medium text-ink">{c.name}</td>
                  <td className="px-4 py-3 text-muted">{c.slug}</td>
                  <td className="px-4 py-3">{c.is_published ? "Yes" : "No"}</td>
                  <td className="px-4 py-3 text-right">
                    <button className="text-sm font-medium text-primary hover:text-primary" onClick={() => setEditing(c)}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form onSubmit={submit} className="card space-y-3" noValidate>
          <h2 className="text-base font-semibold text-ink">{editing.id ? "Edit category" : "New category"}</h2>
          <div>
            <label htmlFor="cat-name" className="mb-1 block text-sm font-medium text-ink">Name</label>
            <input id="cat-name" className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
          </div>
          <div>
            <label htmlFor="cat-slug" className="mb-1 block text-sm font-medium text-ink">Slug</label>
            <input id="cat-slug" className="input" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value.toLowerCase() })} />
          </div>
          <div>
            <label htmlFor="cat-desc" className="mb-1 block text-sm font-medium text-ink">Description</label>
            <textarea id="cat-desc" className="input h-20" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cat-order" className="mb-1 block text-sm font-medium text-ink">Order</label>
              <input id="cat-order" type="number" className="input" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} />
            </div>
            <label className="mt-6 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={editing.is_published} onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })} />
              Visible to students
            </label>
          </div>
          {message && <p role="status" className="text-sm text-muted">{message}</p>}
          <div className="flex gap-2">
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
            {editing.id && <button type="button" className="btn-secondary" onClick={() => setEditing(EMPTY)}>New</button>}
          </div>
        </form>
      </div>
    </div>
  );
}
