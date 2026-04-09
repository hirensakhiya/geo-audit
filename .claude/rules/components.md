# Component Rules — GEO Audit

Applies to every `.tsx` file under `components/`, `app/`, and `context/`.

---

## Exports & Naming

- **Named exports only** — no `export default` for components. File name matches the exported component name (PascalCase).
- **Props interface** is always `ComponentNameProps`, declared in the same file as the component.
  ```ts
  interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant
    fullWidth?: boolean
  }
  export function Button({ variant = 'primary', fullWidth, ...props }: ButtonProps) { ... }
  ```
- When wrapping a native element, **extend the relevant HTML attributes** so consumers can pass `aria-*`, `data-*`, `onClick`, etc. without workarounds.
- **Spread `{...props}`** onto the root element after destructuring your own props.

---

## Server vs Client

- `'use client'` must be the **first line** (before imports) in any component that uses React hooks or browser APIs.
- Do **not** add `'use client'` to purely presentational components that are safe to render on the server — keep the server component surface area as large as possible.

---

## Class Merging & Styling

- Use **`cn()`** from `@/lib/utils` for all conditional class merging. Never build class strings with template-literal ternaries.

  ```ts
  // correct
  className={cn('base', isActive && 'ring-2', className)}

  // wrong
  className={`base ${isActive ? 'ring-2' : ''} ${className}`}
  ```

- Accept a `className` prop on every component that renders a root DOM element and pass it to `cn()` last, so consumers can override styles.
- **Static styles** go in Tailwind classes. `style={{}}` only for values that must be computed at runtime (e.g. dynamic grid columns, percentage widths derived from state).

---

## Responsiveness

- Responsive layout is handled in **JavaScript** via `useWindowSize()` from `@/hooks/useWindowSize` — **not** CSS `@media` queries.
- Breakpoint thresholds (match the existing codebase):
  - `width < 640` → mobile
  - `width < 1024` → tablet / narrow desktop
- Compute a boolean (`const isMobile = width < 640`) and use it to switch between class sets or `style` values.

---

## Variants & Sizes

- Variant and size types are **literal unions**: `type ButtonVariant = 'primary' | 'ghost' | 'outline' | 'white'`.
- Class maps are **`Record<Variant, string>`** — never a ternary chain or switch statement.
  ```ts
  const variantClasses: Record<ButtonVariant, string> = {
    primary: 'bg-accent text-white ...',
    ghost: 'bg-transparent ...',
  }
  ```

---

## Component Placement

| Type                   | Location                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Stateless UI primitive | `components/ui/ComponentName.tsx` + export from `components/ui/index.ts` |
| Feature component      | `components/{feature}/ComponentName.tsx`                                 |
| App shell / layout     | `components/layout/ComponentName.tsx`                                    |
| Landing page           | `components/landing/ComponentName.tsx`                                   |

- **No shadcn/ui** — all primitives are custom and live in `components/ui/`. Model new primitives on `Button.tsx` and `Badge.tsx`.
- **No direct `fetch()` in components** — use RTK Query hooks. See `state-management.md`.
- **No hardcoded color values** — all colors via Tailwind semantic tokens. See `theming.md`.

---

## Reference Files

- `components/ui/Button.tsx` — canonical primitive (variants, sizes, `cn()`, spread props)
- `components/ui/Badge.tsx` — semantic color mapping pattern
- `components/audit/AuditForm.tsx` — canonical feature component (`'use client'`, hooks, `useWindowSize`)
- `components/layout/AppShell.tsx` — responsive layout with `useWindowSize` breakpoints
- `lib/utils.ts` — `cn()` implementation
