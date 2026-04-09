# Supabase Rules — GEO Audit

---

## Client vs Server — Never Mix Them

Two clients exist for a reason. Mixing them causes silent auth bugs.

| Client         | Import from             | Use in                                              |
| -------------- | ----------------------- | --------------------------------------------------- |
| Browser client | `@/lib/supabase/client` | Client components, `hooks/` only                    |
| Server client  | `@/lib/supabase/server` | API routes, `middleware.ts`, Server Components only |

```ts
// Client component / hook
import { createClient } from '@/lib/supabase/client'
const supabase = createClient()

// API route / middleware / Server Component
import { createClient } from '@/lib/supabase/server'
const supabase = await createClient() // note: await required (reads cookies)
```

- **Never import from `@supabase/supabase-js` or `@supabase/ssr` directly** — always use the project wrappers in `lib/supabase/`.
- The server client requires a request context (it calls `await cookies()`). Do not instantiate it outside of a request lifecycle.

---

## Authentication

- **`supabase.auth.getUser()`** is the only safe method for verifying a session server-side. It re-verifies the JWT against the Supabase server.
- **Never use `supabase.auth.getSession()`** for auth guards — it trusts the cookie value without re-verification and can be spoofed.
- Always destructure the result and check for null:
  ```ts
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    /* return 401 */
  }
  ```
- Never trust a `user_id` supplied by the client. Always derive it from `getUser()`.

---

## Row Level Security (RLS)

- All tables have RLS policies enforcing `auth.uid() = user_id`. This is the primary data isolation mechanism — do not bypass it.
- You may add explicit `.eq('user_id', user.id)` filters to make intent clear, but they are not a substitute for RLS.
- Do not use the Supabase service role key in application code — it bypasses RLS entirely.

---

## Query Conventions

- **Never `.select('*')`** — always list the exact columns the response needs:
  ```ts
  .select('id, created_at, url, keyword, overall_score, visibility_score, result')
  ```
- Always chain `.order('created_at', { ascending: false })` on list queries unless a different order is explicitly required.
- Cap list queries with `.limit(n)`. Maximum allowed by the API: 50.
- Always destructure and check `error`:
  ```ts
  const { data, error } = await supabase.from('audit_results').select(...)
  if (error) { /* handle — log or surface depending on criticality */ }
  ```

---

## Schema & Migrations

- The `supabase/` directory at the project root contains SQL migration files managed by the Supabase CLI. **Do not manually edit these files.**
- To apply schema changes: write a new migration file, then run `pnpm run supabase:db:push`.
- `types/database.ts` mirrors the `audit_results` schema — update it after running migrations.
- Migration workflow scripts: `pnpm run supabase:link`, `pnpm run supabase:db:push`, `pnpm run supabase:sync`.

---

## Environment Variables

| Variable                                       | Scope       | Rule                                   |
| ---------------------------------------------- | ----------- | -------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`                     | Public      | Safe in client components              |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` | Public      | Safe in client components              |
| Service role key                               | Server-only | Never commit, never use in client code |

---

## Reference Files

- `lib/supabase/server.ts` — server client factory (cookie-based SSR)
- `lib/supabase/client.ts` — browser client factory
- `supabase/schema.sql` — table structure and RLS policy definitions
- `types/database.ts` — TypeScript mirror of the database schema
