# Trust Ladder

Leading word: **trust-ladder**. Climbing means agents succeed without you in the loop.

## The rungs

- **Rung 1 — babysit (1 to 5 agents).** Every chat needs course-correction. Agents do the wrong thing unattended. Hardest rung to exit because progress is invisible.
- **Rung 2 — trusted solo.** One agent completes bounded tasks with verification, no mid-run rescue.
- **Rung 3 — parallel crew.** Many agents work concurrently from shared infra (rules, skills, feature map) without cross-contamination.
- **Rung 4 — outer loop.** Bots respond to events (Slack threads, Sentry alerts, bug reports) and open real PRs.

Do not jump rungs. Parallelism without trust multiplies defects, not output.

## How to climb

1. Name the current rung with evidence (last 5 agent runs: how many needed rescue?).
2. Build exactly one missing trust artifact for the next rung: verification CLI, feature map, lint rule, paved-path refactor, or outer-loop subscription.
3. Re-run the same task class and count rescues. Advance only when rescues hit zero twice in a row.

## Correction rule

Every correction is a trust deposit or a wasted chat. A correction that ends as chat text evaporates. A correction that ends as a codebase constraint, lint rule, or skill compounds.

Completion criterion: current rung is named with run evidence, and each correction in the session names the artifact it produced (file + layer) or is explicitly marked throwaway.
