## Git branch naming

- Never create branches with the `codex/` prefix.
- For implementation PRs, use descriptive prefixes such as `feature/`, `fix/`, `chore/`, or the repository's established convention.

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

## Pain before features (all posts and videos)

- Every feature post, launch post, caption, video script and film starts from the pain, not the features. Read the
  `pain-first-pitch` skill (`~/.agents/skills/pain-first-pitch/SKILL.md`) before writing one.
- Before any feature is named, say who it is for (organization type, size, role), which workflow hurts today, what kind
  of tool it is (support, dev team or whole company), what it replaces and what it is not for.
- Films: the hook shows that pain in the viewer's own world, and "pain clarity" (after 5 s, can a stranger say who it is
  for and what hurts?) is a review score that must reach 8+.
- Origin: a viewer asked about the Kora launch video, "You explain features while we still don't know what pain your tool
  is clearly solving for who?"
