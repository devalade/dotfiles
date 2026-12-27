# Verification Skills

Leading word: **verification-cli**. Verification answers correctness: does the thing do what it claims (checkout checks out)? It says nothing about performance or code quality — that comes later.

Control-glass (her Chrome DevTools Protocol skill for the Cursor agent window) is the template: teach the agent to run the app itself, take traces / heap snapshots, and read them — instead of you doing it by hand.

## The two components

1. **Repro CLI, shipped inside the skill.** Deterministic commands that launch the app, drive it to a state, and collect empirical evidence (traces, snapshots, logs). Never let agents hand-write one-off scripts per run — they drift.
2. **Evidence literacy.** Teach reading the output: which trace events matter, what a leak looks like in a heap snapshot, pass/fail thresholds (e.g. frame budgets, p95 targets).

Invest in the CLI until it handles edge cases. A flaky verifier destroys trust faster than no verifier.

## Formal verification (optional, far end)

Property / business-logic proofs are the hard end of this spectrum and still open research for most teams. You can go very far without them. Ship the empirical skill first.

## Build steps

1. Pick one repeatable check (perf trace, snapshot, e2e repro).
2. Wrap it in a CLI with stable flags and machine-readable output; store it in the skill directory.
3. Document thresholds and how to interpret failures in the skill (not in chat).
4. Require the agent to attach verifier output to every claim of "fixed".

Completion criterion: the agent reproduces the issue and collects evidence using only the skill's CLI, and its fix claim cites verifier output — no hand-rolled scripts, no "looks right".
