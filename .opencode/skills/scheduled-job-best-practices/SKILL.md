---
name: scheduled-job-best-practices
description: Patterns for resilient, non-interactive scheduled opencode jobs
---

## Use This Skill

Put this line at the very top of any scheduled job prompt:

@scheduled-job-best-practices

Then write your task below it.

## Core Principles

1. **No magic injection.** Do not assume placeholders like __TODAY__ exist. Compute runtime values using tools (bash) during the run.
2. **Non-interactive.** Scheduled jobs must not rely on QR codes, manual logins, or confirmation dialogs.
3. **Idempotent.** Make reruns safe (maintain a seen/state file; avoid duplicate messages).
4. **Observable.** Print a short summary at the end with status + outputs.
5. **Minimal side effects.** Write durable artifacts under outputs/ in the job workdir.

## Choosing a Session Policy

`schedule_job` REQUIRES an explicit `sessionPolicy` — there is no default.
Always ask the user which one fits their intent before scheduling; a silent
default leads to silent failures (job runs, TUI never refreshes). Pick by
what you want the run to feel like in the TUI:

| Policy          | When                                                                                  | Effect                                                                                 |
| --------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `current`     | "Stream into the chat where I'm scheduling from."                                     | Uses the calling tool's session. Permission rules of that session are unchanged.       |
| `existing`    | "Stream into a specific session I created earlier."                                   | Requires explicit `sessionId`. Session permissions unchanged.                        |
| `new-per-job` | "One fresh session that all fires of this job append to."                             | Plugin creates the session at schedule-time with auto-deny on `question`/`plan_*`. |
| `new-per-run` | "Each fire gets its own brand-new session."                                           | Runner creates a session per fire with the same auto-deny permissions.                 |

Notes:

- `current` and `existing` do NOT mutate session permissions — if the
  session was created interactively, it can still ask questions. Pick
  `new-per-job` / `new-per-run` when you need guaranteed silence.
- An explicit `sessionId` beats the calling-tool session: passing both is
  treated as "use this id".

## Delivery and Execution Policies

Two orthogonal flags control what the job actually does at fire time:

- `executionPolicy` (default: `headless-then-attach`):
  - `headless-then-attach` — run the prompt headlessly first, then attach
    output to the target session. Default.
  - `headless-only` — never attach. Use for non-interactive workers that
    only need to write artifacts.
- `deliveryPolicy` (default: `execute`):
  - `execute` — actually run the job. Normal mode.
  - `leave-message` — do NOT execute the prompt; only post a notification
    message into the session. Pair with an `existing`/`current` session
    so the user sees it.

`leave-message` skips execution entirely; only set it when you really
just want a heads-up dropped into a session.

## Auto-Permissions for new-per-* Sessions

When the plugin creates a session for you (`new-per-job` or
`new-per-run`), it bakes in:

- `question`     → `deny` for `*`
- `plan_enter`   → `deny` for `*`
- `plan_exit`    → `deny` for `*`

This is enforced server-side, so the model cannot stall the run by asking
for confirmation or entering plan mode. There is no public `PATCH` route
to mutate an existing session's permissions, which is why `current` /
`existing` are not modified.

## Env Parity

At schedule-time the plugin captures the **full terminal env** as a
per-job snapshot, minus a small denylist
(`OPENCODE_PERMISSION`, `OPENCODE_SCHEDULER_RUN_ID`, `OLDPWD`,
`PWD`, `SHLVL`, `_`). The snapshot lives in `job.json`; the OS
scheduler entry (launchd plist, systemd unit, cron preamble) only
gets the bootstrap env (`PATH`, `HOME`, `USER`, `SHELL`).
`supervisor.pl` merges the full snapshot back into `%ENV` before
exec.

What this fixes:

- `env: node: No such file or directory` on hosts using NVM / asdf /
  mise / Volta / Bun without baking only PATH.
- Lost MCP / plugin tokens (`OPENCODE_API_KEY`, MCP server credentials,
  etc.) — they carry over because the snapshot is full.

You do not have to do anything in the prompt. If a particular env var
should NOT be carried, scrub it from the calling shell BEFORE running
`schedule_job`, or extend the denylist in your `.opencode/config` env
section.

## Remote Sessions (attachUrl)

To run against a remote opencode server, pass `attachUrl`. The plugin
will use REST against that URL for both session creation
(`new-per-job`) and verification (`current` / `existing`). Without
`attachUrl`, all session work goes through the in-process plugin
client, which does NOT need an open HTTP port.

At fire-time, when the job has no persisted `attachUrl`, the runner
also consults the F5 plugin-side runtime registry
(`~/.local/share/opencode/runtime/<pid>.json`). Every opencode that
loads this plugin and is reachable externally publishes its own
entry there, so a sibling TUI launched with `--port` can become the
delivery target automatically — you only need to pass `attachUrl`
explicitly for cross-host or otherwise non-discoverable targets.

To make every opencode start register itself automatically (without
adding `--port` to every shell alias), run `install_server_config`
once. It writes `server.port: 0` (= try 4096, then OS-assigned
random) into `~/.config/opencode/opencode.json`. The tool is
two-step (preview → confirm) and idempotent — see README.

## Runtime Values: Dates

If you need local dates, compute them at runtime.

### macOS

~~~bash
TODAY="$(date +%F)"
TOMORROW="$(date -v+1d +%F)"
~~~

### Linux

~~~bash
TODAY="$(date +%F)"
TOMORROW="$(date -d 'tomorrow' +%F)"
~~~

### Portable snippet

~~~bash
if [ "$(uname)" = "Darwin" ]; then
  TODAY="$(date +%F)"
  TOMORROW="$(date -v+1d +%F)"
else
  TODAY="$(date +%F)"
  TOMORROW="$(date -d 'tomorrow' +%F)"
fi
~~~

If timezone matters, set TZ explicitly (example: TZ=America/Los_Angeles date +%F).

## Preflight Checklist

Before doing any expensive work:

- Confirm required tools are available (browser, network, etc).
- Confirm required env vars exist (source .env only if needed).
- If a dependency is missing/offline, stop early and emit a single concise reason.

## Notifications (Telegram)

Prefer the Telegram Bot API (non-interactive) over web.telegram.org.

## Output Contract

End every run with a compact summary:

- Status: success | skipped | failed
- Reason (1 line)
- Outputs written (paths)
- Notifications sent (message_id, chat_id) if applicable

## Idempotency Pattern

When notifying about “new” items (deals, alerts, etc.):

- Store a seen list in outputs/<job>/seen.json
- Only notify on items not in seen.json
- Update seen.json after sending
