# Sign-in setup: Google and email code

The app supports three ways to sign in: Continue with Google, a 6-digit email code, and email with password. Set these up once in your Supabase project.

## 1. Site URL and redirect URLs

Supabase dashboard → **Authentication → URL Configuration**:

- **Site URL:** your live address, for example `https://your-site.vercel.app`. While testing, use `http://localhost:5173`.
- **Redirect URLs:** add both `http://localhost:5173/**` and `https://your-site.vercel.app/**`.

## 2. Email code (no password)

Supabase sends a link by default. The app needs the 6-digit code instead.

1. **Authentication → Email Templates → Magic Link.**
2. Replace the body with a message that shows the code, for example:
   ```
   Your DSA Virtual Lab sign-in code is: {{ .Token }}
   This code expires soon. If you did not ask for it, ignore this email.
   ```
3. Save.

Email sending on the free plan has a daily limit. For more users later, connect your own email provider under **Project Settings → Authentication → SMTP Settings**.

## 3. Google sign-in

1. Go to https://console.cloud.google.com, create a project, and open **APIs & Services → OAuth consent screen**. Choose External, fill in the app name (DSA Virtual Lab) and your email, and save.
2. Open **Credentials → Create credentials → OAuth client ID**, choose **Web application**.
3. Under **Authorized redirect URIs**, add:
   `https://<your-project-ref>.supabase.co/auth/v1/callback`
4. Copy the **Client ID** and **Client Secret**.
5. In Supabase: **Authentication → Sign In / Providers → Google**, turn it on, paste the Client ID and Client Secret, and save.

## 4. Password rules

Registration with a password requires at least 6 characters, one capital letter, one number, and one special character. The app checks this before sending the request. Supabase also enforces a minimum length.

## 5. Test

1. Open the site, press **Continue with Google**, and check you land on the dashboard.
2. Sign out, choose **Email code**, enter your email, and check the inbox for the 6-digit code.

## 6. Sign-up code

New password accounts confirm with a 6-digit code too. In **Authentication → Email Templates → Confirm signup**, use the same idea as the magic link, showing `{{ .Token }}` as the code.
