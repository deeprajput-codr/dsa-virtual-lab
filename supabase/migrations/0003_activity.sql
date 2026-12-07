-- Phase 6: record what kind of activity each attempt is.
-- Safe to run more than once.

alter table public.experiment_attempts
  add column if not exists kind text not null default 'simulation'
  check (kind in ('simulation', 'code'));

create index if not exists experiment_attempts_kind_idx on public.experiment_attempts (user_id, kind, created_at desc);
