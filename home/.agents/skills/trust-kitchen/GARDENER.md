# Gardener

Leading word: **gardener**. The codebase is a garden: innocent workarounds propagate like a virus because agents copy what they see. One stray workaround becomes the de facto pattern within days.

Her cautionary tale: agents leaving explanatory comments to justify papering over the real problem instead of fixing it. The team banned that comment pattern in Dune — not because comments are evil, but because that specific pattern replicated.

## The lint-first instinct

When you correct an agent, react in this order:

1. **Stop the bleeding.** Write a lint rule (or compiler check, CI gate) against the bad pattern immediately — even if it doesn't fix existing instances.
2. **Clean the garden.** Get agents to remove existing instances so the codebase is copy-worthy again.
3. **Pave over it.** Refactor so the mistake becomes categorically impossible (see `ARCHITECTURE.md`).

## Gardener cadence

- Someone owns weed-patrol: new workarounds, copied comments, just-this-once hacks.
- Nip them before they propagate. "Small, innocent, one place" is exactly when to act.
- Mine human review comments for missing upper layers: every "don't do X" review remark should become a lint rule or architectural constraint.

Completion criterion: the corrected mistake has a lint/CI artifact (or an architecture change making it impossible), existing instances are cleaned or tracked, and the codebase state is one you'd be happy for an agent to copy verbatim.
