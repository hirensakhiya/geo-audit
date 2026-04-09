#!/usr/bin/env sh
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
REPO_ROOT="$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)"

cd "$REPO_ROOT"

"$REPO_ROOT/scripts/supabase-link.sh"
"$REPO_ROOT/scripts/supabase-db-push.sh"
