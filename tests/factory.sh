#!/usr/bin/env bash
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
export HOME="$tmp" PATH="$root/home/.local/bin:$tmp:$PATH"
mkdir "$HOME/.codex"
echo '{"models":[{"slug":"chosen"}]}' > "$HOME/.codex/models_cache.json"
cat > "$tmp/codex" <<'STUB'
#!/bin/sh
set -eu
test "$1" = -c
test "$2" = approvals_reviewer=auto_review
shift 2
test "$1" = exec && test "$3" = chosen && test "$FACTORY_ROLE" = lead || exit 1
factory worker 'bounded task'
STUB
cat > "$tmp/opencode" <<'STUB'
#!/bin/sh
set -eu
if [ "$1" = models ]; then echo provider/small; exit; fi
test "$3" = factory-worker
test "$5" = provider/small
test "$FACTORY_ROLE" = worker
if factory worker recursive 2>/dev/null; then exit 1; fi
echo delegated
STUB
chmod +x "$tmp/codex" "$tmp/opencode"
factory setup --lead codex:chosen --worker opencode:provider/small
test "$(factory run sample)" = delegated
if factory setup --lead codex:unknown 2>/dev/null; then exit 1; fi
factory show | grep -q codex:chosen
printf '\n\n\n\nn\n' | factory setup >/dev/null
test "$(factory run sample)" = delegated
factory setup --lead opencode:provider/small --worker codex:chosen
factory worker --dry-run sample | python3 -c 'import json, sys; assert json.load(sys.stdin)[:-1] == ["codex", "exec", "--model", "chosen"]'
echo "Factory routing and configuration checks passed"
