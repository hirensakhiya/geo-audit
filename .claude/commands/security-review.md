---
name: security-review
description: >
  Run a security audit on GEO Audit code changes. Executes the 9-step checklist
  from .claude/rules/security.md: auth gates (getUser not getSession), prompt injection
  validation, env var exposure, input validation, Supabase client correctness,
  error leakage, security headers, XSS posture, and RLS defense-in-depth.
  Outputs CRITICAL/HIGH/MEDIUM/LOW findings with a PASS/FAIL verdict.
argument-hint: '[--staged | --file <path>]'
allowed-tools:
  - Read
  - Glob
  - Grep
  - Bash(git diff:*)
  - Bash(git status:*)
  - Bash(git diff --cached:*)
---

Arguments: $ARGUMENTS

Scope:

- No args → audit files changed since last commit (`git diff HEAD --name-only`)
- `--staged` → audit only staged files (`git diff --cached --name-only`)
- `--file <path>` → audit that specific file

Invoke the `security-auditor` agent with the scoped file list.
