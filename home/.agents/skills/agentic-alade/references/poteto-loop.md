# Operating loop

Use compact Poteto. Reuse prior context and consult only the reference needed for the current decision. Keep required project checks. Use full Poteto only on explicit request.

## Subagent policy

When authorized, consider delegation for independent work such as:

- Exploration of an unfamiliar subsystem (`how`, `zoom-out`).
- Independent verification of a claim (`verify-this`, `dogfood`).
- Parallel, bounded, non-overlapping work with one owner per file.
- Adversarial review of a design (`interrogate`) or a code bakeoff (`arena`).

Never delegate:

- Taste calls, naming, product scope, or anything the user must decide.
- Work that needs a running browser session and a human eye, unless the subagent
  can attach evidence.
- A task whose output you cannot verify from its summary.

Each delegation names the deliverable, the acceptance check, and the files it
owns. A subagent claiming success is a claim; verify the artifact.

## Decision discipline

- If a question can be answered by running something (timing, layout, output,
  whether an eval separates), run it instead of asking. Bring back a result,
  not a decision.
- Ask the human only for product calls, preference, money, or destructive
  actions.
- When you change your mind, say which evidence changed it.

## Proof discipline

Every "done" carries one of:

- a command and its output,
- a URL and its status,
- a screenshot,
- a failing-then-passing test.

For this stack specifically: `pnpm lint`, `pnpm typecheck`, a real
request against the deployed URL, and one log read after that request. A
visual change also carries a before/after pair, and a flow change carries the
scenario row id it turns green.

Continuous proof is `.agentic_alade/scripts/quality.sh`: fast on commit, smoke on deploy,
watch nightly, one JSON line per run in `.agentic_alade/quality.log`. A red row names
itself and fails the loop.

## Reply style

Short. Yes/no first, then detail. Lists over prose. No em dashes. One idea per
line in the terminal. Name the file and line when discussing code. No process
narration, no filler, no restating the request.

## Repo hygiene

- `AGENTS.md` at the root: stack, deploy owner, commands, design rules, and the
  lint instruction.
- Store project verification helpers under `.agentic_alade/scripts/`.
- A decision log only when stakes justify it; link it from `AGENTS.md`.
- Commit the lock files that make a deploy reproducible (`void.lock.json`);
  ignore generated Cloudflare config.
