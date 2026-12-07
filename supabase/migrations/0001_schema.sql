-- DSA Virtual Lab: baseline schema.
-- Safe to run more than once. Run it in the Supabase SQL Editor, or with the Supabase CLI.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

-- True when the signed-in user has the admin role.
-- Security definer lets it read public.users without triggering that table's own policies.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- users (profile and role). Created in Phase 1; kept here so the migration is complete.
-- ---------------------------------------------------------------------------

create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Catalog: experiment information. Managed by admins only.
-- ---------------------------------------------------------------------------

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  description text not null default '',
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.experiments (
  id uuid primary key default gen_random_uuid(),
  number int not null unique check (number > 0),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  category_id uuid not null references public.categories (id) on delete restrict,
  title text not null,
  aim text not null,
  time_complexity text not null,
  space_complexity text not null,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists experiments_category_idx on public.experiments (category_id);
create index if not exists experiments_published_idx on public.experiments (is_published);

create table if not exists public.experiment_steps (
  id uuid primary key default gen_random_uuid(),
  experiment_id uuid not null references public.experiments (id) on delete cascade,
  position int not null check (position > 0),
  kind text not null check (kind in ('theory', 'algorithm', 'note')),
  title text not null,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (experiment_id, position)
);

create table if not exists public.simulations (
  id uuid primary key default gen_random_uuid(),
  experiment_id uuid not null unique references public.experiments (id) on delete cascade,
  -- Matches a simulator registered in the frontend (for example 'stack' or 'bubble-sort').
  simulator_key text not null,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.code_examples (
  id uuid primary key default gen_random_uuid(),
  experiment_id uuid not null references public.experiments (id) on delete cascade,
  language text not null default 'java' check (language in ('java')),
  title text not null default 'Main.java',
  source text not null check (char_length(source) <= 20000),
  is_default boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists code_examples_experiment_idx on public.code_examples (experiment_id);
-- At most one default example per experiment.
create unique index if not exists code_examples_one_default_idx
  on public.code_examples (experiment_id) where is_default;

-- ---------------------------------------------------------------------------
-- Student activity. Written by students (attempts, sessions) and by a trigger (progress).
-- ---------------------------------------------------------------------------

create table if not exists public.experiment_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  experiment_id uuid not null references public.experiments (id) on delete cascade,
  status text not null default 'started' check (status in ('started', 'completed')),
  source text check (char_length(source) <= 20000),
  stdin text check (char_length(stdin) <= 4000),
  result_status text check (result_status in ('ok', 'compile_error', 'runtime_error', 'timeout')),
  duration_ms int check (duration_ms >= 0),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists experiment_attempts_user_idx on public.experiment_attempts (user_id, created_at desc);
create index if not exists experiment_attempts_experiment_idx on public.experiment_attempts (experiment_id, status);

create table if not exists public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  experiment_id uuid not null references public.experiments (id) on delete cascade,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  attempts_count int not null default 0 check (attempts_count >= 0),
  first_completed_at timestamptz,
  last_activity_at timestamptz not null default now(),
  unique (user_id, experiment_id)
);
create index if not exists user_progress_user_idx on public.user_progress (user_id);
create index if not exists user_progress_experiment_idx on public.user_progress (experiment_id);

create table if not exists public.user_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  ended_at timestamptz,
  user_agent text check (char_length(user_agent) <= 500)
);
create index if not exists user_sessions_user_idx on public.user_sessions (user_id, started_at desc);

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------

do $$
declare
  t text;
begin
  foreach t in array array['categories', 'experiments', 'experiment_steps', 'simulations', 'code_examples', 'experiment_attempts']
  loop
    execute format('drop trigger if exists %I_set_updated_at on public.%I', t, t);
    execute format('create trigger %I_set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t, t);
  end loop;
end;
$$;

-- Progress is derived from attempts, so students cannot write progress rows directly.
create or replace function public.sync_progress_from_attempt()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  done boolean := new.status = 'completed';
  inc int := case when tg_op = 'INSERT' then 1 else 0 end;
begin
  insert into public.user_progress as p
    (user_id, experiment_id, status, attempts_count, first_completed_at, last_activity_at)
  values
    (new.user_id, new.experiment_id,
     case when done then 'completed' else 'in_progress' end,
     inc,
     case when done then coalesce(new.completed_at, now()) end,
     now())
  on conflict (user_id, experiment_id) do update set
    attempts_count = p.attempts_count + excluded.attempts_count,
    status = case when p.status = 'completed' or excluded.status = 'completed' then 'completed' else 'in_progress' end,
    first_completed_at = coalesce(p.first_completed_at, excluded.first_completed_at),
    last_activity_at = now();
  return new;
end;
$$;

drop trigger if exists attempt_progress_insert on public.experiment_attempts;
create trigger attempt_progress_insert
  after insert on public.experiment_attempts
  for each row execute function public.sync_progress_from_attempt();

drop trigger if exists attempt_progress_update on public.experiment_attempts;
create trigger attempt_progress_update
  after update of status on public.experiment_attempts
  for each row when (old.status is distinct from new.status)
  execute function public.sync_progress_from_attempt();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.users enable row level security;
alter table public.categories enable row level security;
alter table public.experiments enable row level security;
alter table public.experiment_steps enable row level security;
alter table public.simulations enable row level security;
alter table public.code_examples enable row level security;
alter table public.experiment_attempts enable row level security;
alter table public.user_progress enable row level security;
alter table public.user_sessions enable row level security;

-- users: read and rename your own row; admins can read everyone. Nobody can change a role from the client.
drop policy if exists users_select_own on public.users;
drop policy if exists users_update_own_name on public.users;
drop policy if exists users_select_admin on public.users;
create policy users_select_own on public.users for select to authenticated
  using (auth.uid() = id);
create policy users_select_admin on public.users for select to authenticated
  using (public.is_admin());
create policy users_update_own_name on public.users for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select u.role from public.users u where u.id = auth.uid()));

-- categories: anyone signed in can read published ones. Admins manage all.
drop policy if exists categories_read on public.categories;
drop policy if exists categories_admin_write on public.categories;
create policy categories_read on public.categories for select to authenticated
  using (is_published or public.is_admin());
create policy categories_admin_write on public.categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- experiments: published ones are readable by signed-in users. Admins manage all.
drop policy if exists experiments_read on public.experiments;
drop policy if exists experiments_admin_write on public.experiments;
create policy experiments_read on public.experiments for select to authenticated
  using (is_published or public.is_admin());
create policy experiments_admin_write on public.experiments for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Child tables follow their experiment: readable when the experiment is published.
do $$
declare
  t text;
begin
  foreach t in array array['experiment_steps', 'simulations', 'code_examples']
  loop
    execute format('drop policy if exists %I_read on public.%I', t, t);
    execute format('drop policy if exists %I_admin_write on public.%I', t, t);
    execute format($p$create policy %I_read on public.%I for select to authenticated
      using (public.is_admin() or exists (select 1 from public.experiments e where e.id = experiment_id and e.is_published))$p$, t, t);
    execute format('create policy %I_admin_write on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t, t);
  end loop;
end;
$$;

-- experiment_attempts: students create and update their own attempts, and read their own.
drop policy if exists attempts_select_own on public.experiment_attempts;
drop policy if exists attempts_insert_own on public.experiment_attempts;
drop policy if exists attempts_update_own on public.experiment_attempts;
drop policy if exists attempts_admin_delete on public.experiment_attempts;
create policy attempts_select_own on public.experiment_attempts for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy attempts_insert_own on public.experiment_attempts for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from public.experiments e where e.id = experiment_id and e.is_published));
create policy attempts_update_own on public.experiment_attempts for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy attempts_admin_delete on public.experiment_attempts for delete to authenticated
  using (public.is_admin());

-- user_progress: read your own (admins read all). No client writes; the trigger maintains it.
drop policy if exists progress_select on public.user_progress;
create policy progress_select on public.user_progress for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- user_sessions: students log their own sessions.
drop policy if exists sessions_select on public.user_sessions;
drop policy if exists sessions_insert_own on public.user_sessions;
drop policy if exists sessions_update_own on public.user_sessions;
create policy sessions_select on public.user_sessions for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy sessions_insert_own on public.user_sessions for insert to authenticated
  with check (user_id = auth.uid());
create policy sessions_update_own on public.user_sessions for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
