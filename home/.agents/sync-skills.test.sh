#!/usr/bin/env bash
set -euo pipefail
fixture="$(mktemp -d)"
trap 'rm -rf "$fixture"' EXIT
export HOME="$fixture/home"
mkdir -p "$fixture/skills/active" "$fixture/skills/paused" "$HOME/.agents/skills-archive/paused"
cp "$(dirname "$0")"/{sync-skills.sh,skills-lib.sh} "$fixture/"
touch "$fixture/skills/active/SKILL.md" "$fixture/skills/paused/SKILL.md"
bash "$fixture/sync-skills.sh" --force >/dev/null
for root in .agents .claude .pi/agent .config/opencode .codex; do
  test -f "$HOME/$root/skills/active/SKILL.md"
  test ! -e "$HOME/$root/skills/paused"
done
rmdir "$HOME/.agents/skills-archive/paused"
bash "$fixture/sync-skills.sh" --force >/dev/null
test -f "$HOME/.codex/skills/paused/SKILL.md"
echo "Archive and restore passed"
