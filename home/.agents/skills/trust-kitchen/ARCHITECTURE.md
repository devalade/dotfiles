# Agent-Friendly Architecture

Leading word: **paved-path**. The codebase is the best memory: agents extend whatever patterns sit in their context window. They will not refactor toward your ideals; they will copy what they see.

Her Dune framework (powers their Grokbot) is the template: a locked-down client architecture where the shortcut is the correct path — even if it annoys humans.

## Principles

- **Single paved path.** One blessed way per task (one folder layout, one entry/route shape, one import direction). Agents should never have to choose between three equal patterns.
- **Easy = right.** Design the framework so the laziest copy-paste lands on the correct pattern. Agents love shortcuts — pave the shortcut.
- **Enforce boundaries in code, not docs.** Example: main-process vs renderer code in Electron kept apart via the import/dependency graph, because renderer work over ~16ms (60fps) / ~8ms (120fps) janks the UI. Accidental renderer imports caused real perf bugs; architecture made them impossible.
- **Delete tech debt first.** Every leftover workaround becomes a template. Co-locate features, fix data structures/algorithms before adding guidance.
- **Design for non-engineers.** Designers, PMs, CEOs will ship via agents. The codebase must produce good code even piloted with almost no context.

## Refactor steps

1. Find the three most-copied patterns (good and bad) in the touched area.
2. Collapse the good one into a single location/shape; delete or isolate the rivals.
3. Encode the boundary so violation fails loudly (import lint, type boundary, codegen) — not a wiki note.

Completion criterion: a fresh agent with minimal context, shown only the touched area, reproduces the blessed pattern on the first try — and the bad pattern is unrepresentable or fails fast.
