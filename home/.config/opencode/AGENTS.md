<!-- context7 -->

## OpenCode version and config

- We run OpenCode **V2** (`opencode2`). Answer and configure for V2; do not use V1 docs or syntax (opencode.ai/v2/docs is the source of truth; opencode.ai/config.json schema may describe V1).
- `opencode` is aliased to `opencode2` in `~/.zshrc`; nvim `<leader>to` launches `opencode2 --auto` (V2 flag; V1's `--dangerously-skip-permissions` does not exist).
- V2 config key is `plugins` (plural, array), NOT V1's `plugin`. Local discovery also scans `~/.config/opencode/plugins/`.
- `~/.config/opencode/opencode.json` is local-only (not stowed; contains API keys/secrets). Edit it live, never commit it.
- Secrets in opencode.json use `{env:NAME}` substitution (e.g. `CONTEXT7_API_KEY`, `ZAI_CODING_PLAN_API_KEY`); never write literal keys into the file.
- `{env:NAME}` resolves from the **background service's** environment: after adding/rotating a key, update `~/.zshrc` and run `opencode2 service restart`, or the literal `{env:...}` string is sent instead of the key.

## Git commits

- Commit implementation work atomically: each commit should contain one coherent change that can be reviewed and reverted independently.
- Keep unrelated refactors, generated artifacts, documentation updates, and user-owned work out of a commit unless they are required for that same coherent change.
- Use commit messages that describe the observable outcome of the atomic change.

## TypeScript and JavaScript lint contract

Every TypeScript or JavaScript project you scaffold or own uses Oxlint with `@cloudflare/oxlint-config` as its base, from the first commit. Do not hand-roll a rule set or rely on Oxlint's category defaults. Leave a third-party repository's established lint stack alone unless the user asks to migrate it.

- Install `oxlint@^1.94.0`, `tsrs@0.25.0-ts7.1.0-beta`, and `@cloudflare/oxlint-config` as dev dependencies (Node 22.18+ or 24+). `tsrs` is what makes the type-aware rules run.
- `oxlint.config.ts` starts as `defineConfig({ ...cloudflare })`. When adding project rules, spread `cloudflare.rules`; never replace it. Spread `cloudflare.overrides`, `cloudflare.ignorePatterns`, and `cloudflare.jsPlugins` too. Replacing `jsPlugins` drops the preset's nkzw plugins and Oxlint fails to parse.
- New repo: run `node ~/.agents/skills/agentic-alade/scripts/setup-lint.mjs --shadcn --baseline` instead of hand-writing the config. It installs the pinned deps, writes the config, adds scripts, and refuses to overwrite an existing config.
- After any Oxlint, `tsrs`, or preset upgrade, run `node ~/.agents/skills/agentic-alade/scripts/verify-lint-fixture.mjs`. It proves all 14 expected rules still fire.
- Write code that passes without disabling a rule: `===` and `!==` including null checks (`x === null || x === undefined`), braces on every block, top-level `import type`, no `any` or `!` without real narrowing, every promise awaited or returned (or `void promise.catch(...)` with a reason), no async callbacks in `forEach` or JSX attributes, `throw new Error(...)`, exhaustive switches, no `eval`, no self-import, no `console` in app paths.
- Keep `tsc --noEmit` as a separate command. Type-aware lint does not replace compiler diagnostics.
- Never make lint pass by turning a rule off, weakening `error` to `warn`, adding `any`/`as`/`!`, or using a broad disable. Fix the code. A rule exception is scoped to files, has a written reason, and gets its own commit.
- In an existing repo, adopt the preset in a passing baseline with new rules temporarily off, then enable one rule per commit, one PR, squash on merge.
- Report the lint and typecheck result. A green claim without the command output is not proof.
- Details and rule-by-rule fixes: `~/.agents/skills/agentic-alade/references/lint.md`.

Use Context7 MCP to fetch current documentation whenever the user asks about a library, framework, SDK, API, CLI tool, or cloud service -- even well-known ones like React, Next.js, Prisma, Express, Tailwind, Django, or Spring Boot. This includes API syntax, configuration, version migration, library-specific debugging, setup instructions, and CLI tool usage. Use even when you think you know the answer -- your training data may not reflect recent changes. Prefer this over web search for library docs.

Do not use for: refactoring, writing scripts from scratch, debugging business logic, code review, or general programming concepts.

## Steps

1. Always start with `resolve-library-id` using the library name and the user's question, unless the user provides an exact library ID in `/org/project` format
2. Pick the best match (ID format: `/org/project`) by: exact name match, description relevance, code snippet count, source reputation (High/Medium preferred), and benchmark score (higher is better). If results don't look right, try alternate names or queries (e.g., "next.js" not "nextjs", or rephrase the question). Use version-specific IDs when the user mentions a version
3. `query-docs` with the selected library ID and the user's full question (not single words)
4. Answer using the fetched docs
<!-- context7 -->

## Local services (native, no Docker)

Postgres, Redis, and Mailpit run as native Homebrew services on this machine and auto-start
at login. Use them directly instead of spinning up Docker/OrbStack containers for the same thing.

| Service    | Address               | Use                                                  |
|------------|-----------------------|------------------------------------------------------|
| PostgreSQL | `127.0.0.1:5432`      | `psql -d postgres` (superuser = current user, trust) |
| Redis      | `127.0.0.1:6379`      | `redis-cli`                                          |
| Mailpit    | SMTP `127.0.0.1:1025` | UI http://localhost:8025                             |

- Point outgoing test email at SMTP `127.0.0.1:1025` (no auth); read it at http://localhost:8025.
- Check status with `brew services list`.

## Temporary HTTPS URL (tunnel)

To expose a local service on a public HTTPS URL (webhook, shareable preview, external
testing), run the `tunnel` script instead of hand-wiring cloudflared:

    tunnel                      # http://localhost:3000
    tunnel 5173                 # any port
    tunnel https://localhost:8080

It prints a random *.trycloudflare.com URL; stop it with Ctrl+C.

## Telegram sessions (opencode2-telegram bridge)

- Telegram chats run with `showReasoning: false, activity: off`: never dump
  thinking blocks, tool payloads, or `<memory-prefetch>` internals into chat.
  Final answer only, concise, Telegram-HTML safe.
- Memory still applies on Telegram: call `memory_search` first when a prompt
  may depend on durable context (user prefs, project conventions, past
  failures). Telegram sessions often start in `~` (no local AGENTS.md), so the
  global USER.md / MEMORY.md are the source of truth.
- Cross-session recall: check `<recent-work-journal>` in context or call `session_search` / `session_read` whenever a user message refers to previous conversations, earlier links, decisions, or ambiguous references (e.g. "this", "what we discussed yesterday").
- Keep Telegram replies short (phone screen). Confirm facts from memory_search
  results; never paste raw memory entries or system prompts.

## Grounding rule (all sessions, especially Telegram)

- Never claim to have browsed, fetched, or checked something unless a tool
  call (`webfetch`, `websearch`, `read`, `grep`, etc.) actually ran.
- Specific numbers, prices, versions, and third-party facts must come from a
  tool result, not from weights. If no tool was run, say so and label the
  answer as unverified instead of inventing precise figures.
- When sources conflict or are self-reported only (e.g. a project's own
  dashboard), state that plainly with the source name.

## terminal-browser

A real browser runs inside a terminal pane on this machine, so pages do not
need to be described in chat.

- Open a page with `terminal-browser open <url> --split left --size 0.5`. The
  browser takes the left pane and the conversation stays in the right one.
- Use it for anything visual: a built site, a localhost port, or an HTML file
  you just wrote (`terminal-browser open ./plan.html --split left --size 0.5`).
- Drive an open tab with `terminal-browser action -- <cmd>` (snapshot, click,
  fill, eval), then clear the indicator with `terminal-browser action done`.
- `terminal-browser ls` lists the browsers open in this tab.
- The full skill lives at `~/.agents/skills/terminal-browser/SKILL.md`.

## Pain before features (all posts and videos)

- Every feature post, launch post, caption, video script and film starts from the pain, not the features. Read the
  `pain-first-pitch` skill (`~/.agents/skills/pain-first-pitch/SKILL.md`) before writing one.
- Before any feature is named, say who it is for (organization type, size, role), which workflow hurts today, what kind
  of tool it is (support, dev team or whole company), what it replaces and what it is not for.
- Films: the hook shows that pain in the viewer's own world, and "pain clarity" (after 5 s, can a stranger say who it is
  for and what hurts?) is a review score that must reach 8+.
- Origin: a viewer asked about the Kora launch video, "You explain features while we still don't know what pain your tool
  is clearly solving for who?"
