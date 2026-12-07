import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useAsync } from "../lib/catalog";
import { fetchProfile, updateFullName } from "../lib/progress";
import { supabase } from "../lib/supabase";
import { PageHeader, StatCard } from "../components/ui";

export default function Profile() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const uid = user?.id ?? "";
  const email = user?.email ?? "";
  const profile = useAsync(() => fetchProfile(uid, email), [uid, email]);

  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (profile.data) setName(profile.data.fullName);
  }, [profile.data]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setMessage("Enter your full name.");
    setSaving(true);
    setMessage(null);
    try {
      await updateFullName(uid, name.trim());
      setMessage("Name saved.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not save your name.");
    } finally {
      setSaving(false);
    }
  };

  // Permanently removes the account and its progress, then signs the student out.
  const deleteAccount = async () => {
    setDeleteError(null);
    if (confirmText !== "DELETE") return setDeleteError("Type DELETE in capital letters to confirm.");
    if (!supabase) return setDeleteError("This action is unavailable right now. Please try again later.");
    setDeleting(true);
    const { error } = await supabase.rpc("delete_my_account");
    if (error) {
      setDeleting(false);
      return setDeleteError("Your account could not be deleted. Please try again, or contact cinexxdeep.");
    }
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <div>
      <PageHeader title="Student Profile" description="Your account details and activity." />

      {profile.error && <p role="alert" className="mb-4 text-sm text-red-600">Could not load profile: {profile.error}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Role" value={profile.data?.role ?? "—"} />
        <StatCard label="Total attempts" value={profile.data?.totalAttempts ?? "—"} hint="Simulations and Java runs" />
      </div>

      <section className="card mt-6 max-w-xl">
        <h2 className="text-base font-semibold text-ink">Account</h2>
        <p className="mt-1 text-sm text-muted">Email: {email}</p>
        {profile.data?.createdAt && (
          <p className="text-sm text-muted">Joined: {new Date(profile.data.createdAt).toLocaleDateString()}</p>
        )}

        <form onSubmit={save} className="mt-5 space-y-3" noValidate>
          <div>
            <label htmlFor="fullname" className="mb-1 block text-sm font-medium text-ink">Full name</label>
            <input id="fullname" className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          {message && <p role="status" className="text-sm text-muted">{message}</p>}
          <button type="submit" className="btn-primary" disabled={saving || profile.loading}>
            {saving ? "Saving…" : "Save name"}
          </button>
        </form>
      </section>

      <section className="card mt-6 max-w-xl border-red-200">
        <h2 className="text-base font-semibold text-ink">Delete account</h2>
        <p className="mt-1 text-sm text-muted">
          This permanently deletes your account, your progress, your attempts and your history. It cannot be undone.
        </p>
        <label htmlFor="confirm-delete" className="mt-4 mb-1 block text-sm font-medium text-ink">
          Type DELETE to confirm
        </label>
        <input
          id="confirm-delete"
          className="input"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          autoComplete="off"
        />
        {deleteError && <p role="alert" className="mt-3 text-sm text-red-700">{deleteError}</p>}
        <button
          type="button"
          onClick={deleteAccount}
          disabled={deleting || confirmText !== "DELETE"}
          className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-40"
        >
          {deleting ? "Deleting account…" : "Delete my account"}
        </button>
      </section>
    </div>
  );
}
