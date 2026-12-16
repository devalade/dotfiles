---
name: factory
description: Use when the user requests Factory mode for low-cost, single-agent software delivery.
---

# Factory

Use the current model and session. No paid escalation, delegation or additional workflows by default. Respect project requirements and user permissions.

1. Identify one observable acceptance check. For a large request, finish one testable slice at a time until the requested scope is complete.
2. Search by symbol or error. Read the nearest implementation, caller and test as needed. Reuse context. Limit logs to the relevant failure and summary.
3. Reproduce bugs first. Make the smallest complete change following local patterns. Cover the behavior and a meaningful boundary. Avoid unrelated cleanup.
4. Run the focused check, then required project checks. Inspect the diff. If two attempts fail the same way, isolate the cause with a smaller experiment before editing again. Report a concrete blocker if stuck.
5. Report what changed, check results and remaining risk briefly. Skip progress essays, generated plans, ADRs and documentation trees unless requested or required.

For a harness switch, give a short handoff in chat with the goal, changed paths, last check and next step. Keep state in code and tests.
