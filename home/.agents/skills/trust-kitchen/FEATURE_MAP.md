# Feature Maps

Leading word: **feature-map**. A feature map is materialized memory: a sitemap for agents describing what the app does and how a user reaches it.

Build one the moment agents can run the app (verification works) but still guess at vague inputs — a Slack report, a cropped screenshot, three cryptic words.

## Contents

For each feature, record:

- What it does (one line, user language).
- How to reach it: routes / entry points, keyboard shortcuts, DOM selectors or accessible names to click, in order.
- What "working" looks like: expected UI states, key network calls, verifier commands to confirm.

## Storage and upkeep

- Store the map in the skill directory in the repo ( Markdown or JSON — one format, not both).
- Add an automation that refreshes it (diff routes / shortcuts / selectors on a schedule or post-merge). A stale map is worse than none because agents trust it.
- Pair it with the verification CLI: map says *where to go*, CLI says *how to prove it*.

Completion criterion: given only a vague report ("checkout is slow"), the agent navigates to the right feature via the map and attaches verifier evidence — without asking you where the feature lives.
