---
name: code-review
description: >
  Run a senior-engineer code review against all GEO Audit project rules.
  Checks architecture layer boundaries, TypeScript style, component patterns,
  theming tokens, API route conventions, state management, and file size limits.
  Uses code-review-graph MCP for risk-scored analysis before reading source.
argument-hint: '[--staged | --file <path>]'
allowed-tools:
  - Read
  - Glob
  - Grep
  - Bash(git diff:*)
  - Bash(git log:*)
  - Bash(git status:*)
  - mcp__code-review-graph__detect_changes
  - mcp__code-review-graph__get_review_context
  - mcp__code-review-graph__get_impact_radius
  - mcp__code-review-graph__query_graph
  - mcp__code-review-graph__semantic_search_nodes
---

Arguments: $ARGUMENTS

Scope:

- No args → review all files changed since last commit (`git diff HEAD --name-only`)
- `--staged` → review only staged files (`git diff --cached --name-only`)
- `--file <path>` → review that specific file

Invoke the `code-reviewer` agent with the scoped file list.
