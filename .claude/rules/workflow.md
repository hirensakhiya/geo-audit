# Workflow Registry — GEO Audit

Auto-loaded in main conversations. Sub-agents: `Read` this file first if you need registry info.

---

## Agent Registry

| Agent              | File                                 | Model      | Invoke when                                                                                              |
| ------------------ | ------------------------------------ | ---------- | -------------------------------------------------------------------------------------------------------- |
| `code-reviewer`    | `.claude/agents/code-reviewer.md`    | sonnet-4-6 | After writing/modifying source files; before PR                                                          |
| `security-auditor` | `.claude/agents/security-auditor.md` | opus-4-6   | After changes to `app/api/`, `prompts/`, `next.config.ts`, `lib/supabase/`, `middleware.ts`, `supabase/` |
| `testing-agent`    | `.claude/agents/testing-agent.md`    | sonnet-4-6 | After any source file change — runs, implements, or updates tests                                        |
| `search-agent`     | `.claude/agents/search-agent.md`     | haiku-4-5  | Searching codebase, library docs, or web                                                                 |
| `manager-agent`    | `.claude/agents/manager-agent.md`    | opus-4-6   | Adding new agents/skills/rules/MCPs; syncing CLAUDE.md; auditing `.claude/`                              |

Auto-trigger: PostToolUse hooks in `.claude/settings.json` fire testing-agent and security-auditor automatically on matching file edits. No explicit invocation needed.

---

## Skill Registry

| Skill                              | Trigger                                                              |
| ---------------------------------- | -------------------------------------------------------------------- |
| `add-api-route`                    | Adding a new Next.js API endpoint                                    |
| `add-component`                    | Adding a new React component                                         |
| `add-migration`                    | Adding/modifying a Supabase DB table or column                       |
| `add-test`                         | Scaffolding a new Vitest test file                                   |
| `code-maintainability`             | File size audit; ≤300 line enforcement                               |
| `verify-theme`                     | After UI file changes — check for hardcoded colors, token violations |
| `supabase`                         | Any Supabase operation (auth, DB, migrations, MCP)                   |
| `supabase-postgres-best-practices` | Query/schema optimization, RLS design                                |

---

## Command Registry

| Command            | Invokes                  | Arguments                             |
| ------------------ | ------------------------ | ------------------------------------- |
| `/code-review`     | `code-reviewer` agent    | `[--staged \| --file <path>]`         |
| `/security-review` | `security-auditor` agent | `[--staged \| --file <path>]`         |
| `/run-tests`       | `testing-agent`          | `[<file-or-dir>] [--coverage]`        |
| `/search`          | `search-agent`           | `<query> [--code \| --docs \| --web]` |

---

## MCP Server Registry

| Server                | Config                                          | Primary tools                                                                             | Fallback              |
| --------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------- | --------------------- |
| `code-review-graph`   | Parent `CLAUDE.md`                              | detect_changes, get_review_context, get_impact_radius, query_graph, semantic_search_nodes | Grep + Read           |
| `context7`            | Global                                          | resolve-library-id, query-docs                                                            | WebSearch             |
| `supabase`            | `.mcp.json` (project_ref: dnritghiqcajbbsxzznj) | execute_sql, apply_migration, list_tables, generate_typescript_types                      | supabase CLI via Bash |
| `filesystem`          | `settings.json` (enabledMcpjsonServers)         | search_files, read_file, list_directory                                                   | Glob + Read           |
| `playwright`          | Global                                          | browser_navigate, browser_snapshot, browser_click                                         | —                     |
| `sequential-thinking` | Global                                          | sequentialthinking                                                                        | —                     |

---

## Calling Conventions

- **Agents reading rules**: Sub-agents start cold. Use `Read` on the specific rule file needed (e.g., `Read .claude/rules/security.md`). Do not assume rules are in context.
- **Agents reading skills**: Skills are not auto-loaded. Agents that delegate to a skill pattern should `Read` the SKILL.md file at runtime.
- **Commands → Agents**: Commands run in main context (rules are auto-loaded). Commands are thin entry points — they identify scope and invoke the agent.
- **Hooks → Auto-trigger**: PostToolUse hooks in `settings.json` output `additionalContext` that instructs the main conversation to invoke the relevant agent. No explicit command needed.
- **Permissions**: Shared auto-approvals are in `settings.json`. Machine-specific overrides go in `settings.local.json` (gitignored).
