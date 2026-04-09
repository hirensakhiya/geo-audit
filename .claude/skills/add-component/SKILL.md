---
name: add-component
description: Scaffold a new React component for GEO Audit following the variant/size pattern, theme token rules, and cn() helper. Generates the component file and a matching test. Use when the user asks to add a new UI component, feature component, layout component, or landing component.
argument-hint: <ComponentName> [--ui] [--audit] [--landing] [--layout] [--no-test]
allowed-tools:
  - Read
  - Grep
  - Glob
  - Edit
  - Write
---

# add-component — GEO Audit Component Scaffolder

Arguments: $ARGUMENTS

Parse $ARGUMENTS:

- First arg: PascalCase component name, e.g. `ScoreSummary`
- `--ui`: stateless primitive → `components/ui/ComponentName.tsx` (also add to `components/ui/index.ts` barrel)
- `--audit`: audit feature component → `components/audit/ComponentName.tsx`
- `--landing`: landing page component → `components/landing/ComponentName.tsx`
- `--layout`: app shell component → `components/layout/ComponentName.tsx`
- Default (no flag): infer from context or ask; default to `--audit`
- `--no-test`: skip test file generation

---

## Step 1 — Read reference files (parallel)

Read simultaneously:

- `components/ui/Badge.tsx` — canonical primitive: variant+size Record pattern, cn(), named export
- `components/ui/Button.tsx` — canonical primitive with more variants, HTML attribute spreading
- `lib/utils.ts` — cn() implementation and available helpers
- `tailwind.config.ts` — full list of valid semantic token class names (bg-bg-_, text-text-_, etc.)
- `components/ui/index.ts` — barrel export (needed only for --ui flag)

---

## Step 2 — Scaffold the component file

### Placement rules

| Flag        | File location                          |
| ----------- | -------------------------------------- |
| `--ui`      | `components/ui/ComponentName.tsx`      |
| `--audit`   | `components/audit/ComponentName.tsx`   |
| `--landing` | `components/landing/ComponentName.tsx` |
| `--layout`  | `components/layout/ComponentName.tsx`  |

### Template — stateless primitive (`--ui`)

```typescript
import { cn } from '@/lib/utils'

type ComponentNameVariant = 'primary' | 'secondary'
type ComponentNameSize = 'sm' | 'md' | 'lg'

interface ComponentNameProps {
  variant?: ComponentNameVariant
  size?: ComponentNameSize
  className?: string
  children: React.ReactNode
}

const variantClasses: Record<ComponentNameVariant, string> = {
  primary: 'bg-accent text-text-on-accent',
  secondary: 'bg-bg-surface text-text-primary border border-border',
}

const sizeClasses: Record<ComponentNameSize, string> = {
  sm: 'px-2 py-1 text-xs',
  md: 'px-3 py-1.5 text-sm',
  lg: 'px-4 py-2 text-base',
}

export function ComponentName({
  variant = 'primary',
  size = 'md',
  className,
  children,
}: ComponentNameProps) {
  return (
    <div className={cn(variantClasses[variant], sizeClasses[size], className)}>
      {children}
    </div>
  )
}
```

### Template — feature component with hooks (`--audit`, `--layout`)

```typescript
'use client'

import { cn } from '@/lib/utils'
import type { SomeType } from '@/types'

interface ComponentNameProps {
  data: SomeType
  className?: string
}

export function ComponentName({ data, className }: ComponentNameProps) {
  return (
    <div className={cn('rounded-xl bg-bg-panel border border-border', className)}>
      {/* component content */}
    </div>
  )
}
```

### Template — landing component (`--landing`)

Landing components do not access the store. They may use Supabase browser client directly for OAuth only.

```typescript
'use client'

import { cn } from '@/lib/utils'

interface ComponentNameProps {
  className?: string
}

export function ComponentName({ className }: ComponentNameProps) {
  return (
    <section className={cn('w-full', className)}>
      {/* landing content */}
    </section>
  )
}
```

### Hard rules to enforce in every component

- **No hardcoded hex, rgb, rgba, or hsl** anywhere — use only Tailwind semantic token classes
- **No `/N` opacity modifier** on custom token colors (e.g. `text-accent/50` is BROKEN — use a pre-computed token instead)
- **No `dark:` variants** — the app uses runtime CSS vars, not Tailwind dark mode
- **No `bg-[var(--color-*)]` arbitrary syntax** — use the Tailwind class directly (e.g. `bg-bg-surface`)
- **No inline `style={{ color: '#...' }}`** — use `style={{ color: 'var(--color-*)' }}` for JS-computed colors
- **No direct `fetch()` calls** in components — use RTK Query hooks from `@/store`
- `'use client'` must be the **first line** (before all imports) when using React hooks or browser APIs
- Use `cn()` from `@/lib/utils` for all conditional class merging — never template-literal ternaries
- Always accept a `className` prop on the root element and pass it last to `cn()`
- Variant/size mappings are `Record<VariantType, string>` — never a ternary chain or switch

---

## Step 3 — Update barrel export (only for `--ui`)

Open `components/ui/index.ts` and add the new export:

```typescript
export { ComponentName } from './ComponentName'
```

Keep exports alphabetically sorted.

---

## Step 4 — Scaffold the test file (skip when `--no-test`)

Determine the correct test location:
| Source location | Test location |
|---|---|
| `components/ui/` | `tests/components/ui/<componentname>.test.tsx` or add to `tests/components/ui/ui-components.test.tsx` for small primitives |
| `components/audit/` | `tests/components/audit/<ComponentName>.test.tsx` |
| `components/landing/` | `tests/components/landing/<ComponentName>.test.tsx` |
| `components/layout/` | `tests/components/layout/<ComponentName>.test.tsx` |

For small `--ui` primitives with no dependencies, add to the existing `tests/components/ui/ui-components.test.tsx` file rather than creating a new file.

### Test template — stateless primitive

```typescript
import { render, screen } from '@testing-library/react'
import { ComponentName } from '@/components/ui/ComponentName'

describe('ComponentName', () => {
  it('renders children', () => {
    render(<ComponentName>Hello</ComponentName>)
    expect(screen.getByText('Hello')).toBeInTheDocument()
  })

  it('applies variant classes', () => {
    render(<ComponentName variant="secondary">Text</ComponentName>)
    expect(screen.getByText('Text')).toHaveClass('bg-bg-surface')
  })

  it('applies size classes', () => {
    render(<ComponentName size="lg">Text</ComponentName>)
    expect(screen.getByText('Text')).toHaveClass('px-4')
  })

  it('merges className prop', () => {
    render(<ComponentName className="custom-class">Text</ComponentName>)
    expect(screen.getByText('Text')).toHaveClass('custom-class')
  })
})
```

### Test template — component with RTK Query / store dependencies

```typescript
import { vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { geoApi } from '@/store/api/geoApi'
import { ComponentName } from '@/components/audit/ComponentName'

// Mock RTK Query hooks
const { useRunAuditMutationMock } = vi.hoisted(() => ({
  useRunAuditMutationMock: vi.fn(),
}))

vi.mock('@/store', () => ({
  useRunAuditMutation: useRunAuditMutationMock,
  useGetHistoryQuery: vi.fn(() => ({ data: [], isLoading: false })),
}))

function wrapper({ children }: { children: React.ReactNode }) {
  const store = configureStore({ reducer: { [geoApi.reducerPath]: geoApi.reducer } })
  return <Provider store={store}>{children}</Provider>
}

describe('ComponentName', () => {
  it('renders correctly', () => {
    useRunAuditMutationMock.mockReturnValue([vi.fn(), { isLoading: false }])
    render(<ComponentName />, { wrapper })
    expect(screen.getByText('Expected text')).toBeInTheDocument()
  })
})
```

---

## Step 5 — Validate

After writing the files:

1. Grep the new component file for any of: `#`, `rgba(`, `rgb(`, `hsl(`, `dark:`, `/20`, `/50`, `/30` on non-standard tokens → flag any found as violations
2. If `--ui`: confirm the component is exported from `components/ui/index.ts`
3. Confirm `'use client'` is on line 1 (before imports) if the component uses hooks
4. Confirm `className` prop is accepted and passed to `cn()` on the root element
5. Run verify-theme skill mentally: would this component pass with zero violations?

Print a summary of files created/modified and any variants/sizes the developer should customize.
