import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthShell from "../components/auth/AuthShell";
import RobotCheck from "../components/auth/RobotCheck";
import { PASSWORD_RULES, unmetPasswordRules } from "../lib/password";

export default function Register() {
  const { session, signUpWithPassword, verifySignupCode, resendSignupCode, signInWithGoogle, signOut } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<"details" | "code">("details");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [human, setHuman] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Signed-in users go to the dashboard, except while the email code is still pending.
  if (session && step !== "code") return <Navigate to="/dashboard" replace />;

  const needHuman = "Tick \u201cI\u2019m not a robot\u201d to continue.";

  // Step 1: create the account. Supabase emails a 6-digit code to the address.
  const submitDetails = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (fullName.trim().length < 2) return setError("Enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Enter a valid email address.");
    const missing = unmetPasswordRules(password);
    if (missing.length > 0) return setError(`Your password needs: ${missing.join(", ")}.`);
    if (password !== confirm) return setError("The two passwords do not match.");
    if (!human) return setError(needHuman);

    setBusy(true);
    const result = await signUpWithPassword(fullName.trim(), email.trim(), password);
    setBusy(false);
    if (result.error) return setError(result.error);
    if (!result.needsConfirmation) {
      // Supabase signed the student in straight away, so no code was emailed.
      await signOut();
      return setError("Email confirmation is turned off in Supabase, so no code is sent. Turn on Confirm email in Supabase (Authentication → Sign In / Providers → Email), then try again.");
    }
    setStep("code");
    setSuccess(`We sent a 6-digit code to ${email.trim()}. Enter it below to activate your account. It can take a minute.`);
  };

  // Step 2: the code from the email activates the account.
  const verify = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!/^\d{6}$/.test(code.trim())) return setError("Enter the 6-digit code from your email.");
    setBusy(true);
    const err = await verifySignupCode(email.trim(), code.trim());
    setBusy(false);
    if (err) return setError(err);
    setSuccess("Email confirmed. Your account is ready!");
    navigate("/dashboard", { replace: true });
  };

  const resend = async () => {
    setError(null);
    setSuccess(null);
    const err = await resendSignupCode(email.trim());
    if (err) return setError(err);
    setSuccess("A new code is on its way to your email.");
  };

  const google = async () => {
    setError(null);
    if (!human) return setError(needHuman);
    setBusy(true);
    const err = await signInWithGoogle();
    if (err) {
      setBusy(false);
      setError(err);
    }
  };

  if (step === "code") {
    return (
      <AuthShell title="Confirm your email" subtitle="Enter the 6-digit code we emailed you to finish creating your account.">
        <form onSubmit={verify} className="space-y-4" noValidate>
          <div>
            <label htmlFor="code" className="mb-1 block text-sm font-medium text-ink">6-digit code</label>
            <input
              id="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              className="input text-center text-lg tracking-[0.4em]"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={busy}>
            {busy ? "Checking…" : "Activate account"}
          </button>
          <div className="flex items-center justify-between text-sm">
            <button type="button" onClick={resend} className="font-medium text-ink underline">Resend code</button>
            <button type="button" onClick={() => setStep("details")} className="font-medium text-muted hover:text-ink">Change details</button>
          </div>
        </form>
        {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {success && <p role="status" className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-ink">{success}</p>}
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Create your account" subtitle="Create a free account. We will email you a code to confirm it.">
      <div className="space-y-5">
        <button
          type="button"
          onClick={google}
          disabled={busy}
          className="flex w-full items-center justify-center gap-3 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium text-ink hover:bg-white disabled:opacity-50"
        >
          <span aria-hidden="true" className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-bold text-ink ring-1 ring-border">G</span>
          Sign up with Google
        </button>

        <div className="flex items-center gap-3 text-xs text-muted">
          <span className="h-px flex-1 bg-border" />
          or with email
          <span className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={submitDetails} className="space-y-4" noValidate>
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium text-ink">Full name</label>
            <input id="name" autoComplete="name" className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-ink">Email</label>
            <input id="email" type="email" autoComplete="email" inputMode="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-ink">Password</label>
            <input id="password" type="password" autoComplete="new-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
            <ul className="mt-2 space-y-1 text-xs" aria-label="Password requirements">
              {PASSWORD_RULES.map((r) => {
                const ok = r.test(password);
                return (
                  <li key={r.id} className={ok ? "font-medium text-ink" : "text-muted"}>
                    {ok ? "✓" : "•"} {r.label}
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <label htmlFor="confirm" className="mb-1 block text-sm font-medium text-ink">Confirm password</label>
            <input id="confirm" type="password" autoComplete="new-password" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </div>

          <RobotCheck checked={human} onChange={setHuman} />

          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {success && <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-ink">{success}</p>}

          <button type="submit" className="btn-primary w-full" disabled={busy}>
            {busy ? "Creating account…" : "Create account"}
          </button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        Already registered?{" "}
        <Link to="/login" className="font-medium text-ink underline">Sign in</Link>
      </p>
    </AuthShell>
  );
}
