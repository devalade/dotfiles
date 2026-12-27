---
name: reflect
description: Spawn three parallel review subagents over the active transcript, surface learnings, and route each to a concrete edit on an existing skill. Use when the user says reflect.
disable-model-invocation: true
---

# Reflect

Mine the current conversation for durable learnings, then route them into skill edits.

Invoke when the user says "reflect" or "/reflect". Skip when the conversation is trivial, off-topic, or already covered by an existing skill the parent followed correctly. One-offs are not learnings.

## 1. Locate the active transcript

Before fanning out, find this conversation's transcript in the OpenCode session store: `~/.local/share/opencode/opencode.db`, read-only via `sqlite3 "file:$HOME/.local/share/opencode/opencode.db?mode=ro"`. The current chat is the most recently updated `session` row for this directory; its messages live in `message`/`part`. Read only sessions whose `directory` is this workspace; other directories are unrelated private chats. `~/.agents/autoresearcher/extract.py` shows the read pattern.

```bash
sqlite3 "file:$HOME/.local/share/opencode/opencode.db?mode=ro" \
  "select id, title, time_updated from session where directory = '<this workspace>' order by time_updated desc limit 10;"
```

Take the newest session whose content matches the conversation's opening user prompt; subagent chats carry a `parent_id` and count as part of it. If none matches, pass a tight digest of the session instead.

## 2. Spawn three reviewers in parallel

One message, three subagent spawns (`background: true`) on the `general` subagent. Reviewers need MCP access to look up the tickets, chat threads, and observability traces the transcript references.

OpenCode sets models per subagent, not per call; review spawns use `poteto-judge` (judgment and divergent lenses) and `poteto-agent` (tooling lens). See `~/.agents/skills/poteto-mode/references/opencode-models.md`. Follow the Subagents section of the **poteto-mode** skill for spawn defaults.

| Lens | Subagent | Prompt template |
|---|---|---|
| Judgment | `poteto-judge` | `references/judgment-reviewer.md` |
| Tooling | `poteto-agent` | `references/tooling-reviewer.md` |
| Divergent | `poteto-judge` | `references/divergent-reviewer.md` |

Pass each template verbatim, substituting the transcript path or digest where marked. Reviewers return findings in the subagent result body.

## 3. Synthesize

One subagent spawn on `poteto-judge`. It spot-verifies citations through MCP. Pass `references/synthesizer.md` verbatim, with each reviewer's full output inlined where marked. It returns an Accepted / Rejected / Backlog list.

## 4. Structural enforcement check

Move any Accepted item that a lint rule, script, metadata flag, or runtime check would enforce more reliably to Backlog. See the **encode-lessons-in-structure** principle skill.

## 5. Apply

Present the synthesizer's full Accepted / Rejected / Backlog output and wait for explicit approval before applying any Accepted edit. The user picks the subset and may redirect routings. Skill changes affect every future agent in the org. Do not auto-apply.

File each Backlog item to your team's devex or backlog tracker without waiting. Only the Accepted list waits for approval.

Follow each approved row's Routing exactly:

- Trivial existing-skill edit (a one-line bullet, a tightened sentence, a stale fact corrected): the parent does it directly.
- Substantive existing-skill edit (a new section, a new pattern table, more than ~10 lines): hand to the `authoring-a-skill` playbook and the **writing-great-skills** skill, and run their draft / test / iterate loop.
- `tune description: <skill path>` (the skill exists but didn't trigger when it should have): hand to the **writing-great-skills** skill's description work.
- `new skill via the authoring playbook: <kebab-name>`: hand creation to the `authoring-a-skill` playbook. Do not invent the shape ad hoc.

If your environment ships a SKILL.md validator, run it on every touched skill before declaring done.

## 6. Summarize for the user

Short list, no preamble:

- Edits applied: `<skill path>`. What changed, one line each.
- New skills created: `<skill path>`. One line each (rare).
- Backlog filed to the devex tracker: `<issue title>` (`<tags>`). One line each.
- Dropped: one line per rejected finding + reason from the synthesizer.
