---
name: add-test
description: Scaffold a Vitest test file for any GEO Audit source file — API routes, React components, hooks, lib utilities, prompts, or store modules. Applies the correct mock pattern for Supabase, Gemini, Next.js, and RTK Query. Use when the user asks to write tests, add a test file, or improve test coverage.
argument-hint: <source-file-path> [--watch]
allowed-tools:
  - Read
  - Grep
  - Glob
  - Write
  - Edit
  - Bash(pnpm:*)
---

# add-test — GEO Audit Test File Scaffolder

Arguments: $ARGUMENTS

Parse $ARGUMENTS:

- First arg: path to the source file to test, e.g. `components/ui/Badge.tsx` or `app/api/history/route.ts`
- `--watch`: after scaffolding, run `pnpm test:watch` for the new file

---

## Step 1 — Read source and setup files (parallel)

Read simultaneously:

- The target source file (from $ARGUMENTS) — understand every exported function/component/hook
- `tests/setup/vitest.setup.ts` — understand global guards and what is already mocked globally
- The closest existing test file in the same domain (see mapping below) — use as style reference

### Source → Test location mapping

| Source location                 | Test file location                                                                                              |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `app/api/<name>/route.ts`       | `tests/api/<name>-route.test.ts`                                                                                |
| `app/<page>/page.tsx`           | `tests/app/<page>-page.test.tsx`                                                                                |
| `app/layout.tsx`                | `tests/app/layout.test.tsx`                                                                                     |
| `components/ui/<Name>.tsx`      | Add to `tests/components/ui/ui-components.test.tsx` (small primitives) or `tests/components/ui/<name>.test.tsx` |
| `components/audit/<Name>.tsx`   | `tests/components/audit/<Name>.test.tsx`                                                                        |
| `components/layout/<Name>.tsx`  | `tests/components/layout/<Name>.test.tsx`                                                                       |
| `components/landing/<Name>.tsx` | `tests/components/landing/<Name>.test.tsx`                                                                      |
| `lib/<module>.ts`               | `tests/lib/<module>.test.ts`                                                                                    |
| `hooks/<name>.ts(x)`            | `tests/hooks/<name>.test.tsx`                                                                                   |
| `store/<path>.ts`               | `tests/store/<path>.test.ts`                                                                                    |
| `context/<Name>.tsx`            | `tests/context/<Name>.test.tsx`                                                                                 |
| `prompts/<name>.ts`             | `tests/prompts/<name>.test.ts` or add to `tests/prompts/prompts.test.ts`                                        |
| `middleware.ts`                 | `tests/middleware/middleware.test.ts`                                                                           |
| `theme/index.ts`                | `tests/theme/theme.test.ts`                                                                                     |

---

## Step 2 — Identify dependencies and select mock patterns

Scan the source file imports and classify what needs mocking:

| Dependency detected                     | Mock strategy                                                                 |
| --------------------------------------- | ----------------------------------------------------------------------------- |
| `@/lib/supabase/server`                 | `vi.mock('@/lib/supabase/server', ...)` — never mock `@supabase/ssr` directly |
| `@/lib/supabase/client`                 | `vi.mock('@/lib/supabase/client', ...)`                                       |
| `@/lib/gemini-auditor`                  | `vi.mock('@/lib/gemini-auditor', ...)`                                        |
| `next/server` (NextResponse)            | `vi.mock('next/server', ...)` with Response-based json                        |
| `next/navigation` (useRouter, redirect) | `vi.mock('next/navigation', ...)`                                             |
| `@/store` (RTK Query hooks)             | `vi.mock('@/store', ...)` with hook stubs                                     |
| `@/hooks/useAuth`                       | `vi.mock('@/hooks/useAuth', ...)`                                             |
| `@/hooks/useWindowSize`                 | `vi.mock('@/hooks/useWindowSize', ...)`                                       |
| `next/image`                            | Already mocked globally in `vitest.setup.ts` — do NOT re-mock                 |
| `next/link`                             | Already mocked globally in `vitest.setup.ts` — do NOT re-mock                 |

**Do NOT mock:**

- `@/lib/utils` — pure functions, test them for real
- `@/types` — type-only imports, no runtime code
- `@/theme` — test real token values
- `react` — never mock React itself

---

## Step 3 — Scaffold the test file

### File header — always in this order

```typescript
import { vi } from 'vitest'

// 1. vi.hoisted() for mock factories referenced inside vi.mock() AND in tests
const { mockFnA, mockFnB } = vi.hoisted(() => ({
  mockFnA: vi.fn(),
  mockFnB: vi.fn(),
}))

// 2. vi.mock() calls — MUST be at module scope, BEFORE imports
vi.mock('@/lib/supabase/server', () => ({
  createClient: mockFnA,
}))

// 3. Regular imports come AFTER vi.mock()
import { render, screen } from '@testing-library/react'
import { TargetModule } from '@/path/to/target'
```

### Pattern A — API route test

```typescript
import { vi } from 'vitest'

const { createClientMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: createClientMock,
}))

vi.mock('next/server', () => ({
  NextResponse: {
    json: (body: unknown, init?: ResponseInit) =>
      new Response(JSON.stringify(body), {
        status: init?.status ?? 200,
        headers: { 'content-type': 'application/json' },
      }),
  },
}))

import { dynamic, GET /* or POST */ } from '@/app/api/<route>/route'

function makeSupabase(userId: string | null) {
  return {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: userId ? { id: userId } : null } }),
    },
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({ data: [], error: null }),
      insert: vi.fn().mockResolvedValue({ data: null, error: null }),
    }),
  }
}

describe('GET /api/<route>', () => {
  it('exports force-dynamic', () => {
    expect(dynamic).toBe('force-dynamic')
  })

  it('returns 401 when unauthenticated', async () => {
    createClientMock.mockResolvedValue(makeSupabase(null))
    const request = new Request('http://localhost/api/<route>')
    const response = await GET(request)
    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toMatchObject({ code: 'UNAUTHORIZED' })
  })

  it('returns 200 with data', async () => {
    createClientMock.mockResolvedValue(makeSupabase('user-1'))
    const request = new Request('http://localhost/api/<route>')
    const response = await GET(request)
    expect(response.status).toBe(200)
  })
})
```

### Pattern B — React component test (stateless / ui)

```typescript
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ComponentName } from '@/components/ui/ComponentName'

describe('ComponentName', () => {
  it('renders children', () => {
    render(<ComponentName>Hello</ComponentName>)
    expect(screen.getByText('Hello')).toBeInTheDocument()
  })

  it('applies variant classes', () => {
    render(<ComponentName variant="danger">text</ComponentName>)
    expect(screen.getByText('text')).toHaveClass('text-score-critical')
  })

  it('handles click events', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<ComponentName onClick={onClick}>Click</ComponentName>)
    await user.click(screen.getByText('Click'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
```

### Pattern C — React component test (with store / RTK Query)

```typescript
import { vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { geoApi } from '@/store/api/geoApi'

const { useRunAuditMutationMock, useGetHistoryQueryMock } = vi.hoisted(() => ({
  useRunAuditMutationMock: vi.fn(),
  useGetHistoryQueryMock: vi.fn(),
}))

vi.mock('@/store', () => ({
  useRunAuditMutation: useRunAuditMutationMock,
  useGetHistoryQuery: useGetHistoryQueryMock,
}))

import { ComponentName } from '@/components/audit/ComponentName'

function makeStore() {
  return configureStore({ reducer: { [geoApi.reducerPath]: geoApi.reducer } })
}

function wrapper({ children }: { children: React.ReactNode }) {
  return <Provider store={makeStore()}>{children}</Provider>
}

describe('ComponentName', () => {
  beforeEach(() => {
    useRunAuditMutationMock.mockReturnValue([vi.fn(), { isLoading: false, error: null }])
    useGetHistoryQueryMock.mockReturnValue({ data: [], isLoading: false, isFetching: false })
  })

  it('renders default state', () => {
    render(<ComponentName />, { wrapper })
    expect(screen.getByRole('...')).toBeInTheDocument()
  })
})
```

### Pattern D — Custom hook test

```typescript
import { vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'

const { createClientMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
}))

vi.mock('@/lib/supabase/client', () => ({
  createClient: createClientMock,
}))

import { useHookName } from '@/hooks/useHookName'

describe('useHookName', () => {
  it('returns initial state', () => {
    createClientMock.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
        onAuthStateChange: vi
          .fn()
          .mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
      },
    })

    const { result } = renderHook(() => useHookName())
    expect(result.current.user).toBeNull()
  })

  it('updates state on async event', async () => {
    // ...
    await act(async () => {
      // trigger async update
    })
    // assert
  })
})
```

### Pattern E — Pure lib/prompts utility test

```typescript
import { functionName } from '@/lib/utils'
// OR
import { buildPromptName } from '@/prompts/promptFile'

describe('functionName', () => {
  it('handles normal input', () => {
    expect(functionName('input')).toBe('expected')
  })

  it('handles edge cases', () => {
    expect(functionName('')).toBe('')
    expect(functionName(null as unknown as string)).toBe('')
  })
})
```

---

## Step 4 — Rules to enforce in every test file

Testing rules are in `.claude/rules/testing.md` (auto-loaded in main context; for sub-agent
invocations: `Read .claude/rules/testing.md` first). Apply them — especially:

- Mock hoisting order: `vi.hoisted()` → `vi.mock()` → imports
- `vi.mock()` at module scope only — never inside `beforeEach`, `describe`, or `it`
- No `jest.*` APIs, no `fireEvent`, no real network calls, no colocated test files
- No duplicate `afterEach` cleanup (already global in `tests/setup/vitest.setup.ts`)

---

## Step 5 — Run and validate (only without --no-test in source skill, or explicitly requested)

```bash
pnpm test <test-file-path>
```

If `--watch` was in $ARGUMENTS:

```bash
pnpm test:watch <test-file-path>
```

If tests fail:

1. Check if a `[TEST_GUARD]` error appears → a module is not mocked at the right level (mock the wrapper, not the raw package)
2. Check import order — `vi.mock()` must precede all imports of the mocked module
3. Check if `vi.hoisted()` is needed for mock functions referenced inside `vi.mock()` factory
4. Never add a `sleep` or polling loop to fix flaky async tests — use `await waitFor(...)` or `await act(async () => {...})`

Print a summary of the test file created, what is covered, and what the developer should customize (placeholder assertions, TODO comments).
