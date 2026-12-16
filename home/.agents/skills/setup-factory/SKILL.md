---
name: setup-factory
description: Configure Factory lead and worker models across harnesses. Use for /setup-factory or changing Factory roles.
---

Run `factory show`. Keep unspecified roles unchanged. Offer installed harnesses from `command -v codex claude opencode pi grok`. Ask which harness should lead and which should implement. For each selected harness use `factory models NAME` and show a short relevant selection, keeping exact IDs. Model lists and aliases do not prove account access. Recommend one capable lead and a cheaper worker.

Confirm the pair unless the user already specified it. Save with `factory setup --lead 'harness:model' --worker 'harness:model'` and verify with `factory show`. Never change global defaults or credentials. This applies to new `factory run "task"` launches. It cannot switch the current conversation's model. The worker receives task context in the same directory through its own CLI and account.
