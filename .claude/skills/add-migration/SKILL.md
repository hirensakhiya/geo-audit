---
name: add-migration
description: Scaffold a Supabase database migration for GEO Audit — generates the SQL file with RLS policies, updates types/database.ts, and runs the migration via pnpm scripts. Use when the user asks to add a new table, add columns, create indexes, or change the database schema.
argument-hint: <description> [--new-table <TableName>] [--add-column <table> <column> <type>] [--dry-run]
allowed-tools:
  - Read
  - Grep
  - Glob
  - Write
  - Edit
  - Bash(pnpm:*)
  - mcp__supabase__list_migrations
  - mcp__supabase__list_tables
  - mcp__supabase__apply_migration
  - mcp__supabase__generate_typescript_types
  - mcp__supabase__execute_sql
  - mcp__supabase__get_advisors
---

# add-migration — GEO Audit Database Migration Scaffolder

Arguments: $ARGUMENTS

Parse $ARGUMENTS:

- First arg: human-readable description, e.g. `add-saved-searches-table` — becomes the migration filename suffix
- `--new-table <TableName>`: scaffold a full CREATE TABLE migration with RLS
- `--add-column <table> <column> <type>`: scaffold an ALTER TABLE ADD COLUMN migration
- `--dry-run`: generate the SQL but do not apply it

---

## Step 1 — Inspect current schema state (parallel)

Read simultaneously:

- `supabase/schema.sql` — snapshot of existing tables, indexes, RLS policies
- `types/database.ts` — current TypeScript mirror of the schema

Also run:

```
mcp__supabase__list_migrations  → see existing migration history
mcp__supabase__list_tables      → see live table state
```

From these, identify:

- Existing table names, column names, and types to avoid conflicts
- The naming convention: snake_case tables and columns, `user_id uuid references auth.users(id)` pattern
- The timestamp prefix format for migration files (if using Supabase CLI migrations directory)

---

## Step 2 — Determine migration file location

Check if `supabase/migrations/` exists:

- If yes: create file as `supabase/migrations/<timestamp>_<description>.sql` where timestamp is `YYYYMMDDHHMMSS` (use current date/time)
- If no: create file as `supabase/schema-<description>.sql` and update `supabase/schema.sql` as well

---

## Step 3 — Scaffold the SQL migration

### Template A — New table (`--new-table <TableName>`)

Replace `<table_name>` (snake_case), `<TableName>` (PascalCase), and columns as needed.

```sql
-- Migration: add <table_name> table
-- Description: <human description from args>

create table if not exists public.<table_name> (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users(id) on delete cascade,
  -- TODO: add domain-specific columns here
  -- e.g. name text not null,
  --      score smallint not null check (score between 0 and 100),
  --      data jsonb not null
);

-- Indexes — always index user_id and created_at for list queries
create index if not exists <table_name>_user_id_idx
  on public.<table_name> (user_id);

create index if not exists <table_name>_created_idx
  on public.<table_name> (created_at desc);

create index if not exists <table_name>_user_created_idx
  on public.<table_name> (user_id, created_at desc);

-- Row Level Security
alter table public.<table_name> enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = '<table_name>'
      and policyname = 'Users insert own <table_name>'
  ) then
    create policy "Users insert own <table_name>"
      on public.<table_name>
      for insert
      to authenticated
      with check (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = '<table_name>'
      and policyname = 'Users select own <table_name>'
  ) then
    create policy "Users select own <table_name>"
      on public.<table_name>
      for select
      to authenticated
      using (auth.uid() = user_id);
  end if;

  -- Add update/delete policies only if the feature requires them:
  -- create policy "Users update own <table_name>" on public.<table_name>
  --   for update to authenticated using (auth.uid() = user_id);
  -- create policy "Users delete own <table_name>" on public.<table_name>
  --   for delete to authenticated using (auth.uid() = user_id);
end
$$;
```

### Template B — Add column (`--add-column <table> <column> <type>`)

```sql
-- Migration: add <column> to <table>
-- Description: <human description from args>

alter table public.<table>
  add column if not exists <column> <type> not null default <default_value>;

-- Add index if this column will be used in WHERE or ORDER BY clauses:
-- create index if not exists <table>_<column>_idx on public.<table> (<column>);
```

### Template C — Generic schema change

For anything else (DROP COLUMN, CREATE INDEX, ALTER TYPE, etc.) write the SQL directly, wrapping in `if not exists` / `if exists` checks to make migrations idempotent:

```sql
-- Migration: <description>

-- Always use idempotent DDL (IF NOT EXISTS / IF EXISTS)
-- Never DROP without a confirmed backup plan
-- Never run UPDATE on large tables without a LIMIT or batching strategy
```

### Schema conventions to enforce

- All tables: `id uuid primary key default gen_random_uuid()`
- All tables: `created_at timestamptz not null default now()`
- Tables with user data: `user_id uuid not null references auth.users(id) on delete cascade`
- Text columns that are required: `not null` constraint
- Score/percentage columns: `smallint not null check (<col> between 0 and 100)`
- JSON columns: `jsonb not null`
- Always `enable row level security` on new tables
- RLS policy names: `"Users <action> own <table_name>"` pattern
- Always wrap policy creation in `do $$ begin if not exists ... end $$` for idempotency
- Always create compound index `(user_id, created_at desc)` for user-scoped list queries

---

## Step 4 — Apply the migration (skip when `--dry-run`)

Use the MCP tool to apply:

```
mcp__supabase__apply_migration
  name: "<description>"
  query: "<full SQL from Step 3>"
```

If the MCP tool fails or is unavailable, instruct the user to run:

```bash
pnpm run supabase:db:push
```

After applying, run:

```
mcp__supabase__execute_sql
  query: "select tablename, policyname from pg_policies where schemaname = 'public' order by tablename, policyname"
```

to verify the RLS policies were created correctly.

---

## Step 5 — Update TypeScript types

### Option A — Use MCP to regenerate (preferred)

```
mcp__supabase__generate_typescript_types
```

Take the output and update `types/database.ts` with the new table's Row, Insert, and Update interfaces.

### Option B — Manual update

Open `types/database.ts` and add the new table interface following the existing `audit_results` pattern:

```typescript
export interface Database {
  public: {
    Tables: {
      audit_results: {
        Row: { /* existing */ }
        Insert: { /* existing */ }
        Update: { /* existing */ }
      }
      // ADD NEW TABLE HERE:
      <table_name>: {
        Row: {
          id: string
          created_at: string
          user_id: string
          // ... domain columns
        }
        Insert: {
          id?: string
          created_at?: string
          user_id: string
          // ... domain columns (required ones without ?)
        }
        Update: {
          id?: string
          created_at?: string
          user_id?: string
          // ... all columns optional for partial updates
        }
      }
    }
  }
}
```

---

## Step 6 — Update supabase/schema.sql snapshot

The `supabase/schema.sql` file is a human-readable snapshot (not the migration source of truth). Append the new DDL to keep it in sync:

```sql
-- Appended by migration: <timestamp>_<description>.sql
<full SQL from Step 3>
```

---

## Step 7 — Run advisors (optional, recommended for new tables)

```
mcp__supabase__get_advisors
  type: "security"
```

Review any RLS warnings for the new table. All new tables must pass the "RLS disabled on table" check.

---

## Step 8 — Validate and print summary

After completing:

1. Confirm the migration file exists in `supabase/migrations/` (or `supabase/`)
2. Confirm `types/database.ts` has been updated with the new table
3. Confirm `supabase/schema.sql` snapshot includes the new DDL
4. Remind the developer: "If you add a new query to `app/api/`, ensure `.select()` lists explicit columns — never `.select('*')`"

Print:

- Migration file path created
- Tables/columns added
- RLS policies created
- TypeScript types updated (Row, Insert, Update interfaces)
- Next step: if a new table was added, prompt the developer to add the corresponding API route and RTK Query endpoint via `/add-api-route`
