---
name: trust-kitchen
description: Trust-kitchen guardrails for scaling coding agents without regressions. Use when setting up agent skills/infra, scaling from babysitting 1-5 agents to many parallel agents, correcting repeated agent mistakes, designing an agent-friendly codebase, adding verification for agent work, or building outer-loop bots.
---

# Trust Kitchen

Encode Lauren (Potato on X) — Cursor / SpaceX AI, "shipped 2000 PRs in a month" talk — into agent guardrails.

Thesis: don't scale agents, scale trust. Set up the kitchen (agents, tools, training, equipment) so well that the easy path is the right path. She prefers **Michelin kitchen** over "software factory": creative work, but line cooks, sous chefs, equipment, and ratios determine the outcome. You stop cooking components by hand; you stay responsible for the outcome.

This skill is a router. The top here is the ladder + hardening order. Load the topic file that matches the work; do not treat this summary as the whole method.

## The trust graph

- **1-to-5 agents:** you babysit every chat, constant course-correction, nothing happens without you. This is the hardest phase to exit because the exit is unclear.
- **~100 agents:** only safe after trust exists. Spawning 100 sub/cloud agents without trust yields slop PRs, regressions, bugs — and nobody is happy.
- You are the bottleneck until your knowledge lives in the environment (codebase, lint, rules, skills), not in your prompts.

Full ladder and exit criteria: [`TRUST_LADDER.md`](TRUST_LADDER.md).

## Hardening order (the money slide)

Whenever you correct an agent, push the fix up this stack in order. Never rely on a lower layer alone.

1. **Codebase / architecture** — make the bad pattern categorically impossible (data structures, boundaries, single paved path).
2. **Static analysis** — lint rule, compiler diagnostic, CI check. Stops the bleeding.
3. **Rules / bugbot / skills** — guidance. Agents sometimes skip these; enforceable only by convention.
4. **Style guide / human review** — weakest. Humans cannot review every line at agent rates. Mine reviews for missing upper layers, then harden upward.

## Topic routing

| If the work is... | Load... |
|---|---|
| Locating yourself on the trust graph, deciding what to build next | [`TRUST_LADDER.md`](TRUST_LADDER.md) |
| Teaching agents to prove their own work (repro + evidence) | [`VERIFICATION.md`](VERIFICATION.md) |
| Agents guessing at vague reports/screenshots, lost in the UI | [`FEATURE_MAP.md`](FEATURE_MAP.md) |
| Refactoring toward a codebase agents copy correctly by default | [`ARCHITECTURE.md`](ARCHITECTURE.md) |
| Weeds spreading (workarounds, copy-paste anti-patterns) | [`GARDENER.md`](GARDENER.md) |
| Auto-responding to Slack/Sentry/bug reports, compounding inner + outer loop | [`OUTER_LOOP.md`](OUTER_LOOP.md) |

## How to apply

1. **Locate on the ladder.** Still babysitting? Do not scale parallelism. Build the next trust layer instead (`TRUST_LADDER.md`).
2. **Correct upward.** Every agent correction ends in a codebase, lint, rule, or skill change — never just a chat retry (`GARDENER.md`).
3. **Verify before quality.** Correctness first via verification CLI + feature map; then craft/quality skills; then architecture lockdown (`VERIFICATION.md`, `ARCHITECTURE.md`).
4. **Compound.** Reuse the same infra for inner-loop (editor) and outer-loop (bots on events) work (`OUTER_LOOP.md`).

Completion criterion: every agent correction in the session produced an artifact at the highest feasible hardening layer, and the agent can repro + verify its own work without you.
