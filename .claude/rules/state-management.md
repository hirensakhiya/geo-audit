# State Management Rules — GEO Audit

---

## Decision Tree: Which State Mechanism to Use

| Data type                                        | Mechanism                                                 |
| ------------------------------------------------ | --------------------------------------------------------- |
| Server data (audit results, history list)        | RTK Query endpoint on `geoApi`                            |
| Local UI state (form values, open/closed, flags) | `useState`                                                |
| Global theme (active theme name)                 | `useTheme()` from `@/context/ThemeContext`                |
| Auth / current user                              | `useAuth()` from `@/hooks/useAuth`                        |
| Everything else                                  | Ask before adding — the answer is almost always RTK Query |

---

## RTK Query (`store/api/geoApi.ts`)

- **Components must not call `fetch()` directly.** All server data goes through RTK Query hooks.
- All endpoints live in the single API slice at `store/api/geoApi.ts`. Do not create additional API slices.
- Every `query` endpoint **must** declare `providesTags`. Every `mutation` **must** declare `invalidatesTags` covering the data it modifies.
  ```ts
  getHistory: builder.query<HistoryItem[], void>({
    query: () => 'history',
    providesTags: ['History'],
  }),
  runAudit: builder.mutation<FullAuditResult, AuditRequest>({
    query: (body) => ({ url: 'audit', method: 'POST', body }),
    invalidatesTags: ['History'],
  }),
  ```
- Destructure hook results fully — do not access the result object positionally:
  ```ts
  const [runAudit, { isLoading, error, data }] = useRunAuditMutation()
  const { data: history, isLoading, isFetching } = useGetHistoryQuery()
  ```
- Import generated hooks from `@/store` (re-exported via `store/index.ts`), not from the slice file directly.

---

## Redux Store

- No new Redux slices unless state is **global**, **persists across navigations**, and **cannot be expressed as a server cache tag**.
- `store/provider.tsx` is the only place `<Provider store={store}>` is rendered — do not wrap individual components.
- Use `RootState` and `AppDispatch` from `store/index.ts` for typed `useSelector` / `useDispatch`. Never infer these types inline.
- Do not call `geoApi.util.resetApiState()` or manually invalidate tags outside RTK Query mutation lifecycle hooks.

---

## Local State (`useState`)

- Use only for UI-local, ephemeral state: form field values, toggle visibility, animation triggers.
- Must not hold server-fetched data — that belongs in RTK Query cache.
- Must not be shared via prop-drilling more than 2 levels — if state needs to go deeper, reconsider whether it belongs in RTK Query.

---

## Auth State

- Always access auth state via **`useAuth()`** from `@/hooks/useAuth`.
- Never call `supabase.auth.getUser()` or `onAuthStateChange` inside a component — that logic lives in the hook.
- `useAuth()` returns `{ user, loading, signOut }`. `user` is `null` while loading or unauthenticated.

---

## Context

- `ThemeContext` / `useTheme()` is the **only** React Context in use. Do not create new contexts for data that belongs in RTK Query or `useState`.
- `useTheme()` returns `{ theme, themeName, setTheme }`. Use it only for reading the active theme object or switching themes — not for component-level color decisions (use Tailwind tokens instead).

---

## Reference Files

- `store/api/geoApi.ts` — RTK Query endpoint definitions (canonical cache tag pattern)
- `store/index.ts` — `RootState`, `AppDispatch`, re-exported hooks
- `store/provider.tsx` — Redux `<Provider>` wrapper
- `hooks/useAuth.ts` — auth state subscription pattern
- `context/ThemeContext.tsx` — the only Context in the project
