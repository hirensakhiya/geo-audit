# API Route Rules — GEO Audit

Applies to every file under `app/api/` and `app/auth/`.

---

## Required Exports

Every API route file must declare:

```ts
export const dynamic = 'force-dynamic' // always — prevents accidental static caching
export const maxDuration = 120 // AI / external-fetch routes (seconds)
// omit maxDuration for fast read-only routes (history, etc.)
```

---

## Request Parsing & Validation

Follow this order on every `POST`/`PUT` handler — do not skip steps:

```
1. Parse JSON      → try-catch around request.json()  → 400 on failure
2. Trim inputs     → .trim() all string fields
3. Validate fields → return 400 if any required field is empty
4. Validate URL    → normaliseUrl() → new URL() in try-catch → 422 on throw
5. Authenticate    → supabase.auth.getUser() → 401 if user is null
6. Execute logic
7. Persist (non-blocking if not critical to response)
8. Return typed response
```

---

## Error Response Shape

All error responses use the `AuditError` type from `@/types`:

```ts
return NextResponse.json<AuditError>(
  { error: 'Human-readable message', code: 'INVALID_URL' },
  { status: 400 },
)
```

- **Never** return a bare string as the error body.
- **Never** leak internal error messages or stack traces to the client — log them server-side with `console.error`.

### HTTP Status Code Reference

| Code | Meaning                                                        |
| ---- | -------------------------------------------------------------- |
| 400  | Malformed request / missing required fields                    |
| 401  | Not authenticated (`user` is null)                             |
| 422  | Semantically invalid input (bad URL format, failed validation) |
| 500  | Internal server error                                          |
| 502  | Upstream failure (Gemini / external API)                       |

---

## Authentication

```ts
const supabase = await createClient() // server client only
const {
  data: { user },
} = await supabase.auth.getUser() // never getSession()
if (!user) {
  return NextResponse.json<AuditError>(
    { error: 'Unauthorized', code: 'UNAUTHORIZED' },
    { status: 401 },
  )
}
```

- Always use `@/lib/supabase/server` — never the browser client in an API route.
- `getUser()` re-verifies the session against the Supabase server. `getSession()` trusts the cookie without verification — do not use it for auth guards.

---

## Database Writes

Non-critical writes (saving audit results for history) must be **non-blocking**:

```ts
// Fire-and-forget pattern — do not await in a way that blocks the response
const { error: dbError } = await supabase.from('audit_results').insert({ ... })
if (dbError) console.error('[GEO] DB write failed:', dbError.message)
// Continue — do not return an error response for this
```

For writes that **are** critical to the response (e.g. creating a record whose ID is returned), surface errors normally.

---

## Response Typing

Type the `NextResponse.json` generic — this provides compile-time safety on the response shape:

```ts
return NextResponse.json<FullAuditResult>(result, { status: 200 })
return NextResponse.json<AuditError>({ error: '...', code: '...' }, { status: 400 })
```

---

## Supabase Query Conventions in Routes

- Explicit column selection — **never `.select('*')`**:
  ```ts
  .select('id, created_at, url, keyword, overall_score, result')
  ```
- Always `.order('created_at', { ascending: false })` on list queries.
- Always check the returned `error` property and handle it explicitly.

---

## Security

- `export const dynamic = 'force-dynamic'` prevents response caching on auth-sensitive routes.
- Trim all string inputs before validation to prevent whitespace-only submissions.
- Never trust user-supplied `user_id` — always derive it from `supabase.auth.getUser()`.

---

## Reference Files

- `app/api/audit/route.ts` — canonical full-lifecycle pattern (parse → validate → auth → AI → persist → respond)
- `app/api/history/route.ts` — canonical read-only pattern (auth → query → respond)
- `app/auth/callback/route.ts` — OAuth code exchange pattern
- `types/common.ts` — `AuditError`, `AuditErrorCode`, `AuditRequest`
