#!/usr/bin/env sh
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
REPO_ROOT="$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)"

cd "$REPO_ROOT"

if [ -z "${SUPABASE_PROJECT_REF:-}" ] && [ -f ".env.local" ]; then
  # shellcheck disable=SC1091
  . "./.env.local"
fi

if [ -z "${SUPABASE_PROJECT_REF:-}" ] && [ -f ".env" ]; then
  # shellcheck disable=SC1091
  . "./.env"
fi

if [ -z "${SUPABASE_PROJECT_REF:-}" ]; then
  echo "SUPABASE_PROJECT_REF is required. Set it in .env.local, .env, or your shell environment." >&2
  exit 1
fi

pnpm dlx supabase link --project-ref "$SUPABASE_PROJECT_REF" --workdir .
