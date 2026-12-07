# DSA Virtual Lab(deep)

Phase 1 of the DSA Virtual Lab: frontend foundation, design system, authentication, navigation, dashboard, and experiment catalog.

## Requirements

- Node.js 18.18 or newer
- A Supabase project (free tier is fine for development)

## Local setup

```bash
npm install
cp .env.example .env.local     # then fill in your Supabase URL and anon key
npm run dev
```

Open http://localhost:5173.

## Supabase setup

1. Create a project at supabase.com.
2. Go to **Project Settings > API** and copy the Project URL and the `anon` public key into `.env.local`.
3. Run the SQL below in the **SQL Editor**. It creates the `users` table that holds each student's role, and makes sure a row is created on sign-up.

```sql
-- Profile and role table. Roles are set only in the database, never by the frontend.
create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.users enable row level security;

-- A user can read only their own row.
create policy "users_select_own" on public.users
  for select using (auth.uid() = id);

-- A user can update their own name but not their role.
create policy "users_update_own_name" on public.users
  for update using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.users where id = auth.uid()));

-- Create a profile row automatically on sign-up. The role always defaults to 'student'.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
```

4. To make an administrator, run this once for that user's email. Do this only from the SQL Editor, never from the app:

```sql
update public.users set role = 'admin'
where id = (select id from auth.users where email = 'admin@example.com');
```

5. In **Authentication > Providers > Email**, decide whether to keep email confirmation on. It is on by default, and the app shows a "check your email" message after registration.

## Project structure

```
src/
  components/   Layout, route guards, shared UI primitives
  context/      Authentication state
  lib/          Supabase client and experiment catalog
  pages/        One file per route
```

## Deployment (Vercel)

1. Push this project to a Git repository.
2. In Vercel, import the repository. The framework preset is **Vite**. Build command `npm run build`, output directory `dist`.
3. Under **Settings > Environment Variables**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Add a `vercel.json` so deep links such as `/experiments/stack` load correctly:

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/" }] }
```

5. In Supabase **Authentication > URL Configuration**, add your Vercel domain to the Site URL and Redirect URLs.

## Status

| Area | Status |
| --- | --- |
| Design system, sidebar, responsive shell | Done |
| Login, registration, protected and admin routes | Done (needs Supabase keys) |
| Dashboard and experiment catalog | Done, progress reads 0 until Phase 6 |
| 3D laboratory | Phase 2 |
| Simulations (17 experiments) | Phase 3 |
| Java playground and sandbox | Phase 4 |
| Progress tracking and history | Phase 6 |
| Admin dashboard | Phase 7 |
