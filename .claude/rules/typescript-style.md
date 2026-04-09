# TypeScript & Code Style

Applies to every `.ts` and `.tsx` file in the project.

---

## TypeScript

- **`import type`** for all type-only imports — ESLint will error on value imports used only as types.
  ```ts
  import type { FullAuditResult } from '@/types'
  import type { ButtonHTMLAttributes } from 'react'
  ```
- **`noUncheckedIndexedAccess` is on** — array/object index access returns `T | undefined`. Narrow before use; never silence with `!`.
- **`noImplicitOverride` is on** — add the `override` keyword on any method that overrides a base class method.
- **`prefer-const` is an ESLint error** — never use `let` when the binding is never reassigned.
- **No `any`** — use `unknown` with narrowing, or a specific type. An `as` cast requires an inline comment explaining why it's safe.
- **Interface for object shapes; `type` alias for unions, intersections, and mapped types.**
  ```ts
  interface AuditFormProps { ... }          // object shape → interface
  type AuditErrorCode = 'INVALID_URL' | ... // union → type
  ```
- **Never non-null assert (`!`) on Supabase results or index access** — handle `undefined` explicitly.
- **Unused bindings** — prefix with `_` (e.g. `_event`) to satisfy `no-unused-vars`. Do not suppress with `// eslint-disable`.
- **`console.log` is a lint warning** — only `console.warn` and `console.error` are allowed in production paths.

---

## File Size and Modularization

Apply this policy to controllable repository-authored code files (source + tests), including:
`app/`, `components/`, `lib/`, `hooks/`, `store/`, `context/`, `theme/`, `prompts/`, `types/`, `tests/`.

Exclude files that are generated or not under normal author control, including lockfiles and build/VCS
artifacts (e.g. `pnpm-lock.yaml`, `.next/`, coverage output, `.git/` internals).

- **Target:** keep each controllable code file at **<=300 lines**.
- **Soft warning:** **301-400 lines** requires modularization review + rationale in the change/PR note.
- **Hard limit:** **>400 lines** requires splitting/refactor unless an explicit exception is documented.

When a file grows:

- Extract subcomponents when a component mixes multiple responsibilities.
- Move repeated UI patterns into reusable components.
- Move non-UI/business logic into hooks or `lib/` helpers.
- Keep public interfaces stable while extracting internals.

If an exception is needed for `>400` lines, document:

1. Why splitting is not practical right now.
2. Planned follow-up refactor task.
3. Risk/maintenance impact acknowledgment.

---

## Prettier (enforced by CI)

| Setting         | Value     |
| --------------- | --------- |
| Semicolons      | none      |
| Quotes          | single    |
| Trailing commas | all       |
| Print width     | 100 chars |
| Indent          | 2 spaces  |
| Line endings    | LF        |

Do not add `// prettier-ignore` or per-file overrides without a documented reason.

---

## Import Order

Groups separated by a blank line, in this order:

1. React / Next.js
2. External packages
3. Internal libs — `@/lib/`, `@/hooks/`, `@/store/`
4. Internal components — `@/components/`, `@/context/`
5. Types — `@/types`, and any `import type` from the above

```ts
import { useState } from 'react'
import { NextResponse } from 'next/server'

import { createApi } from '@reduxjs/toolkit/query/react'

import { cn } from '@/lib/utils'
import { useWindowSize } from '@/hooks/useWindowSize'

import { Button } from '@/components/ui/Button'

import type { FullAuditResult } from '@/types'
```

- **Always use the `@/` path alias** for internal imports. Never use relative paths that cross directory boundaries (e.g. `../../lib/utils`).
- Import from the barrel (`@/types`, `@/components/ui`) unless doing so causes a circular dependency — then import the leaf file directly.
- **Self-closing JSX** — use `<Foo />` not `<Foo></Foo>` for components with no children (ESLint warning).

---

## Reference Files

- `eslint.config.mjs` — full flat-config rule definitions
- `tsconfig.json` — all strict flags
- `.prettierrc` — formatter settings
