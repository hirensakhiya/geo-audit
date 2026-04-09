---
name: search
description: >
  Smart search across the GEO Audit codebase, library docs, and the web.
  Routes to the most efficient tool: code-review-graph for callers/callees/imports,
  context7 for library API docs, filesystem MCP for file search, Grep for code
  content, WebSearch for current web info. Falls back gracefully when MCP is
  unavailable. Use instead of raw grep/glob for faster, more structured results.
argument-hint: '<query> [--code | --docs | --web]'
allowed-tools:
  - Grep
  - Glob
  - Read
  - WebSearch
  - WebFetch
  - mcp__code-review-graph__semantic_search_nodes
  - mcp__code-review-graph__query_graph
  - mcp__context7__resolve-library-id
  - mcp__context7__query-docs
  - mcp__filesystem__search_files
  - mcp__filesystem__read_file
---

Arguments: $ARGUMENTS

Flags:

- No flag → auto-detect best tool from query type
- `--code` → codebase only (code-review-graph → Grep → filesystem MCP)
- `--docs` → library documentation only (context7 → WebSearch)
- `--web` → web only (WebSearch → WebFetch)

Invoke the `search-agent` with this query and flag.
