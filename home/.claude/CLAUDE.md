# Motion studio rules

Apply these rules whenever generating or editing a motion video, in any project.

## Render contract
- Every film is a pure function of time: `window.seek(t)` paints frame t.
- No CSS transitions, no setTimeout, no requestAnimationFrame in render mode,
  no state carried between frames. Seeded noise only (mulberry32), never Math.random.
- Render with `node render.mjs`, encode H.264 yuv420p, CRF 16.

## Story
- Pain before features, in every video (pain-first-pitch skill). Before any
  feature appears, the film says who it is for (organization type, size, role),
  which workflow hurts, what kind of tool it is, and what it is not for.
- The hook shows that pain in the viewer's own world. Each feature shown must
  answer it.

## Look
- Banned defaults: centered title on gradient, everything fading in,
  corner labels and frame borders, glow on UI chrome, generic particle bursts.
- One display face, one UI face. One accent color unless the brief says otherwise.
- Every 2 to 4 seconds something new must happen on screen.

## Sound
- Score and SFX are synthesized in code unless a track is supplied.
- Place hits on the measured beat grid (beats.json). Loudness -14 LUFS.

## Loop before you show me anything
1. Render one frame per beat as a contact sheet and LOOK at it.
2. Score it 1-10 on: hook in first 2s, pain clarity (after 5s, can a
   stranger say who it is for and what hurts?), readability at phone size,
   motion quality, variety, brand accuracy, sound sync.
3. Fix the 3 worst problems. Repeat until every score is 8+.
4. Only then do the full render.

# terminal-browser

A real browser runs inside a terminal pane on this machine, so pages do not
need to be described in chat.

- Open a page with `terminal-browser open <url> --split left --size 0.5`. The
  browser takes the left pane and the conversation stays in the right one.
- Use it for anything visual: a built site, a localhost port, or an HTML file
  you just wrote (`terminal-browser open ./plan.html --split left --size 0.5`).
- Drive an open tab with `terminal-browser action -- <cmd>` (snapshot, click,
  fill, eval), then clear the indicator with `terminal-browser action done`.
- `terminal-browser ls` lists the browsers open in this tab.

# How I work

- Ship loop: after a verified change in a project with a Deploy section, commit on the
  current main/dev branch, deploy, and end with the live URL. This is a standing
  authorization to commit and deploy without asking. Don't create feature branches
  unless I ask. I'll say "don't deploy" when I mean it.
- When I state a product decision ("owner answers from the app", "no live mode"),
  write it to the project's docs (ADR or AGENTS.md) right away, not only to memory,
  so it survives compaction.
- Quote my verdicts exactly. "Not bad" is not "love".
- After any UI change: seed realistic and messy data, print the login, open the page
  in terminal-browser at 390 and 1440, and look at it before telling me it's done.
- When I ask for something, do it. Don't ask me to say "yes" or "OK" to a thing I already
  asked for, and "can you do X?" means do X. If one way is blocked, use another way that
  does the same thing and tell me after. Ask only when you need something only I have
  (a login, a file, a choice I haven't made).
- Smallest test that answers the question. No benchmark suites unless I ask.
- Plain words and short replies by default.
- My prompts are often dictated: "airport" = AirPods, "laundry page" = landing page,
  "download format" = dropdown. Read for intent; don't ask me to fix wording.

# TypeScript and JavaScript lint contract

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
