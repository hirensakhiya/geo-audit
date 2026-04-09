---
name: code-maintainability
description: Enforce repository coding maintainability standards before and after code changes. Use for file-size control, modularization checks, and reusable-component guidance.
argument-hint: [--audit-only]
allowed-tools:
  - Read
  - Grep
  - Glob
  - Edit
  - Write
  - Bash(find:*)
  - Bash(wc:*)
---

# code-maintainability — LOC, Modularity, and Reusability Guard

Arguments: $ARGUMENTS

- No args → audit and suggest/apply maintainability refactors while editing
- `--audit-only` → report only

---

## Policy Contract (must enforce)

Line-count thresholds and scope are defined in `.claude/rules/architecture.md` and
`.claude/rules/typescript-style.md` (File Size sections) — auto-loaded in main context.
For sub-agent invocations: `Read` those files first.

Summary: ≤300 lines target, 301-400 soft warning (needs rationale), >400 hard limit
(requires split/refactor or documented exception with: why split isn't practical now,
planned follow-up task, risk/maintenance acknowledgment).

---

## Required Behavior for Code Generation/Edits

- Prefer small, focused modules over monolithic files.
- Extract subcomponents when a component mixes rendering, orchestration, and business logic.
- Move repeated UI patterns into reusable components.
- Move non-UI logic into hooks or `lib/` helpers.
- Keep interfaces stable while refactoring internals.

Never intentionally increase a controllable code file beyond 400 lines without documenting an
exception note.

---

## Audit Procedure

1. Identify changed/target files.
2. Check LOC for controllable code files.
3. Flag files in `301-400` as modularization candidates.
4. Flag files `>400` as mandatory split/refactor candidates.
5. Report concrete extraction opportunities:
   - candidate subcomponents
   - helper function extraction
   - hook/lib boundaries

Suggested LOC scan command:

```bash
find app components lib hooks store context theme prompts types tests -type f \
  \( -name '*.ts' -o -name '*.tsx' -o -name '*.js' -o -name '*.jsx' \) -print0 \
  | xargs -0 wc -l | awk '$1>300 && $2!="total" {print $1 "\t" $2}' | sort -nr
```

---

## Output Format

When auditing, provide:

- Files over 300 lines (ordered by LOC)
- For each flagged file: why it is complex + suggested decomposition path
- Explicit callout if any file exceeds 400 lines
- Exception note template if split cannot be done immediately
