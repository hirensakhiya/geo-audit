-- Safe hardening migration for existing data.
-- Clamp out-of-range scores before validating constraints.

update public.audit_results
set
  overall_score = greatest(0, least(overall_score, 100)),
  visibility_score = greatest(0, least(visibility_score, 100))
where overall_score not between 0 and 100
   or visibility_score not between 0 and 100;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'audit_results_overall_score_range'
  ) then
    alter table public.audit_results
      add constraint audit_results_overall_score_range
      check (overall_score between 0 and 100) not valid;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'audit_results_visibility_score_range'
  ) then
    alter table public.audit_results
      add constraint audit_results_visibility_score_range
      check (visibility_score between 0 and 100) not valid;
  end if;
end
$$;

do $$
begin
  if exists (
    select 1
    from pg_constraint
    where conname = 'audit_results_overall_score_range'
      and convalidated = false
  ) then
    alter table public.audit_results
      validate constraint audit_results_overall_score_range;
  end if;

  if exists (
    select 1
    from pg_constraint
    where conname = 'audit_results_visibility_score_range'
      and convalidated = false
  ) then
    alter table public.audit_results
      validate constraint audit_results_visibility_score_range;
  end if;
end
$$;

create index if not exists audit_results_user_created_idx
  on public.audit_results (user_id, created_at desc);
