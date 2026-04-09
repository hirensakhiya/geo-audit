-- GEO Audit database schema snapshot.
-- Migrations are the source of truth in supabase/migrations/.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.audit_results (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users(id) on delete cascade,
  url text not null,
  keyword text not null,
  brand_name text not null,
  overall_score smallint not null check (overall_score between 0 and 100),
  visibility_score smallint not null check (visibility_score between 0 and 100),
  result jsonb not null
);

create index if not exists audit_results_url_idx on public.audit_results (url);
create index if not exists audit_results_keyword_idx on public.audit_results (keyword);
create index if not exists audit_results_created_idx on public.audit_results (created_at desc);
create index if not exists audit_results_user_id_idx on public.audit_results (user_id);
create index if not exists audit_results_user_created_idx on public.audit_results (user_id, created_at desc);

alter table public.audit_results enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'audit_results'
      and policyname = 'Users insert own results'
  ) then
    create policy "Users insert own results"
      on public.audit_results
      for insert
      to authenticated
      with check (auth.uid() = user_id);
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'audit_results'
      and policyname = 'Users select own results'
  ) then
    create policy "Users select own results"
      on public.audit_results
      for select
      to authenticated
      using (auth.uid() = user_id);
  end if;
end
$$;
