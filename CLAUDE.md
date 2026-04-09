# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## MCP Tools: code-review-graph

**IMPORTANT: This project has a knowledge graph. ALWAYS use the code-review-graph MCP tools BEFORE using Grep/Glob/Read to explore the codebase.** The graph is faster, cheaper (fewer tokens), and gives you structural context (callers, dependents, test coverage) that file scanning cannot.

| Tool                        | Use when                                               |
| --------------------------- | ------------------------------------------------------ |
| `detect_changes`            | Reviewing code changes — gives risk-scored analysis    |
| `get_review_context`        | Need source snippets for review — token-efficient      |
| `get_impact_radius`         | Understanding blast radius of a change                 |
| `get_affected_flows`        | Finding which execution paths are impacted             |
| `query_graph`               | Tracing callers, callees, imports, tests, dependencies |
| `semantic_search_nodes`     | Finding functions/classes by name or keyword           |
| `get_architecture_overview` | Understanding high-level codebase structure            |
| `refactor_tool`             | Planning renames, finding dead code                    |

Fall back to Grep/Glob/Read **only** when the graph doesn't cover what you need.

---

## Commands

```bash
pnpm dev               # start dev server (Next.js + Turbopack)
pnpm build             # production build
pnpm lint              # ESLint
pnpm typecheck         # TypeScript checks (no emit)
pnpm verify            # lint + typecheck + test + build
pnpm format            # Prettier (writes in-place)
pnpm test              # Vitest single run
pnpm test:watch        # Vitest watch mode
pnpm test:coverage     # Vitest with V8 coverage report

# Run a single test file
pnpm test tests/lib/utils.test.ts

# Run tests matching a name pattern
pnpm test -- --reporter=verbose -t "should return 401"

# Database
pnpm run supabase:link      # link CLI to SUPABASE_PROJECT_REF
pnpm run supabase:db:push   # push migrations to linked project
pnpm run supabase:sync      # link + push in one step
```

---

## Architecture

GEO Audit evaluates brand visibility in AI-generated search responses and produces a GEO (Generative Engine Optimization) improvement strategy. Users sign in via Google OAuth, submit a keyword + brand + URL, and receive a structured audit.

### Request Flow

```
Landing page (/) → Google OAuth → /auth/callback → /dashboard
Dashboard → useRunAuditMutation (RTK Query) → POST /api/audit
  → lib/gemini-auditor.ts:runFullGeoAudit()
      Step 1a: Gemini + googleSearch tool     → raw visibility text
      Step 1b: Gemini text-only               → VisibilityResult JSON
      Step 2:  Gemini + urlContext tool       → AuditResult JSON
      Step 3:  Gemini text-only               → StrategyResult JSON
  → Supabase insert (non-blocking fire-and-forget)
  → JSON response → Dashboard tabs (Visibility / Audit / Strategy)
History sidebar → useGetHistoryQuery (RTK Query) → GET /api/history → Supabase select
```

### Layer Boundaries (strictly enforced — see `.claude/rules/architecture.md`)

```
app/          → may import everything below
components/   → store/, hooks/, lib/utils, types — no direct fetch()
store/        → types only
hooks/        → store/, lib/supabase/client, types
context/      → theme/, types
lib/          → types, prompts — no store/components/hooks
prompts/      → types only — no lib/ (prevents circular dep with gemini-auditor)
types/        → nothing from this project
```

Two Supabase clients exist for a reason — **never mix them**:

- `lib/supabase/client.ts` — browser client, for `hooks/` and client components only
- `lib/supabase/server.ts` — server client (reads cookies), for API routes and middleware only

### State Management

- **RTK Query** is the only client-side data-fetching mechanism. Components never call `fetch()` directly.
- Single API slice: `store/api/geoApi.ts` — `runAudit` mutation (invalidates `['History']`), `getHistory` query (provides `['History']`).
- Local UI state: `useState`. Auth state: `useAuth()` from `hooks/useAuth.ts`. Theme: `useTheme()` from `context/ThemeContext.tsx`.

### Key Files

| File                          | Role                                                                  |
| ----------------------------- | --------------------------------------------------------------------- |
| `lib/gemini-auditor.ts`       | Four-step Gemini pipeline orchestration                               |
| `app/api/audit/route.ts`      | Canonical API route: parse → validate → auth → AI → persist → respond |
| `app/api/history/route.ts`    | Canonical read-only route: auth → query → respond                     |
| `store/api/geoApi.ts`         | RTK Query endpoints + cache tag contract                              |
| `theme/index.ts`              | All color tokens (`AppTheme`, `darkTheme`, `themeToCssVars`)          |
| `types/common.ts`             | Shared types: `AuditError`, `AuditErrorCode`, `AuditRequest`          |
| `types/database.ts`           | TypeScript mirror of the `audit_results` Supabase schema              |
| `prompts/*.ts`                | Pure prompt builder functions — one file per Gemini step              |
| `tests/setup/vitest.setup.ts` | Global guards that block unmocked Gemini/Supabase/fetch calls         |

---

## Reusable APIs

### `lib/utils.ts`

| Function                      | Notes                                                                        |
| ----------------------------- | ---------------------------------------------------------------------------- |
| `cn(...classes)`              | Conditional class merger — filters falsy values, joins with space            |
| `normaliseUrl(raw)`           | Prepends `https://` if no protocol present                                   |
| `extractHostname(url)`        | Returns hostname; original string on parse failure (no throw)                |
| `formatShortDate(dateString)` | Returns `"Jan 5"` format via `Intl`                                          |
| `scoreColorClass(score)`      | Returns Tailwind class: `text-score-high/medium/low/critical`                |
| `scoreColor(score)`           | Returns CSS var string for SVG/`style` props: `var(--color-score-high)` etc. |

Score thresholds (canonical — never redefine inline): `≥75 → high`, `≥50 → medium`, `≥25 → low`, `<25 → critical`

### Hooks (`@/hooks`)

| Hook              | Returns                                                                | Gotcha                                                                                    |
| ----------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `useAuth()`       | `{ user: User\|null, loading: boolean, signOut: () => Promise<void> }` | `signOut()` uses `window.location.href = '/'` — full reload, not `router.push`            |
| `useWindowSize()` | `{ width: number, height: number }`                                    | SSR default: `1200×800` — first render always returns these; logic must be hydration-safe |

### RTK Query Hooks (import from `@/store`)

| Hook                  | Signature                                | Cache tag                                        |
| --------------------- | ---------------------------------------- | ------------------------------------------------ |
| `useRunAuditMutation` | `[runAudit, { isLoading, error, data }]` | invalidates `['History']` on success             |
| `useGetHistoryQuery`  | `(void \| { limit?: number })`           | provides `['History']`; default limit 20, max 50 |

### `components/ui/` Primitives

`Button` (variants: primary/ghost/outline/white, sizes: sm/md/lg) · `Badge` (variants: accent/success/warning/danger/neutral) · `Card` + `CardHeader` + `CardBody` · `ScoreRing` (animated SVG gauge, props: score/size/strokeWidth/label/delay) · `LoadingSpinner` (sizes: sm/md/lg)

All primitives: named exports, extend native HTML attributes, spread `{...props}`, accept `className` for overrides.

### `lib/gemini-auditor.ts`

`runFullGeoAudit(url, keyword, brandName): Promise<FullAuditResult>` — retries up to 3× with delays `[1000, 2000]ms` + ≤250ms jitter; maps Gemini HTTP errors to typed `AuditErrorCode` values.

---

## Non-Obvious Conventions

- **Audit rows are immutable** — RLS has INSERT + SELECT only; no UPDATE/DELETE policies. Results are append-only logs.
- **Typed routes are disabled** — `typedRoutes` is not configured in `next.config.ts` to keep Turbopack-compatible config on the current Next.js version.
- **`console.log` is stripped in production** — `next.config.ts` removes it at build time; only `console.warn`/`error` survive.
- **Theme CSS vars are runtime-applied** — `app/globals.css` values are fallbacks only; `ThemeContext` overrides them on mount via `themeToCssVars()`.
- **Test env vars are auto-set** in `vitest.setup.ts` (`NEXT_PUBLIC_SUPABASE_URL`, `GEMINI_API_KEY`, etc.) — don't set them again in individual test files.
- **`next/image`, `next/font/google`, `next/router`, `next/link` are globally mocked** in `vitest.setup.ts` — don't re-mock per file.

---

## Slash Commands

Invoke these with `/command-name [args]`. Defined in `.claude/commands/`.

| Command            | Argument hint                         | What it does                                                                           |
| ------------------ | ------------------------------------- | -------------------------------------------------------------------------------------- |
| `/run-tests`       | `[<file-or-dir>] [--coverage]`        | Run suite, scaffold missing tests, fix stale tests — follows `testing.md` patterns     |
| `/code-review`     | `[--staged \| --file <path>]`         | Senior-engineer review against all project rules using code-review-graph MCP           |
| `/security-review` | `[--staged \| --file <path>]`         | 9-step security audit (auth gates, prompt injection, env vars, RLS, error leakage)     |
| `/search`          | `<query> [--code \| --docs \| --web]` | Smart search — routes to code-review-graph, context7, Grep, or WebSearch automatically |

## Installed Skills

Activated via the `supabase` and `supabase-postgres-best-practices` skill names. Trigger automatically when working with Supabase products (Auth, DB, Edge Functions, Storage, Realtime) or writing/reviewing Postgres queries and schema designs.

---

## Detailed Rules

All coding standards live in `.claude/rules/`:

| File                  | Covers                                                                                |
| --------------------- | ------------------------------------------------------------------------------------- |
| `architecture.md`     | Folder map, import layer rules, file-size limits (≤300 lines target, >400 hard limit) |
| `api-routes.md`       | Route structure, auth order, error shapes, HTTP status codes                          |
| `components.md`       | Named exports, `cn()`, variants, `useWindowSize` for responsive layout                |
| `theming.md`          | CSS variable chain, no hardcoded hex values, adding new tokens (3-file change)        |
| `testing.md`          | Mock hoisting pattern, `vi.hoisted()`, Supabase chain mocking, async patterns         |
| `security.md`         | Auth gate order, prompt injection validation, error leakage, RLS defense-in-depth     |
| `state-management.md` | RTK Query tag contract, no extra Redux slices, `useAuth()` usage                      |
| `typescript-style.md` | `import type`, no `any`, `prefer-const`, Prettier settings                            |
| `dependencies.md`     | context7 workflow before adding packages, approved packages, "use X not Y" decisions  |
| `supabase.md`         | Client usage rules, `getUser()` vs `getSession()`, query conventions                  |
| `workflow.md`         | Agent/skill/command registry, MCP server registry, calling conventions                |
