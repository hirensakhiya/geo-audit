# Testing Rules — GEO Audit

## Framework & Tooling

- **Test runner:** Vitest 4.x — `describe`, `it`, `expect`, `vi` are **globals** (no import needed)
- **DOM:** jsdom (browser APIs available in all tests)
- **Component testing:** `@testing-library/react` + `@testing-library/user-event` + `@testing-library/jest-dom`
- **Path alias:** `@` → project root — use in all test imports
- **Scripts:**
  ```bash
  pnpm test             # single run
  pnpm test:watch       # watch mode
  pnpm test:coverage    # coverage report (v8)
  ```

---

## File Locations & Naming

```
tests/
├── api/            ← Next.js API route handlers
├── app/            ← Next.js pages & layouts
├── components/     ← React components (mirrors src structure)
│   ├── audit/
│   ├── layout/
│   └── ui/
├── context/        ← React contexts
├── hooks/          ← Custom hooks
├── lib/            ← Utility & service modules
├── middleware/     ← Next.js middleware
├── prompts/        ← Prompt templates
├── safety/         ← Guard enforcement tests (do not delete)
├── setup/          ← vitest.setup.ts + vitest.d.ts
├── store/          ← Redux / RTK Query slices
└── theme/          ← Theme tokens
```

- Name test files `<subject>.test.ts` (non-JSX) or `<subject>.test.tsx` (JSX/components)
- **Never** colocate test files beside source files — all tests live under `tests/`
- Do not modify `tests/setup/vitest.setup.ts` without understanding global guard implications

---

## Test File Size and Modularity

Apply to controllable repository-authored test code files under `tests/`.
Exclude generated/non-author-controlled artifacts (`.next/`, coverage output, lockfiles, `.git/` internals).

- **Target:** `<=300` lines per test file.
- **Soft warning:** `301-400` lines requires modularization review and rationale.
- **Hard limit:** `>400` lines requires split/refactor unless an explicit exception is documented.

When test files grow:

- Split by behavior/domain (e.g. happy path vs error handling, route auth vs persistence).
- Move shared builders/fixtures into helper functions in the same file or dedicated test helpers.
- Prefer reusable test utilities over duplicated setup blocks.

Exception note for `>400` lines must include:

1. Why split is not practical now.
2. Planned follow-up refactor task.
3. Risk/maintenance impact acknowledgment.

---

## Mock Hoisting — The Primary Mock Pattern

Vitest hoists `vi.mock()` calls to the top of the file at compile time. Use `vi.hoisted()` to create mock functions that need to be referenced inside the `vi.mock()` factory AND in your test assertions.

**Always follow this order:**

```typescript
// 1. Create shared mock functions FIRST
const { createClientMock, runAuditMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  runAuditMock: vi.fn(),
}))

// 2. Register module mocks immediately after — BEFORE any imports
vi.mock('@/lib/supabase/client', () => ({
  createClient: createClientMock,
}))

vi.mock('@/lib/gemini-auditor', () => ({
  runFullGeoAudit: runAuditMock,
}))

// 3. Imports come after
import { createClient } from '@/lib/supabase/client'
import { MyComponent } from '@/components/MyComponent'
```

Rules:

- `vi.mock()` must be at module scope — never inside `beforeEach`, `describe`, or `it`
- Do not use `jest.mock()` — this is Vitest

---

## Global Guards (Setup File)

`tests/setup/vitest.setup.ts` globally blocks real external calls for every test:

| Blocked module                        | Error thrown                                       |
| ------------------------------------- | -------------------------------------------------- |
| `fetch` (global)                      | `[TEST_GUARD] Unexpected network call`             |
| `@google/genai` constructor           | `[TEST_GUARD] Real @google/genai is blocked`       |
| `@supabase/ssr` `createBrowserClient` | `[TEST_GUARD] Real createBrowserClient is blocked` |
| `@supabase/ssr` `createServerClient`  | `[TEST_GUARD] Real createServerClient is blocked`  |

If a test hits one of these guards, the module is not mocked at the right level. Fix by mocking the **wrapper** module (`@/lib/supabase/client`, `@/lib/supabase/server`) rather than the raw package.

`tests/safety/external-guards.test.ts` verifies these guards are active — do not delete or disable it.

The setup file also applies globally after each test:

```typescript
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})
```

**Do not duplicate these calls in individual test files.**

---

## Mock Patterns by Integration

### Supabase clients

Mock the project wrapper, not `@supabase/ssr` directly:

```typescript
const { createClientMock } = vi.hoisted(() => ({ createClientMock: vi.fn() }))
vi.mock('@/lib/supabase/client', () => ({ createClient: createClientMock }))
```

For query chain testing (API routes):

```typescript
const limitMock = vi.fn().mockResolvedValue({ data: [], error: null })
const orderMock = vi.fn().mockReturnValue({ limit: limitMock })
const selectMock = vi.fn().mockReturnValue({ order: orderMock })
const supabase = { from: vi.fn().mockReturnValue({ select: selectMock }) }

// Verify the full chain
expect(supabase.from).toHaveBeenCalledWith('audit_results')
expect(orderMock).toHaveBeenCalledWith('created_at', { ascending: false })
expect(limitMock).toHaveBeenCalledWith(50)
```

### Next.js API routes

```typescript
vi.mock('next/server', () => ({
  NextResponse: {
    json: (body: unknown, init?: ResponseInit) =>
      new Response(JSON.stringify(body), {
        status: init?.status ?? 200,
        headers: { 'content-type': 'application/json' },
      }),
  },
}))

const request = new Request('http://localhost/api/audit', {
  method: 'POST',
  body: JSON.stringify({ url: 'example.com', keyword: 'k', brandName: 'b' }),
  headers: { 'content-type': 'application/json' },
})

const response = await POST(request)
expect(response.status).toBe(200)
await expect(response.json()).resolves.toMatchObject({ visibility: { visibility_score: 60 } })
```

### Gemini AI

````typescript
const { generateContentMock } = vi.hoisted(() => ({ generateContentMock: vi.fn() }))

vi.mock('@google/genai', () => ({
  GoogleGenAI: class {
    models = { generateContent: generateContentMock }
  },
}))

// Chain responses for sequential calls
generateContentMock
  .mockResolvedValueOnce({ text: 'search text' })
  .mockResolvedValueOnce({ text: '```json\n{...}\n```' })
  .mockResolvedValueOnce({ text: '{...}' })
  .mockResolvedValueOnce({ text: '{...}' })
````

### RTK Query / fetch

Stub fetch **per test file**, not in setup:

```typescript
const fetchMock = vi.fn().mockResolvedValue(
  new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  }),
)
vi.stubGlobal('fetch', fetchMock)
```

### Next.js Image / Router / Link

These are mocked globally in `vitest.setup.ts` — do not re-mock per file.

---

## Component Testing

```typescript
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

it('submits the form', async () => {
  const user = userEvent.setup()
  render(<MyForm />)

  await user.type(screen.getByRole('textbox', { name: /url/i }), 'example.com')
  await user.click(screen.getByRole('button', { name: /audit/i }))

  await waitFor(() => {
    expect(screen.getByText('Results')).toBeInTheDocument()
  })
})
```

- Prefer `getByRole` → `getByText` → `getByTestId` (in that order)
- Use `userEvent.setup()` for user interactions — not `fireEvent`
- Mock heavy child components inline to test parents in isolation:
  ```typescript
  vi.mock('@/components/audit/tabs/VisibilityTab', () => ({
    VisibilityTab: ({ brandName }: { brandName: string }) => <div>Visibility for {brandName}</div>,
  }))
  ```

---

## Async Patterns

| Situation                           | Pattern                                                                                   |
| ----------------------------------- | ----------------------------------------------------------------------------------------- |
| Async state update after render     | `await waitFor(() => { expect(...) })`                                                    |
| Manually triggering a DOM event     | `act(() => { window.dispatchEvent(...) })`                                                |
| Async hook callback (signOut, etc.) | `await act(async () => { await result.current.fn() })`                                    |
| Animation / timeout delay           | `vi.useFakeTimers()` → `act(() => { vi.advanceTimersByTime(ms) })` → `vi.useRealTimers()` |
| Sequential API calls                | `mockResolvedValueOnce` chaining                                                          |

---

## Assertions

```typescript
// Deep partial match — prefer over toEqual when only some fields matter
expect(result).toMatchObject({ code: 'INVALID_URL' })

// Promise assertions — no try/catch
await expect(response.json()).resolves.toEqual({ key: 'value' })
await expect(runFullGeoAudit(...)).rejects.toThrow('Failed to parse')

// DOM presence
expect(screen.getByText('Label')).toBeInTheDocument()
expect(screen.queryByText('Hidden')).not.toBeInTheDocument()

// Side-effectful operations — always verify arguments
expect(supabase.from).toHaveBeenCalledWith('audit_results')
expect(insertMock).toHaveBeenCalledWith(expect.objectContaining({ user_id: 'u1' }))
```

For API route tests: always assert both the status code **and** the response body.

---

## Setup & Teardown

Global cleanup runs automatically after every test — do not add it again in individual files:

```typescript
// Already in vitest.setup.ts — DO NOT duplicate:
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})
```

Use `beforeEach` to reset mock return values between tests:

```typescript
beforeEach(() => {
  createClientMock.mockReturnValue(makeSupabase('user-1'))
})
```

---

## What NOT to Do

- **No MSW** — manual module mocking is the project pattern
- **No Jest** — Vitest only; `jest.*` APIs do not exist here
- **No real network calls** — the global guard will throw a `[TEST_GUARD]` error
- **No colocated test files** — all tests live under `tests/`, never beside source files
- **No `npm test`** — use `pnpm test`
- **No `fireEvent`** — use `userEvent.setup()` for realistic interaction simulation
- **No `vi.mock()` inside `beforeEach` or `describe`** — mock hoisting only works at module scope
