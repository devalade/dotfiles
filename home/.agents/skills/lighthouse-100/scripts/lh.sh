#!/usr/bin/env bash
# Usage: lh.sh <url> [runs]
# Runs Lighthouse (all categories) <runs> times (default 3) on mobile and desktop and prints
# each category's median. For a form factor whose median performance is below 100 it also
# prints, from its median run, the metrics, the fixes ranked by savings and any layout shifts.
# Reports land in .lh/<url-slug>/<form>-<n>.json. Needs Node, jq and Chrome.
# Set LH_VERSION to keep the same Lighthouse across a whole task.
set -euo pipefail
URL=$1
RUNS=${2:-3}
V=${LH_VERSION:-$(npm view lighthouse version)}
OUT=.lh/$(printf '%s' "$URL" | sed -E 's#^https?://##; s#[^A-Za-z0-9]+#_#g; s#_$##')
rm -rf "$OUT" && mkdir -p "$OUT"
echo "lighthouse $V  $URL"

for f in mobile desktop; do
  for i in $(seq "$RUNS"); do
    npx -y "lighthouse@$V" "$URL" --quiet --output=json --output-path="$OUT/$f-$i.json" \
      --chrome-flags="--headless=new" $([ "$f" = desktop ] && echo --preset=desktop)
  done
  jq -s -r --arg f "$f" 'def med: sort | .[length / 2 | floor];
    . as $all | "\($f): " + ([.[0].categories | keys[]] | map(. as $c |
      "\($c) \([$all[].categories[$c].score * 100 | round] | med)") | join("  "))' "$OUT/$f"-*.json
done

for f in mobile desktop; do
  MED=$(for j in "$OUT/$f"-*.json; do echo "$(jq '.categories.performance.score' "$j") $j"; done \
    | sort -n | sed -n "$(( (RUNS + 1) / 2 ))p" | cut -d' ' -f2)
  [ "$(jq '.categories.performance.score' "$MED")" = 1 ] && continue
  echo "--- $f below 100, median run $MED ---"
  jq -r '.audits | ["first-contentful-paint","largest-contentful-paint","total-blocking-time","cumulative-layout-shift","speed-index"][] as $k
    | "  \($k) \(.[$k].displayValue) (score \(.[$k].score))"' "$MED"
  jq -r '.audits["lcp-breakdown-insight"].details.items[]?
    | if .type == "node" then "  LCP element: \(.snippet[0:160])"
      else "  LCP phases: \([.items[] | "\(.label) \(.duration | round) ms"] | join(", "))" end' "$MED"
  echo "  fixes, biggest first:"
  jq -r '[.audits[] | select(.score != null and .score < 1 and .metricSavings != null)
    | . + {gain: ((.metricSavings.LCP // 0) + (.metricSavings.FCP // 0) + (.metricSavings.TBT // 0))}
    | select(.gain > 0 or (.metricSavings.CLS // 0) > 0)]
    | sort_by(-.gain) | .[] | "  \(.id)  \(.metricSavings)  \(.title)"' "$MED"
  jq -r '.audits["layout-shifts"].details.items[]?
    | "  shift \(.score * 1000 | round / 1000)  \(.node.selector // "?")  cause: \([.subItems.items[]? | "\(.cause) \(.extra.value // "")"] | join(", "))"' "$MED"
done
