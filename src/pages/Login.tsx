import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthShell from "../components/auth/AuthShell";
import RobotCheck from "../components/auth/RobotCheck";

type Method = "password" | "code";

export default function Login() {
  const { session, sendEmailCode, verifyEmailCode, signInWithPassword, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/dashboard";

  // Password sign-in is the default. Forgot password switches to an email code.
  const [method, setMethod] = useState<Method>("password");
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [human, setHuman] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  if (session) return <Navigate to={from} replace />;

  const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
  const finish = () => navigate(from, { replace: true });
  const needHuman = "Tick \u201cI\u2019m not a robot\u201d to continue.";

  const sendCode = async (e?: FormEvent) => {
    e?.preventDefault();
    setError(null);
    setSuccess(null);
    if (!human) return setError(needHuman);
    if (!validEmail(email)) return setError("Enter a valid email address, for example name@gmail.com.");
    setBusy(true);
    const err = await sendEmailCode(email.trim());
    setBusy(false);
    if (err) return setError(err);
    setStep("code");
    setCooldown(30);
    setSuccess(`We sent a 6-digit code to ${email.trim()}. It can take a minute to arrive.`);
  };

  const verify = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!/^\d{6}$/.test(code.trim())) return setError("Enter the 6-digit code from your email.");
    setBusy(true);
    const err = await verifyEmailCode(email.trim(), code.trim());
    setBusy(false);
    if (err) return setError(err);
    setSuccess("Signed in. Welcome to DSA Virtual Lab!");
    finish();
  };

  const signInPassword = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!human) return setError(needHuman);
    if (!validEmail(email)) return setError("Enter a valid email address.");
    if (!password) return setError("Enter your password, or use Forgot password to get a code.");
    setBusy(true);
    const err = await signInWithPassword(email.trim(), password);
    setBusy(false);
    if (err) return setError(err);
    setSuccess("Signed in. Welcome back!");
    finish();
  };

  const forgotPassword = () => {
    setError(null);
    setSuccess(null);
    setMethod("code");
    setStep("email");
    setCode("");
    if (!validEmail(email)) {
      setError("Enter your email above, then press Send me a code.");
      return;
    }
    sendCode();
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

  const switchMethod = (m: Method) => {
    setMethod(m);
    setStep("email");
    setCode("");
    setError(null);
    setSuccess(null);
  };

  return (
    <AuthShell title="Sign in" subtitle="Sign in with your password, or with a code sent to your email.">
      <div className="space-y-5">
        <button
          type="button"
          onClick={google}
          disabled={busy}
          className="flex w-full items-center justify-center gap-3 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium text-ink hover:bg-gray-50 disabled:opacity-50"
        >
          <span aria-hidden="true" className="flex h-5 w-5 items-center justify-center rounded-full bg-background text-xs font-bold text-ink ring-1 ring-border">G</span>
          Continue with Google
        </button>

        <div className="flex items-center gap-3 text-xs text-muted">
          <span className="h-px flex-1 bg-border" />
          or
          <span className="h-px flex-1 bg-border" />
        </div>

        <div role="group" aria-label="Sign-in method" className="grid grid-cols-2 gap-1 rounded-lg border border-border p-1">
          {(["password", "code"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={method === m}
              onClick={() => switchMethod(m)}
              className={`rounded-md px-3 py-2 text-sm font-medium ${method === m ? "bg-primary text-white" : "text-ink hover:bg-gray-100"}`}
            >
              {m === "password" ? "Password" : "Email code"}
            </button>
          ))}
        </div>

        {method === "password" && (
          <form onSubmit={signInPassword} className="space-y-4" noValidate>
            <div>
              <label htmlFor="email-p" className="mb-1 block text-sm font-medium text-ink">Email</label>
              <input id="email-p" type="email" autoComplete="email" inputMode="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium text-ink">Password</label>
                <button type="button" onClick={forgotPassword} className="text-sm font-medium text-ink underline hover:text-muted">
                  Forgot password?
                </button>
              </div>
              <input id="password" type="password" autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>
        )}

        {method === "code" && step === "email" && (
          <form onSubmit={sendCode} className="space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-ink">Email</label>
              <input id="email" type="email" autoComplete="email" inputMode="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy ? "Sending code…" : "Send me a code"}
            </button>
          </form>
        )}

        {method === "code" && step === "code" && (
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
              {busy ? "Checking…" : "Sign in"}
            </button>
            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                className="font-medium text-ink underline disabled:text-muted disabled:no-underline"
                disabled={cooldown > 0 || busy}
                onClick={() => sendCode()}
              >
                {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
              </button>
              <button type="button" className="font-medium text-muted hover:text-ink" onClick={() => setStep("email")}>
                Change email
              </button>
            </div>
          </form>
        )}

        <RobotCheck checked={human} onChange={setHuman} />

        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {success && <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-ink">{success}</p>}
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        New here?{" "}
        <Link to="/register" className="font-medium text-ink underline">Create an account</Link>
      </p>
    </AuthShell>
  );
}
