-- Phase 7: admin statistics and activity. Both functions refuse anyone who is not an admin.
-- Safe to run more than once.

create or replace function public.admin_experiment_stats()
returns table (
  experiment_id uuid,
  experiment_number int,
  experiment_title text,
  published boolean,
  students_started bigint,
  students_completed bigint
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Only administrators can view these statistics' using errcode = '42501';
  end if;

  return query
    select
      e.id,
      e.number,
      e.title,
      e.is_published,
      count(p.user_id)::bigint,
      (count(p.user_id) filter (where p.status = 'completed'))::bigint
    from public.experiments e
    left join public.user_progress p on p.experiment_id = e.id
    group by e.id, e.number, e.title, e.is_published
    order by e.number;
end;
$$;

create or replace function public.admin_recent_activity(max_rows int default 50)
returns table (
  attempt_id uuid,
  student_name text,
  experiment_title text,
  activity_kind text,
  activity_status text,
  result text,
  attempted_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Only administrators can view student activity' using errcode = '42501';
  end if;

  return query
    select
      a.id,
      u.full_name,
      e.title,
      a.kind,
      a.status,
      a.result_status,
      a.created_at
    from public.experiment_attempts a
    join public.users u on u.id = a.user_id
    join public.experiments e on e.id = a.experiment_id
    order by a.created_at desc
    limit greatest(1, least(max_rows, 200));
end;
$$;
