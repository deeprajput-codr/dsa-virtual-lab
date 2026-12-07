import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { friendlyAuthError } from "../lib/authErrors";

export type Role = "student" | "admin";

const UNAVAILABLE = "Sign-in is unavailable right now. Please try again later.";

interface AuthState {
  session: Session | null;
  user: User | null;
  role: Role | null;
  loading: boolean;
  signInWithPassword: (email: string, password: string) => Promise<string | null>;
  signUpWithPassword: (fullName: string, email: string, password: string) => Promise<{ error: string | null; needsConfirmation: boolean }>;
  sendEmailCode: (email: string) => Promise<string | null>;
  verifyEmailCode: (email: string, code: string) => Promise<string | null>;
  signInWithGoogle: () => Promise<string | null>;
  verifySignupCode: (email: string, code: string) => Promise<string | null>;
  resendSignupCode: (email: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let active = true;

    const loadRole = async (userId: string) => {
      // The role comes from the database. The app never decides its own role.
      const { data, error } = await supabase!.from("users").select("role").eq("id", userId).maybeSingle();
      if (!active) return;
      setRole(!error && data?.role === "admin" ? "admin" : "student");
    };

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      if (data.session) await loadRole(data.session.user.id);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, next) => {
      if (!active) return;
      setSession(next);
      if (next) await loadRole(next.user.id);
      else setRole(null);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signInWithPassword: AuthState["signInWithPassword"] = async (email, password) => {
    if (!supabase) return UNAVAILABLE;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? friendlyAuthError(error.message) : null;
  };

  const signUpWithPassword: AuthState["signUpWithPassword"] = async (fullName, email, password) => {
    if (!supabase) return { error: UNAVAILABLE, needsConfirmation: false };
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) return { error: friendlyAuthError(error.message), needsConfirmation: false };
    // With email confirmation on, Supabase returns a user but no session until the link is opened.
    return { error: null, needsConfirmation: !data.session };
  };

  // Sends a 6-digit code to the email. Creates the account the first time.
  const sendEmailCode: AuthState["sendEmailCode"] = async (email) => {
    if (!supabase) return UNAVAILABLE;
    const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    return error ? friendlyAuthError(error.message) : null;
  };

  const verifyEmailCode: AuthState["verifyEmailCode"] = async (email, code) => {
    if (!supabase) return UNAVAILABLE;
    const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
    return error ? friendlyAuthError(error.message) : null;
  };

  const signInWithGoogle: AuthState["signInWithGoogle"] = async () => {
    if (!supabase) return UNAVAILABLE;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    return error ? friendlyAuthError(error.message) : null;
  };

  // New accounts made with a password confirm their email with the 6-digit code.
  const verifySignupCode: AuthState["verifySignupCode"] = async (email, code) => {
    if (!supabase) return UNAVAILABLE;
    const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "signup" });
    return error ? friendlyAuthError(error.message) : null;
  };

  const resendSignupCode: AuthState["resendSignupCode"] = async (email) => {
    if (!supabase) return UNAVAILABLE;
    const { error } = await supabase.auth.resend({ type: "signup", email });
    return error ? friendlyAuthError(error.message) : null;
  };

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
  };

  const value: AuthState = {
    session,
    user: session?.user ?? null,
    role,
    loading,
    signInWithPassword,
    signUpWithPassword,
    sendEmailCode,
    verifyEmailCode,
    signInWithGoogle,
    verifySignupCode,
    resendSignupCode,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
