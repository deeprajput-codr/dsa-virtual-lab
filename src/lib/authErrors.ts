// Turns Supabase error messages into messages a student can act on.
export function friendlyAuthError(message: string | undefined | null): string {
  const m = (message ?? "").toLowerCase();
  if (m.includes("invalid login credentials")) return "Email or password is incorrect. Try again, or sign in with an email code.";
  if (m.includes("email not confirmed")) return "Confirm your email first. Open the link we sent to your inbox.";
  if (m.includes("token has expired") || m.includes("invalid token") || m.includes("otp")) {
    return "That code is wrong or has expired. Check it, or request a new code.";
  }
  if (m.includes("already registered") || m.includes("already been registered")) {
    return "An account with this email already exists. Sign in instead.";
  }
  if (m.includes("for security purposes") || m.includes("rate limit")) {
    return "Please wait about a minute before requesting another code.";
  }
  if (m.includes("password should be at least")) return "Your password is too short. Use at least 6 characters.";
  if (m.includes("provider is not enabled") || m.includes("unsupported provider")) {
    return "Google sign-in is not turned on yet. Please use the email options for now.";
  }
  if (m.includes("network") || m.includes("fetch")) return "Could not reach the server. Check your internet connection and try again.";
  return message && message.trim() ? message : "Something went wrong. Please try again.";
}
