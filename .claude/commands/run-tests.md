---
name: run-tests
description: >
  Run the GEO Audit test suite, implement missing tests, and update stale tests
  after code changes. Uses Vitest 4.x patterns from .claude/rules/testing.md.
  Correct mock hoisting order: vi.hoisted() → vi.mock() → imports. Never uses
  jest.* APIs, fireEvent, or real network calls. Tests live under tests/ only.
argument-hint: '[<file-or-dir>] [--coverage]'
allowed-tools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash(pnpm test:*)
  - Bash(pnpm test)
  - Bash(git diff:*)
  - Bash(git diff --name-only:*)
---

Arguments: $ARGUMENTS

Scope:

- No args → detect changed source files from `git diff HEAD --name-only`, run full suite
- `<file-or-dir>` → focus on tests for that specific source path
- `--coverage` → also run `pnpm test:coverage` and report coverage delta

Invoke the `testing-agent` with the scoped file list and any flags.
