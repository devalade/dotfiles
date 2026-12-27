# Lint fixture

Proves that `@cloudflare/oxlint-config` still catches every rule the skill
depends on, and that the recommended correct shapes stay clean.

`src/violations.ts` contains one deliberate violation per expected rule.
`src/clean.ts` contains the fixes and must have zero diagnostics.

## Run

```bash
pnpm install
pnpm verify
```

From the skill directory, the wrapper copies the fixture to a temp directory so
the skill tree stays clean:

```bash
node ~/.agents/skills/agentic-alade/scripts/verify-lint-fixture.mjs
```

Run this after any Oxlint, `tsrs`, or `@cloudflare/oxlint-config` upgrade. A
missing rule means the lint floor regressed, even if the project still passes
lint because the rule is no longer firing.
