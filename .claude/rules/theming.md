# Theming Rules — GEO Audit

The app uses a runtime CSS custom-property system. All color decisions flow from `theme/index.ts`
through CSS variables to Tailwind utility classes. Never short-circuit this chain.

---

## The Hard Rule

**Never hardcode hex, rgb, rgba, or hsl values in component files.**
Raw color literals belong in `theme/index.ts` only.

```ts
// wrong
className="text-[#4f46e5]"
style={{ color: '#4f46e5' }}

// correct
className="text-accent"
style={{ color: 'var(--color-accent)' }}
```

---

## Using Colors in Components

- Use **Tailwind semantic tokens** backed by CSS variables:
  ```
  bg-bg-base        bg-bg-panel       bg-bg-surface     bg-bg-input
  text-text-primary text-text-secondary text-text-muted  text-text-disabled
  border-border     border-border-subtle
  text-accent       bg-accent-surface  border-accent-border
  ```
- For contexts where Tailwind classes don't apply (SVG `stroke`/`fill`, JS-computed `style` props), use `var(--color-*)` directly:
  ```ts
  stroke={`var(--color-score-high)`}
  ```
- Use the helpers from `@/lib/utils` for score-derived colors:
  - `scoreColorClass(score)` → Tailwind class string (`text-score-high`, etc.)
  - `scoreColor(score)` → CSS var string (`var(--color-score-high)`, etc.)
- Score thresholds: ≥75 → `score-high`, ≥50 → `score-medium`, ≥25 → `score-low`, <25 → `score-critical`.

---

## Gradients

- All gradients are CSS variables: `--gradient-accent`, `--gradient-heading-text`, `--gradient-hero-bg`, etc.
- Apply via Tailwind's arbitrary property syntax:
  ```ts
  className = '[background:var(--gradient-accent)]'
  ```
- Never write `linear-gradient(...)` or `radial-gradient(...)` inline in component code.

---

## CSS Variable Naming Convention

| Token type    | Pattern                        | Example                                                   |
| ------------- | ------------------------------ | --------------------------------------------------------- |
| Color         | `--color-{category}-{variant}` | `--color-bg-base`, `--color-accent`, `--color-score-high` |
| Gradient      | `--gradient-{name}`            | `--gradient-accent`, `--gradient-hero-bg`                 |
| Border radius | `--radius-{size}`              | `--radius-md`, `--radius-full`                            |
| Font          | `--font-{name}`                | `--font-outfit`                                           |

---

## Adding a New Color Token

Three files must change together — if any is missing the token won't work:

1. **`theme/index.ts`** — add to the `AppTheme` interface, `darkTheme` object, and `themeToCssVars()` map.
2. **`tailwind.config.ts`** — add to `theme.extend.colors` using `var(--color-new-token)`.
3. Use the new Tailwind token in components.

---

## What NOT to Do

- No `dark:` Tailwind variants — the app uses a runtime CSS var system, not Tailwind's dark mode.
- No importing `darkTheme` directly in components — use `useTheme()` if you need token values in JS.
- No adding color classes not defined in `tailwind.config.ts` — they will not resolve to the correct CSS variables.

---

## White-Labelling / New Themes

To add a theme alongside `darkTheme`:

1. Create a new `AppTheme` object in `theme/index.ts`.
2. Add it to the `themes` record and extend the `ThemeName` union.
3. The `ThemeContext` applies CSS vars to `:root` automatically — no other changes needed.

---

## Reference Files

- `theme/index.ts` — all token definitions (`AppTheme`, `darkTheme`, `themeToCssVars`)
- `tailwind.config.ts` — `var()` color mappings and custom animations
- `context/ThemeContext.tsx` — runtime CSS var application
- `app/globals.css` — base CSS variable declarations
- `lib/utils.ts` — `scoreColorClass()` and `scoreColor()` helpers
