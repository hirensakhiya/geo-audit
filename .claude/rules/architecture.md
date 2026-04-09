# Architecture Rules — GEO Audit

This file is the canonical reference for project structure and module conventions.
Read this before adding files, folders, or imports.

---

## Folder Map

| Directory     | Purpose                                                                      |
| ------------- | ---------------------------------------------------------------------------- |
| `app/`        | Next.js App Router — pages, layouts, API routes, auth callback               |
| `components/` | React components grouped by domain                                           |
| `lib/`        | Pure utilities and service clients (no React, no Redux)                      |
| `store/`      | Redux store configuration and RTK Query API slice                            |
| `scripts/`    | Cross-platform shell scripts for repeatable local/CI workflows               |
| `hooks/`      | Client-side custom React hooks                                               |
| `context/`    | React Context providers                                                      |
| `types/`      | TypeScript type and interface declarations only — no runtime code            |
| `theme/`      | Design token definitions (`AppTheme`, `darkTheme`, `themeToCssVars`)         |
| `prompts/`    | Gemini prompt builder functions — pure `(params) => string`, no side effects |
| `supabase/`   | SQL schema migrations only — no application code                             |
| `tests/`      | Vitest tests mirroring the source directory structure                        |
| `public/`     | Static assets served as-is                                                   |

---

## Module Dependency Rules

Layers are ordered from top (most dependent) to bottom (least dependent).
**A layer may only import from layers below it.**

```
┌─────────────────────────────────────────────────────┐
│  App Layer (app/*)                                  │
│  Pages, API routes, layouts, middleware             │
│  → lib/*, store/, hooks/, context/, types, prompts  │
├─────────────────────────────────────────────────────┤
│  Component Layer (components/*)                     │
│  React components — domain + UI                     │
│  → store/, hooks/, lib/utils, types, components/ui  │
├─────────────────────────────────────────────────────┤
│  Store Layer (store/*)                              │
│  Redux + RTK Query                                  │
│  → types only                                       │
├─────────────────────────────────────────────────────┤
│  Hooks Layer (hooks/*)                              │
│  Client-side React hooks                            │
│  → store/, lib/supabase/client, types               │
├─────────────────────────────────────────────────────┤
│  Context Layer (context/*)                          │
│  React Context providers                            │
│  → theme/index, types                               │
├─────────────────────────────────────────────────────┤
│  Lib Layer (lib/*)                                  │
│  Service clients, utilities, orchestration          │
│  → types, prompts                                   │
├─────────────────────────────────────────────────────┤
│  Prompts Layer (prompts/*)                          │
│  Gemini prompt builders                             │
│  → types only                                       │
├─────────────────────────────────────────────────────┤
│  Types Layer (types/*)                              │
│  Leaf node — imports nothing from this project      │
└─────────────────────────────────────────────────────┘
```

### Forbidden imports — enforce these strictly

| From                    | Must never import                                    |
| ----------------------- | ---------------------------------------------------- |
| `lib/`                  | `store/`, `components/`, `hooks/`                    |
| `prompts/`              | `lib/` (prevents circular dep with `gemini-auditor`) |
| `store/`                | `components/`, `lib/gemini-auditor`, `hooks/`        |
| `types/`                | Anything from this project                           |
| API routes (`app/api/`) | `store/` (server/client boundary violation)          |
| `components/`           | Direct `fetch()` calls — use RTK Query hooks instead |

---

## Supabase Client Rules

Two clients exist for a reason — mixing them causes silent auth bugs.

| Client         | File                     | Use in                                              |
| -------------- | ------------------------ | --------------------------------------------------- |
| Browser client | `lib/supabase/client.ts` | Client components, `hooks/` only                    |
| Server client  | `lib/supabase/server.ts` | API routes, `middleware.ts`, Server Components only |

- Never use `lib/supabase/client.ts` in API routes or middleware.
- Never use `lib/supabase/server.ts` in client components or hooks.
- The server client reads cookies via `await cookies()` — it requires a request context.

---

## Component Organization Rules

```
components/
├── ui/          Stateless, purely presentational
├── audit/       Audit feature domain components
├── landing/     Landing page components
└── layout/      App shell, sidebar, mobile chrome
```

**`components/ui/`**

- No data fetching, no store access, no business logic.
- Receives all data via props.
- Includes: `Button`, `Card`, `Badge`, `ScoreRing`, `LoadingSpinner`.
- Exported via barrel: `components/ui/index.ts`.

**`components/audit/`**

- May use RTK Query hooks (`useRunAuditMutation`, `useGetHistoryQuery`).
- Includes form, results tabs, category cards.

**`components/landing/`**

- No store access.
- Uses Supabase browser client directly for OAuth sign-in only.

**`components/layout/`**

- May use `useAuth()` and `useGetHistoryQuery()`.
- Manages app shell, sidebar history list, mobile drawer.

---

## File Size and Modularization Rules

This architecture enforces maintainability thresholds for controllable repository-authored code files
(source + tests under `app/`, `components/`, `lib/`, `hooks/`, `store/`, `context/`, `theme/`,
`prompts/`, `types/`, `tests/`).

Exclude generated/non-author-controlled artifacts such as lockfiles and build/VCS outputs
(`pnpm-lock.yaml`, `.next/`, coverage output, `.git/` internals).

- **Target:** `<=300` lines per file.
- **Soft warning:** `301-400` lines requires modularization review and rationale in change/PR notes.
- **Hard limit:** `>400` lines requires split/refactor unless an explicit exception is documented.

Preferred decomposition patterns:

- Split UI into focused subcomponents when one component handles multiple concerns.
- Extract repeated UI fragments into reusable components under `components/ui` or feature folders.
- Move non-UI logic to hooks (`hooks/`) or pure modules (`lib/`).
- Preserve layer boundaries from this document while extracting code.

Exception note (required if file remains `>400` lines):

1. Why split is not practical now.
2. Planned follow-up refactor task.
3. Maintenance risk acknowledgment.

---

## Routing & Middleware Conventions

- All route segments live under `app/` only — never create routes elsewhere.
- API routes follow the pattern `app/api/[resource]/route.ts`.
  - Must export `export const dynamic = 'force-dynamic'`
  - Set `export const maxDuration = 120` for long-running endpoints (Gemini calls)
- `middleware.ts` handles route protection and Supabase cookie synchronization only — no business logic.
- `app/dashboard/` is always protected. Middleware redirects unauthenticated users to `/`.
- Typed routes are enabled (`experimental.typedRoutes`). Use typed path strings, not raw string literals.

---

## State Management Rules

- **RTK Query is the only data-fetching mechanism on the client side.** Components must not call `fetch()` directly.
- The single API slice lives at `store/api/geoApi.ts`.
- Cache tag contract:
  - `runAuditMutation` → invalidates `['History']` on success
  - `getHistoryQuery` → provides tag `['History']`
- Import typed hooks from `store/index.ts`:
  - `RootState` for `useSelector` typing
  - `AppDispatch` for `useDispatch` typing
- Do not add additional Redux slices unless state cannot be expressed as server state (RTK Query).

---

## Theming Rules

- All colors must use Tailwind classes backed by CSS variables: `bg-bg-base`, `text-text-primary`, `border-border`, etc.
- **Never hardcode hex, rgb, or hsl values in components.**
- Adding a new color token requires changes in three places:
  1. `AppTheme` interface in `theme/index.ts`
  2. `darkTheme` object in `theme/index.ts`
  3. `theme.extend.colors` in `tailwind.config.ts`
- `useTheme()` is for reading/switching the active theme name. CSS variables applied to `:root` are the runtime source of truth.
- Score colors follow the existing `score-high / score-medium / score-low / score-critical` scale.

---

## TypeScript Rules

- All shared types live in `types/` — this is the leaf layer and imports nothing from the project.
- Always import types from the barrel: `import type { ... } from '@/types'`
- `types/database.ts` mirrors the Supabase `audit_results` schema. Update it when running new migrations.
- `noUncheckedIndexedAccess` is enabled — always guard array/record accesses.
- Do not use `any`. If a third-party type is missing, use `unknown` and narrow it.

---

## Testing Rules

- Test file location mirrors source: `lib/utils.ts` → `tests/lib/utils.test.ts`
- `tests/setup/vitest.setup.ts` installs global guards that throw if Gemini, Supabase, or `fetch` are called without mocking. This is intentional — never remove these guards.
- Mock external calls with `vi.mock()` at the top of each test file, or via module-level stubs.
- Use `@testing-library/react` + `@testing-library/user-event` for component tests.
- Use plain Vitest (`describe` / `it` / `expect`) for `lib/` and `prompts/` unit tests.
- No real network calls in tests under any circumstances.

---

## Prompt Builder Rules

- Each Gemini pipeline step has exactly one file in `prompts/`:

  | Step                 | File                          |
  | -------------------- | ----------------------------- |
  | 1a — Keyword search  | `prompts/searchPrompt.ts`     |
  | 1b — Visibility JSON | `prompts/visibilityPrompt.ts` |
  | 2 — Site audit       | `prompts/auditPrompt.ts`      |
  | 3 — Strategy         | `prompts/strategyPrompt.ts`   |

- Prompt functions are pure: `(params: ...) => string`. No imports from `lib/`, no side effects.
- JSON schemas embedded in prompt text must stay in sync with the corresponding types in `types/`.
- `buildStrategyPrompt` takes typed `VisibilityResult` and `AuditResult` objects — do not destructure to raw strings before passing.

---

## Environment Variable Rules

| Variable                                       | Scope       | Rule                                                         |
| ---------------------------------------------- | ----------- | ------------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`                     | Public      | Safe in client components and browser Supabase client        |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` | Public      | Safe in client components                                    |
| `SUPABASE_PROJECT_REF`                         | Local CLI   | Used by Supabase CLI workflow scripts; never `NEXT_PUBLIC_*` |
| `GEMINI_API_KEY`                               | Server-only | Never reference in client components or `NEXT_PUBLIC_*`      |
| `GEMINI_MODEL`                                 | Server-only | Optional override; default `gemini-2.5-flash`                |

- Never add `NEXT_PUBLIC_` prefix to secrets.
- `.env.example` must be kept in sync with all required variables.
- Use `pnpm run supabase:link`, `pnpm run supabase:db:push`, or `pnpm run supabase:sync` for migration/link workflows.

---

## Gemini Audit Pipeline

The four-step pipeline in `lib/gemini-auditor.ts` runs in sequence:

```
Step 1a  buildSearchPrompt        → Gemini (googleSearch tool)  → raw text
Step 1b  buildVisibilityJsonPrompt → Gemini (text-only)          → VisibilityResult JSON
Step 2   buildAuditPrompt         → Gemini (urlContext tool)     → AuditResult JSON
Step 3   buildStrategyPrompt      → Gemini (text-only)           → StrategyResult JSON
```

- Each step uses `extractJson()` to strip Gemini citation markers `[1]` and fix trailing commas.
- Temperature: 0.1 for deterministic steps (search → JSON, audit), 0.3 for creative steps (strategy).
- Model: `gemini-2.5-flash` by default; overridable via `GEMINI_MODEL` env var.
- All Gemini calls are server-side only (API route). Never call `@google/genai` from client components.
