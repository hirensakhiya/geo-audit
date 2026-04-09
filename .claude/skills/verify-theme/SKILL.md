---
name: verify-theme
description: Audit and fix the GEO Audit white-label theme for consistency. Use when the user asks to verify the theme, check for hardcoded colors, audit white-labelling, or fix theme inconsistencies. Also use after any component edits that touch colors, borders, or backgrounds.
argument-hint: [--fix]
allowed-tools:
  - Read
  - Grep
  - Glob
  - Edit
  - Write
  - Bash(find:*)
  - Agent
---

# verify-theme — GEO Audit White-Label Theme Auditor

Arguments: $ARGUMENTS

- No args → audit only, print report
- `--fix` → audit then auto-fix all violations

## Scope boundary

This skill is only for theme/tailwind/white-label visual token correctness.
It must not be used to enforce general coding standards such as file size limits, modularization,
or reusable-component architecture. Those are handled by the coding standards rules/skill docs.

---

## Theme architecture (single source of truth)

```
theme/index.ts  ──►  themeToCssVars()  ──►  CSS custom props (--color-*, --gradient-*)
                                                      │
                                              globals.css :root
                                                      │
                                         tailwind.config.ts colors: { token: 'var(--color-*)' }
                                                      │
                                    Components  className="bg-bg-surface text-text-primary ..."
```

Every color in every component **must** flow through this chain. Anything that doesn't is a violation.

---

## Step 1 — Load canonical token list (parallel reads)

Read simultaneously:

- `theme/index.ts` — extract every key from `AppTheme.colors` and `AppTheme.gradients`
- `tailwind.config.ts` — extract every key under `theme.extend.colors`
- `app/globals.css` — extract every `--color-*` and `--gradient-*` var in `:root`

**Chain integrity check:** Every token in `theme/index.ts` must appear in BOTH `tailwind.config.ts` AND `globals.css`. Flag any that are missing from either.

---

## Step 2 — Scan all component files

Glob: `components/**/*.tsx` and `app/**/*.tsx` (skip `app/api/`)

For each file detect these violation types:

### BROKEN — silently renders wrong

**B1 · Opacity modifier on CSS-variable color**
Pattern: any Tailwind class ending in `/N` where the color name is a custom token (not standard Tailwind like `gray`, `red`, `blue`, `green`, `slate`, etc.)
Examples: `border-accent/20`, `bg-text-primary/50`, `text-score-high/40`, `bg-accent-surface/40`
Why: Tailwind cannot decompose `var(--color-*)` into RGB channels → class is silently ignored → falls back to `currentColor` (white).
Fix: Use the pre-computed token (e.g. `border-accent/20` → `border-accent-border`) or `border-[rgba(...)]` if no token exists.

**B2 · Dynamic Tailwind class via template literal**
Pattern: `` `border-[${expr}]` `` or `` `text-${variable}` `` in className
Why: Tailwind JIT cannot statically analyse runtime strings → class never generated.
Fix: Use inline `style={{ borderColor: 'var(--color-score-high)' }}` for dynamic values.

### HARDCODED — bypasses theme, breaks white-labelling

**H1 · Hardcoded Tailwind named colors**
Patterns to flag: `text-white`, `bg-white`, `text-black`, `bg-black`, `text-gray-\d+`, `bg-gray-\d+`, `border-gray-\d+`, `text-green-\d+`, `bg-red-\d+`, `text-blue-\d+`, etc.
Exceptions (intentional):

- `GoogleIcon.tsx` — Google brand colors required by branding guidelines
- `white` Button variant `bg-white` — backed by `--color-white-button-*` tokens
  Fix: Map to theme token (e.g. `text-white` on gradient → `text-text-on-accent`).

**H2 · Hardcoded hex in inline style**
Pattern: `style={{ color: '#...', background: '#...' }}`
Fix: `style={{ color: 'var(--color-accent)' }}`

**H3 · Hardcoded rgba in inline style**
Pattern: `style={{ borderColor: 'rgba(...)', background: 'rgba(...)' }}`
Fix: Use matching CSS variable e.g. `'var(--color-accent-border-subtle)'`

**H4 · Hardcoded rgba in Tailwind arbitrary value**
Pattern: `bg-[rgba(...)]`, `border-[rgba(...)]` in className strings
Fix: Replace with matching token class (e.g. `bg-bg-subtle`, `border-danger-border`).

**H5 · Arbitrary CSS variable in className**
Pattern: `bg-[var(--color-bg-surface)]` instead of `bg-bg-surface`
Fix: Use the registered Tailwind token class directly.

### MISSING_TOKEN

**M1 · CSS variable used but not in theme**
Pattern: any `var(--color-*)` or `var(--gradient-*)` string in any component file that does NOT appear in `themeToCssVars()` output keys in `theme/index.ts`.

---

## Step 3 — Print the report

```
╔══════════════════════════════════════════════════╗
║       GEO AUDITOR — THEME AUDIT REPORT           ║
╚══════════════════════════════════════════════════╝

CHAIN INTEGRITY
  theme/index.ts tokens : N
  tailwind.config.ts    : N  ← missing: [list] if any
  globals.css vars      : N  ← missing: [list] if any

VIOLATIONS  (N total)

  BROKEN
    components/ui/Badge.tsx:14  border-accent/20  →  use border-accent-border

  HARDCODED
    components/layout/Sidebar.tsx:43  text-white  →  use text-text-on-accent

  MISSING_TOKEN
    components/audit/Foo.tsx:22  var(--color-foo-bar) not in theme

  INTENTIONAL (skip)
    components/landing/GoogleIcon.tsx  Google brand colors

CLEAN FILES
  components/ui/Button.tsx
  components/ui/ScoreRing.tsx
  ...
```

If zero violations: print "✓ Theme is clean — all colors flow through the theme system."

---

## Step 4 — Fix (only when `--fix` in $ARGUMENTS)

For each BROKEN and HARDCODED violation:

1. Read the file (if not already read).
2. Apply the minimal fix using the Edit tool.
3. If no existing token covers the fix, add one through the full chain:
   - `AppTheme` interface in `theme/index.ts`
   - Value in `darkTheme.colors` or `darkTheme.gradients`
   - Entry in `themeToCssVars()` in `theme/index.ts`
   - CSS var in `app/globals.css` `:root` block
   - Tailwind key in `tailwind.config.ts` colors
     Then use the new token in the component.
4. After all edits, re-grep the modified files to confirm zero remaining violations.
5. Print a concise diff-style summary of every change made.

---

## Hard rules (never violate these)

- Never use `/N` opacity modifier on a CSS-variable-backed Tailwind token.
- Never put `border` in the Button base class — only in individual variants.
- Never use `bg-[var(--color-*)]` arbitrary syntax — use the Tailwind token class.
- Never invent a new token if an existing one already covers the use case.
- Never touch `GoogleIcon.tsx` colors.
- Never remove the `bg-white` in the `white` Button variant — it is intentionally white and backed by `--color-white-button-*` tokens.
