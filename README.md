# GEO Audit

GEO Audit is a Next.js application that evaluates how visible a brand is in AI-driven search responses and produces a GEO (Generative Engine Optimization) improvement strategy.

## What It Does

1. Authenticates users with Supabase OAuth (Google).
2. Accepts `keyword`, `brandName`, and `url` from the dashboard.
3. Runs a 3-step Gemini pipeline:
   - search discovery,
   - visibility extraction,
   - on-site GEO audit + strategy synthesis.
4. Returns structured results to the dashboard UI (visibility, audit, strategy tabs).
5. Persists each completed audit in Supabase (`audit_results`) for history retrieval.

## Tech Stack

- Framework: Next.js 15 (App Router), React 19, TypeScript
- Styling: Tailwind CSS + theme tokens via CSS variables
- State/Data: Redux Toolkit + RTK Query
- Auth/DB: Supabase (`@supabase/ssr`, `@supabase/supabase-js`)
- AI: Google Gemini via `@google/genai`
- Testing: Vitest + Testing Library

## App Routes and APIs

- `/` (`app/page.tsx`): landing page + OAuth sign-in entry.
- `/dashboard` (`app/dashboard/page.tsx`): audit form, results, and history-driven navigation.
- `/api/audit` (`app/api/audit/route.ts`): validates input, requires auth, runs full GEO audit, stores result.
- `/api/history` (`app/api/history/route.ts`): returns authenticated user's recent audits.
- `/auth/callback` (`app/auth/callback/route.ts`): exchanges OAuth code for session and redirects to dashboard.
- `middleware.ts`: redirects signed-in users away from `/` and protects `/dashboard/*`.

## Architecture Flow

1. User signs in on landing page.
2. Middleware and Supabase session cookies gate access to protected routes.
3. Dashboard uses RTK Query hooks:
   - `useRunAuditMutation` for `/api/audit`
   - `useGetHistoryQuery` for `/api/history`
4. `/api/audit` executes `runFullGeoAudit` in `lib/gemini-auditor.ts`:
   - Step 1a: Gemini + Google Search tool (text result)
   - Step 1b: Gemini JSON conversion to visibility payload
   - Step 2: Gemini + URL context tool for GEO page audit
   - Step 3: Gemini strategy generation from visibility + audit
5. API attempts to persist the result in Supabase (`audit_results`) and responds with JSON payload.
6. UI renders results in tabbed sections and invalidates history cache automatically.

## Project Organization

```txt
app/                  App Router pages, layouts, route handlers
components/           UI sections (landing, dashboard shell, audit views, primitives)
context/              React context providers (theme)
hooks/                Client hooks (auth, window size)
lib/                  Supabase integration, Gemini audit orchestration, utilities
prompts/              Prompt builders for Gemini pipeline
store/                Redux store and RTK Query API slices
scripts/              Cross-platform automation scripts for local workflows
supabase/migrations/  Ordered Supabase migrations (source of truth)
supabase/schema.sql   Schema snapshot for quick reference
tests/                Unit/integration-style tests for app, APIs, hooks, and libs
theme/                Theme token source of truth
types/                Shared TypeScript domain and API types
```

## Local Setup

### Prerequisites

- Node.js
- pnpm
- Supabase project (URL + publishable key)
- Gemini API key

### Install and Configure

```bash
pnpm install
cp .env.example .env.local
```

Update `.env.local` with real values:

```env
GEMINI_API_KEY=your-gemini-key
GEMINI_MODEL=gemini-2.5-flash
NEXT_PUBLIC_SUPABASE_URL=https://your_project_ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=your-supabase-publishable-key
SUPABASE_PROJECT_REF=your_project_ref
```

Apply database migrations (safe path):

```bash
pnpm run supabase:sync

# Optional: run steps individually
pnpm run supabase:link
pnpm run supabase:db:push
```

Start the app:

```bash
pnpm dev
```

Open `http://localhost:3000`.

## Scripts

- `pnpm dev`: run local dev server (Turbopack)
- `pnpm build`: create production build
- `pnpm start`: start production server
- `pnpm run supabase:link`: link local CLI to `SUPABASE_PROJECT_REF`
- `pnpm run supabase:db:push`: apply migrations to linked project
- `pnpm run supabase:sync`: run link + db push in sequence
- `pnpm lint`: run ESLint
- `pnpm typecheck`: run TypeScript checks (`tsc --noEmit`)
- `pnpm format`: run Prettier on repository
- `pnpm verify`: run lint + typecheck + tests + build
- `pnpm test`: run Vitest once
- `pnpm test:watch`: run Vitest in watch mode
- `pnpm test:coverage`: run Vitest with coverage

## Pre-Merge Verification

Before opening or merging a PR, run:

```bash
pnpm verify
```

## Coding Standards

For coding standards and maintainability policy (including LOC thresholds and modularization rules),
see [CONTRIBUTING.md](CONTRIBUTING.md).

## Database and Auth Notes

- Table: `public.audit_results`
- Key columns: `url`, `keyword`, `brand_name`, `overall_score`, `visibility_score`, `result (jsonb)`, `user_id`
- RLS is enabled.
- Policies enforce that authenticated users can insert/select only rows where `auth.uid() = user_id`.

## Testing Notes

- Test setup blocks unmocked external calls to:
  - `fetch`
  - `@google/genai`
  - `@supabase/ssr`
- This keeps tests deterministic and prevents accidental real network/API usage.
