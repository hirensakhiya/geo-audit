---
name: add-api-route
description: Scaffold a new Next.js API route for GEO Audit with correct auth, validation, error handling, typed responses, and matching test file. Use when the user asks to add a new API endpoint, backend route, or server action.
argument-hint: <route-name> [GET|POST|PUT|DELETE] [--no-auth] [--long-running] [--no-test]
allowed-tools:
  - Read
  - Grep
  - Glob
  - Edit
  - Write
  - Bash(pnpm:*)
---

# add-api-route — GEO Audit API Route Scaffolder

Arguments: $ARGUMENTS

Parse $ARGUMENTS:

- First arg: route name in kebab-case, e.g. `export-results` → creates `app/api/export-results/route.ts`
- Second arg (optional): HTTP method — `GET`, `POST`, `PUT`, `DELETE` (default: `POST`)
- `--no-auth`: skip authentication check (public endpoint)
- `--long-running`: add `export const maxDuration = 120` (for Gemini/external API calls)
- `--no-test`: skip test file generation

---

## Step 1 — Gather context (parallel reads)

Read these files simultaneously:

- `app/api/audit/route.ts` — canonical POST pattern (parse → validate → auth → logic → persist → respond)
- `app/api/history/route.ts` — canonical GET pattern (auth → query → respond)
- `types/common.ts` — `AuditError`, `AuditErrorCode` types for error responses
- `store/api/geoApi.ts` — existing RTK Query endpoints (to see what tag types exist)

Identify:

- The existing `AuditErrorCode` union values — new routes must use these or extend the union
- The `tagTypes` array in `geoApi` — new mutations may need to invalidate existing tags

---

## Step 2 — Scaffold the route file

Create `app/api/<route-name>/route.ts`.

### POST route template

```typescript
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { AuditError } from '@/types'

export const dynamic = 'force-dynamic'
// Add only when --long-running: export const maxDuration = 120

export async function POST(request: Request) {
  // 1. Parse JSON body
  let body: { fieldOne: string; fieldTwo: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json<AuditError>(
      { error: 'Request body must be valid JSON', code: 'INVALID_INPUT' },
      { status: 400 },
    )
  }

  // 2. Trim + validate required fields
  const fieldOne = body?.fieldOne?.trim()
  const fieldTwo = body?.fieldTwo?.trim()

  if (!fieldOne || !fieldTwo) {
    return NextResponse.json<AuditError>(
      { error: 'fieldOne and fieldTwo are required', code: 'INVALID_INPUT' },
      { status: 400 },
    )
  }

  // 3. Authenticate (omit block when --no-auth)
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json<AuditError>(
      { error: 'Authentication required', code: 'UNAUTHORIZED' },
      { status: 401 },
    )
  }

  // 4. Business logic
  try {
    // TODO: implement logic here
    const result = {} // replace with actual result type

    return NextResponse.json(result, { status: 200 })
  } catch (err) {
    console.error('[GEO] <route-name> failed:', err)
    return NextResponse.json<AuditError>(
      { error: 'An unexpected error occurred', code: 'INTERNAL_ERROR' },
      { status: 500 },
    )
  }
}
```

### GET route template

```typescript
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { AuditError } from '@/types'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  // Parse query params if needed
  const { searchParams } = new URL(request.url)
  const limit = Math.min(Number(searchParams.get('limit') ?? 20), 50)

  // Authenticate (omit block when --no-auth)
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json<AuditError>(
      { error: 'Authentication required', code: 'UNAUTHORIZED' },
      { status: 401 },
    )
  }

  // Query — always explicit columns, always ordered, always limited
  const { data, error } = await supabase
    .from('table_name')
    .select('id, created_at, col1, col2')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('[GEO] <route-name> DB query failed:', error.message)
    return NextResponse.json<AuditError>(
      { error: 'Failed to fetch data', code: 'INTERNAL_ERROR' },
      { status: 500 },
    )
  }

  return NextResponse.json(data, { status: 200 })
}
```

### Mandatory rules for every route

- `export const dynamic = 'force-dynamic'` is always present
- Never use `getSession()` — always `getUser()`
- Never leak `err.message` to client — log server-side with `console.error('[GEO] ...')`
- Error responses always use `NextResponse.json<AuditError>({ error: '...', code: '...' }, { status: N })`
- Supabase list queries: explicit columns, `.order('created_at', { ascending: false })`, `.limit(n)`
- Non-critical DB writes (persisting results) are fire-and-forget — do not return error response on insert failure

---

## Step 3 — Add RTK Query endpoint (skip when --no-test or if route is not called by the client)

Open `store/api/geoApi.ts` and add the matching endpoint to the `endpoints` builder.

For a mutation (POST/PUT/DELETE):

```typescript
newEndpoint: builder.mutation<ResponseType, RequestBodyType>({
  query: (body) => ({
    url: '<route-name>',
    method: 'POST',
    body,
  }),
  invalidatesTags: ['History'], // adjust tag if needed
}),
```

For a query (GET):

```typescript
newEndpoint: builder.query<ResponseType, { limit?: number } | void>({
  query: (args) => `<route-name>?limit=${args?.limit ?? 20}`,
  providesTags: ['NewTag'], // add to tagTypes array if new
}),
```

Export the generated hook at the bottom:

```typescript
export const { useRunAuditMutation, useGetHistoryQuery, useNewEndpointMutation } = geoApi
```

---

## Step 4 — Scaffold the test file (skip when --no-test)

Create `tests/api/<route-name>-route.test.ts`.

```typescript
import { vi } from 'vitest'

// 1. Hoist mock factories
const { createClientMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
}))

// 2. Register module mocks BEFORE imports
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

// 3. Imports after mocks
import { dynamic, POST } from '@/app/api/<route-name>/route'

// Helper: build a minimal supabase mock
function makeSupabase(userId: string | null) {
  return {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: userId ? { id: userId } : null } }),
    },
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockResolvedValue({ data: null, error: null }),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({ data: [], error: null }),
    }),
  }
}

describe('<METHOD> /api/<route-name>', () => {
  it('exports force-dynamic', () => {
    expect(dynamic).toBe('force-dynamic')
  })

  it('returns 400 for invalid JSON body', async () => {
    const request = new Request('http://localhost/api/<route-name>', {
      method: 'POST',
      body: '{bad-json',
      headers: { 'content-type': 'application/json' },
    })
    const response = await POST(request)
    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toMatchObject({ code: 'INVALID_INPUT' })
  })

  it('returns 400 when required fields are missing', async () => {
    const request = new Request('http://localhost/api/<route-name>', {
      method: 'POST',
      body: JSON.stringify({ fieldOne: '' }),
      headers: { 'content-type': 'application/json' },
    })
    const response = await POST(request)
    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toMatchObject({ code: 'INVALID_INPUT' })
  })

  it('returns 401 for unauthenticated requests', async () => {
    createClientMock.mockResolvedValue(makeSupabase(null))
    const request = new Request('http://localhost/api/<route-name>', {
      method: 'POST',
      body: JSON.stringify({ fieldOne: 'val', fieldTwo: 'val' }),
      headers: { 'content-type': 'application/json' },
    })
    const response = await POST(request)
    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toMatchObject({ code: 'UNAUTHORIZED' })
  })

  it('returns 200 on success', async () => {
    createClientMock.mockResolvedValue(makeSupabase('user-1'))
    const request = new Request('http://localhost/api/<route-name>', {
      method: 'POST',
      body: JSON.stringify({ fieldOne: 'val', fieldTwo: 'val' }),
      headers: { 'content-type': 'application/json' },
    })
    const response = await POST(request)
    expect(response.status).toBe(200)
    // TODO: assert response body shape
  })
})
```

Replace all `<route-name>`, `<METHOD>`, `fieldOne`, `fieldTwo` placeholders with the actual values for the route being created.

---

## Step 5 — Validate

After writing the files:

1. Grep for `export const dynamic` in the new route — must be present
2. Grep for `getSession` in the new route — must not appear
3. Grep for `select('*')` in the new route — must not appear
4. If RTK Query was updated, confirm the new hook is exported at the bottom of `store/api/geoApi.ts`
5. Confirm test file is in `tests/api/` not beside the source file

Print a summary of files created/modified.
