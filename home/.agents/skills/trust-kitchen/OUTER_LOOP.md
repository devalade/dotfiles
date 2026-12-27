# Outer Loop + Craft Skills

Leading words: **outer-loop**, **craft-skills**. Inner loop (editor agents) and outer loop (bots reacting to the world) compound when they share the same infra.

Her setup: Grokbot on the outside (connectors: Slack, Sentry/Datadog, PlanetScale, etc.) plus Cursor automations and SDK bots on the inside — all reusing the same verification CLIs, feature maps, rules, and paved paths. Result: bots auto-reproduce bug reports and open real PRs.

## Outer loop

- Subscribe bots to event sources you already use: Slack threads, Sentry alerts, bug reports.
- Give them the same tools as inner-loop agents (verification CLI, feature map). No separate bespoke harness.
- Start with read-then-propose (repro + draft PR), not auto-merge. Earn autonomy with verifier pass rates.

## Craft skills (PSTAC-style)

Verification proves correctness; craft skills teach quality: debugging playbooks, feature-development workflows, performance budgets with real numbers. Collect them as a team repository of senior-engineer workflows — the kind of thing you'd otherwise repeat in chat.

## Build steps

1. Pick one recurring event (e.g. new Sentry issue, Slack bug thread).
2. Wire a bot that reproduces via the verification CLI, navigates via the feature map, and opens a PR citing evidence.
3. Reuse — don't fork — the inner-loop skill files so fixes compound in one place.

Completion criterion: an unattended event produces a reproduced, evidence-linked PR using shared skill files — zero private prompts, zero one-off scripts.
