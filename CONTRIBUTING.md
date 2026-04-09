# Contributing

This document defines the working format for changes in this repository.

## Local Setup

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Before running features that depend on Supabase, set valid env values in `.env.local` and run:

```bash
pnpm run supabase:sync
```

## Coding Format

- Use TypeScript with strict types; avoid `any` unless there is a clear reason.
- Use the `@/` alias for internal imports.
- Keep components focused and composable.
- Keep API handlers explicit about validation and auth checks.
- Do not commit secrets or real API keys.

## Code Maintainability Standards

Apply these limits to controllable repository-authored code files (source + tests), including
`app/`, `components/`, `lib/`, `hooks/`, `store/`, `context/`, `theme/`, `prompts/`, `types/`,
and `tests/`.

Exclude generated/non-author-controlled artifacts such as lockfiles and build/VCS outputs
(`pnpm-lock.yaml`, `.next/`, `coverage/`, `.git/` internals).

- Target: keep each controllable code file at `<=300` lines.
- Soft warning: `301-400` lines requires modularization review and rationale in the change/PR note.
- Hard limit: `>400` lines requires split/refactor unless an explicit exception is documented.

When files grow, prefer:

- Extracting subcomponents when a component mixes multiple responsibilities.
- Moving repeated UI patterns into reusable components.
- Moving non-UI logic into hooks or `lib/` helpers.

If a file must remain `>400` lines, include this exception note in the PR:

1. Why split is not practical right now.
2. Planned follow-up refactor task.
3. Risk/maintenance impact acknowledgment.

Quick LOC scan command:

```bash
find app components lib hooks store context theme prompts types tests -type f \
  \( -name '*.ts' -o -name '*.tsx' -o -name '*.js' -o -name '*.jsx' \) -print0 \
  | xargs -0 wc -l | awk '$1>300 && $2!="total" {print $1 "\t" $2}' | sort -nr
```

## Required Checks Before Commit

Run these from repo root:

```bash
pnpm format
pnpm lint
pnpm test
```

Note: pre-commit hooks run `pnpm format` and stage formatting changes automatically.

## Change and PR Format

Each change should include:

1. What changed.
2. Why it changed.
3. How it was tested.

For UI changes, include a screenshot or short recording in the PR description.
For API or data-flow changes, include a concise request/response or behavior note.
