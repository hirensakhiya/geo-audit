# Dependency Rules — GEO Audit

**ALWAYS use the context7 MCP server before adding any new package.**
This is a hard rule, not a suggestion.

---

## Why context7

context7 fetches current, version-accurate documentation directly from the library's
source. It prevents:

- Installing outdated API patterns (e.g., LangChain 0.1 patterns in a 0.3 codebase)
- Incompatible version pinning
- Using deprecated APIs that changed between versions

---

## Required workflow for every new package

### Step 1 — Resolve the library ID via context7

```
mcp__context7__resolve-library-id
  libraryName: "{package name}"
  query: "{what you need to accomplish}"
```

Pick the result with the highest benchmark score and High source reputation.

### Step 2 — Query the docs for the exact API you need

```
mcp__context7__query-docs
  libraryId: "{resolved ID}"
  query: "{specific feature or pattern you're implementing}"
```

Read the returned snippets. Confirm:

- The import path is correct for the resolved version
- The API shape matches what you're about to write
- No deprecation warnings in the docs

### Step 3 — Add to `package.json` at the project root

```json
{
  "dependencies": {
    "new-package": "^X.Y.Z"
  }
}
```

Install: `pnpm install`

### Step 4 — Use only the API patterns from context7 docs

If context7 returned a code snippet, model your implementation directly on it.
Do not invent or guess API shapes — the docs are authoritative.

---

## Package manager rules

| Layer      | Manager  | Lock file               | Install command |
| ---------- | -------- | ----------------------- | --------------- |
| All (Node) | **pnpm** | `pnpm-lock.yaml` (root) | `pnpm install`  |

- **Never use `npm install`** — this project uses pnpm. `npm install` generates a `package-lock.json` and bypasses the pnpm store.
- **Never use `yarn`** — this project uses pnpm.
- **Lock file `pnpm-lock.yaml` is always committed.** Never delete or gitignore it.
- The `.npmrc` at the project root is required for Next.js + pnpm compatibility — never delete it.
- There is no Python/backend layer — do not use `pip`, `uv`, or `pyproject.toml`.

### pnpm commands reference

```bash
pnpm install                  # install from pnpm-lock.yaml (CI / fresh checkout)
pnpm add {package}            # add to dependencies + update pnpm-lock.yaml
pnpm add -D {package}         # add to devDependencies
pnpm add {package}@{version}  # pin exact version
pnpm remove {package}         # uninstall + update lock file
pnpm dev                      # start dev server (next dev --turbopack)
pnpm build                    # production build
pnpm lint                     # run ESLint
pnpm test                     # run tests (vitest run)
pnpm test:watch               # run tests in watch mode
pnpm test:coverage            # run tests with V8 coverage report
pnpm format                   # run Prettier across the project
pnpm run supabase:link        # link CLI using SUPABASE_PROJECT_REF
pnpm run supabase:db:push     # push local migrations to linked project
pnpm run supabase:sync        # run link + db push in sequence
```

---

## Approved packages (already in use — no context7 needed for these)

### Dependencies

| Package                 | Version  | Purpose                          |
| ----------------------- | -------- | -------------------------------- |
| `next`                  | 15.1.8   | React framework (App Router)     |
| `react` / `react-dom`   | ^19.0.0  | UI library                       |
| `@reduxjs/toolkit`      | ^2.11.2  | State management + RTK Query     |
| `react-redux`           | ^9.2.0   | React bindings for Redux         |
| `@supabase/supabase-js` | ^2.102.0 | Supabase client (auth, DB)       |
| `@supabase/ssr`         | ^0.10.0  | Supabase SSR helpers for Next.js |
| `@google/genai`         | ^1.0.0   | Google Generative AI SDK         |

### DevDependencies

| Package                             | Version  | Purpose                                        |
| ----------------------------------- | -------- | ---------------------------------------------- |
| `tailwindcss`                       | ^3.4.1   | Utility CSS                                    |
| `typescript`                        | ^5       | Type safety                                    |
| `postcss`                           | ^8       | CSS processing (required by Tailwind)          |
| `autoprefixer`                      | ^10.4.27 | CSS vendor prefixes                            |
| `eslint`                            | ^9       | Linter                                         |
| `@eslint/eslintrc`                  | ^3       | Flat config compat helpers                     |
| `eslint-config-next`                | 15.1.8   | Next.js ESLint rules                           |
| `eslint-config-prettier`            | ^10.1.8  | Disable ESLint rules conflicting with Prettier |
| `prettier`                          | ^3.8.1   | Code formatter                                 |
| `@types/node`                       | ^25.5.2  | Node.js type definitions                       |
| `@types/react` / `@types/react-dom` | ^19      | React type definitions                         |
| `vitest`                            | ^4.1.3   | Test runner (replaces Jest)                    |
| `@vitest/coverage-v8`               | ^4.1.3   | V8-based coverage reports                      |
| `@vitejs/plugin-react`              | ^6.0.1   | JSX transform for Vitest                       |
| `@testing-library/react`            | ^16.3.2  | Component rendering + queries                  |
| `@testing-library/jest-dom`         | ^6.9.1   | DOM assertion matchers                         |
| `@testing-library/user-event`       | ^14.6.1  | Simulated user interactions                    |
| `jsdom`                             | ^29.0.2  | DOM environment for Node test runs             |
| `husky`                             | ^9.1.7   | Git hooks via `prepare` script                 |

For any package **not** in this list, run the context7 workflow above first.

---

## Dependency graph by concern

Maps every package to the architectural concern it owns, the files that import it,
and which sub-APIs are in active use. Use this before reaching for a new library —
the existing stack may already cover the need.

### UI framework — `next` + `react`

```
next/navigation    → useRouter (client-side navigation)
next/font/google   → Outfit font (app/layout.tsx)
next/image         → <Image> component (optimised images)
next/headers       → cookies() (server context)
next/server        → NextResponse (API route responses)
react              → useState, useEffect, createContext, useContext, ReactNode
```

Used across: all `components/`, all `app/` routes, `middleware.ts`.

### State management & data fetching — `@reduxjs/toolkit` + `react-redux`

```
@reduxjs/toolkit/query/react → createApi, fetchBaseQuery
react-redux                  → Provider
```

Active endpoints in `store/api/geoApi.ts`:

| Endpoint     | Type     | HTTP               | Cache tag                 |
| ------------ | -------- | ------------------ | ------------------------- |
| `runAudit`   | mutation | `POST /api/audit`  | invalidates `['History']` |
| `getHistory` | query    | `GET /api/history` | provides `['History']`    |

Store mounted in `store/index.ts`. Provider wrapped in `store/provider.tsx`.
Hooks used in: `components/audit/AuditForm.tsx`, `components/layout/Sidebar.tsx`.

### Auth & database — `@supabase/ssr` + `@supabase/supabase-js`

```
@supabase/ssr          → createBrowserClient (lib/supabase/client.ts)
                       → createServerClient  (lib/supabase/server.ts)
@supabase/supabase-js  → User type
```

| File                         | Client used           | Purpose                                 |
| ---------------------------- | --------------------- | --------------------------------------- |
| `lib/supabase/client.ts`     | `createBrowserClient` | Singleton for client components / hooks |
| `lib/supabase/server.ts`     | `createServerClient`  | Cookie-based server client              |
| `middleware.ts`              | server client         | Session refresh + `/dashboard` guard    |
| `hooks/useAuth.ts`           | browser client        | `onAuthStateChange` subscription        |
| `app/api/audit/route.ts`     | server client         | DB insert + auth check                  |
| `app/api/history/route.ts`   | server client         | DB select + auth check                  |
| `app/auth/callback/route.ts` | server client         | OAuth code exchange                     |

> `@supabase/auth-helpers-nextjs` is the deprecated predecessor — never add it.

### AI / audit engine — `@google/genai`

```
@google/genai → GoogleGenAI
```

Used exclusively in `lib/gemini-auditor.ts`. The four Gemini calls:

| Step          | Tool enabled   | Output                      |
| ------------- | -------------- | --------------------------- |
| 1a search     | `googleSearch` | raw text (brand visibility) |
| 1b visibility | none           | `VisibilityResult` JSON     |
| 2 audit       | `urlContext`   | `AuditResult` JSON          |
| 3 strategy    | none           | `StrategyResult` JSON       |

Model: `gemini-2.5-flash` (default) — overridable via `GEMINI_MODEL` env var.

### Styling — `tailwindcss` + `postcss` + `autoprefixer`

Never directly imported in `.ts`/`.tsx` files. Applied entirely through:

- Tailwind class strings in JSX (`className="bg-bg-base text-text-primary"`)
- CSS custom properties (`--color-*`, `--gradient-*`, `--radius-*`) defined in `theme/index.ts` and declared in `app/globals.css`
- Configuration in `tailwind.config.ts` (custom tokens, animations)

### Testing — `vitest` + `@testing-library/*` + `jsdom`

All tests live under `tests/`. Setup file: `tests/setup/vitest.setup.ts`.

- **`vitest`** — runner, globals (`describe`, `it`, `expect`, `vi`)
- **`@vitejs/plugin-react`** — JSX transform inside Vitest
- **`@vitest/coverage-v8`** — V8 coverage; run with `pnpm test:coverage`
- **`jsdom`** — browser DOM simulation (environment set in `vitest.config.ts`)
- **`@testing-library/react`** — `render`, `screen`, `waitFor`, `act`
- **`@testing-library/user-event`** — `userEvent.setup()` for realistic interaction
- **`@testing-library/jest-dom`** — `.toBeInTheDocument()`, `.toHaveValue()`, etc.

### Tooling — `eslint` + `prettier` + `husky`

- **`eslint` v9** flat config (`eslint.config.mjs`) — `eslint-config-next` + `eslint-config-prettier`
- **`@eslint/eslintrc`** — `FlatCompat` helper for legacy rule compat
- **`prettier`** — enforces `.prettierrc` (no semis, single quotes, trailing commas, 100 col)
- **`husky` v9** — git hook runner via `prepare` script (no `.huskyrc` file)
- **`typescript`** — strict mode, `noUncheckedIndexedAccess`, `noImplicitOverride`, target ES2022

---

## "Use X, not Y" rules

These decisions are already encoded in the codebase. Do not reverse them by adding alternatives.

| Concern              | Use this                                        | Do NOT add                                                                        |
| -------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------- |
| HTTP / data fetching | RTK Query (`fetchBaseQuery`)                    | `axios`, `react-query`, `@tanstack/react-query`, `swr`                            |
| Database access      | Supabase PostgREST via `@supabase/ssr`          | `prisma`, `drizzle-orm`, `pg`, `knex`                                             |
| Styling              | Tailwind utility classes + CSS variables        | `styled-components`, `emotion`, CSS Modules, `chakra-ui`, `radix-ui`, `shadcn/ui` |
| Date formatting      | Native `Date` + `Intl.DateTimeFormat`           | `date-fns`, `dayjs`, `moment`, `luxon`                                            |
| Test runner          | Vitest                                          | `jest`, `mocha`, `jasmine`                                                        |
| AI / LLM             | `@google/genai` (Gemini 2.5-flash)              | `openai`, `@anthropic-ai/sdk`, `langchain`, Vercel AI SDK (`ai`)                  |
| Global state         | Redux Toolkit + RTK Query                       | `zustand`, `jotai`, `recoil`, `valtio`, raw Context API for global state          |
| Auth                 | `@supabase/ssr`                                 | `next-auth`, `clerk`, `auth0`, `@supabase/auth-helpers-nextjs` (deprecated)       |
| Object utilities     | Native JS (`Object.keys`, `Array.from`, spread) | `lodash`, `ramda`, `underscore`                                                   |
| Schema validation    | TypeScript types + manual guards                | `zod`, `yup`, `joi` (evaluate only if public API surface warrants it)             |

---

## Version constraints and compatibility notes

| Package                                                   | Constraint                                                                          | Reason                                                                              |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `next`                                                    | Pinned exactly `15.1.8` (no `^`)                                                    | App Router + Turbopack stability; semver upgrade requires explicit testing          |
| `eslint-config-next`                                      | Must match `next` exactly (`15.1.8`)                                                | Lint rules are version-coupled to the Next.js release                               |
| `react` / `react-dom`                                     | `^19.0.0` (resolves `19.2.4`)                                                       | React 19 automatic JSX runtime; testing-library major versions must stay compatible |
| `@supabase/ssr`                                           | `^0.10.0`                                                                           | Stable cookie-based SSR auth pattern — do not downgrade to `auth-helpers-nextjs`    |
| `@google/genai`                                           | `^1.0.0` (resolves `1.48.0`)                                                        | Gemini 2.5-flash `googleSearch` + `urlContext` tool APIs                            |
| `@reduxjs/toolkit`                                        | `^2.11.2`                                                                           | RTK Query v2 API shape — incompatible with v1 patterns                              |
| `tailwindcss`                                             | `^3.4.1`                                                                            | Tailwind v3 config format; **not** v4 (different plugin + config structure)         |
| `vitest` / `@vitest/coverage-v8` / `@vitejs/plugin-react` | `^4.x`                                                                              | Keep these three in sync — mismatched majors break the test runner                  |
| `.npmrc` flags                                            | `shamefully-hoist=false` `auto-install-peers=true` `strict-peer-dependencies=false` | Required for Next.js 15 + pnpm compatibility; removing any flag may break installs  |
| `husky`                                                   | `^9.1.7`                                                                            | v9 uses the `prepare` script hook convention — no `.huskyrc` file                   |

---

## Packages deliberately absent

These are commonly suggested but not needed given the current stack:

| Package                        | Why absent                                                                             |
| ------------------------------ | -------------------------------------------------------------------------------------- |
| `axios`                        | RTK Query's `fetchBaseQuery` wraps `fetch` natively                                    |
| `zod`                          | Types come from Supabase-generated `types/database.ts` + hand-written interfaces       |
| `zustand` / `jotai`            | Redux + RTK Query already handles all global + async state                             |
| `prisma` / `drizzle`           | Supabase PostgREST API handles all DB access without an ORM                            |
| `date-fns` / `dayjs`           | Native `Date` + `Intl.DateTimeFormat` covers all current formatting via `lib/utils.ts` |
| `react-hook-form` / `formik`   | No complex forms exist yet; controlled `useState` is sufficient                        |
| `lodash` / `ramda`             | Native array/object methods cover all current utility needs                            |
| `react-icons` / `lucide-react` | Current icons are inline SVG; evaluate only when icon count grows significantly        |

Before adding any package from this list, confirm the native solution is genuinely insufficient
and document the reason in the PR.
