# Lint reference

`@cloudflare/oxlint-config` is the code-quality floor for every TypeScript and
JavaScript project. `@shadcn/lint` sits on top as the design-system gate.
Neither is optional, and neither is advisory.

The preset is errors-only: every enabled rule is an error, and Oxlint's
whole-category defaults are disabled. An Oxlint upgrade cannot silently turn on
a new rule through category membership.

Source: `https://www.npmjs.com/package/@cloudflare/oxlint-config`,
`https://github.com/cloudflare/oxlint-config`.

## Install

Node 22.18+ on the 22.x line, or Node 24+. The package engines field rejects
older runtimes.

```bash
pnpm add -D @cloudflare/oxlint-config oxlint@^1.94.0 tsrs@0.25.0-ts7.1.0-beta
```

- `oxlint@^1.94.0` is the peer the preset is built against.
- `tsrs` is the type-aware backend. Without it the type-aware half of the preset
  does not run. Keep it on the same beta line as the preset's peer range.
- `@cloudflare/oxlint-config@0.1.0` is the current release and only exports an
  ESM config object.

## Adopt with the setup script

The skill ships a setup command. Use it instead of hand-writing the config:

```bash
node ~/.agents/skills/agentic-alade/scripts/setup-lint.mjs --shadcn --baseline
```

It detects the package manager, installs the pinned dependencies, writes
`oxlint.config.ts` (base, or the shadcn layer with `--shadcn`), adds missing
`lint`, `lint:fix`, and `typecheck` scripts, and prints a baseline rule summary.
With `--shadcn`, it reads `components.json` for the `aliases.ui` value when
present. It never overwrites an existing config or lint script. If a non-preset
config exists, it exits 2 with the migration path; `--force` backs the old file
up and replaces it.

Options: `--dir <path>`, `--shadcn`, `--force`, `--dry-run`, `--no-install`,
`--baseline`.

## Config

`oxlint.config.ts` at the repo root:

```ts
import cloudflare from '@cloudflare/oxlint-config'
import { defineConfig } from 'oxlint'

export default defineConfig({ ...cloudflare })
```

When the project adds anything, spread the preset field first:

```ts
export default defineConfig({
  ...cloudflare,
  ignorePatterns: [...cloudflare.ignorePatterns, 'src/routeTree.gen.ts'],
  rules: {
    ...cloudflare.rules,
    'no-console': 'off', // entry point only; scope it with an override below
  },
})
```

Rules:

- Spread the preset object itself, not selected fields.
- A plain `rules: { ... }` replaces every inherited rule and turns the gate off
  without failing. Same for `overrides` and `ignorePatterns`.
- A plain `jsPlugins: [...]` drops the preset's nkzw plugins and Oxlint fails to
  parse with `Plugin '@nkzw' not found`. Always spread:
  `jsPlugins: [...(cloudflare.jsPlugins ?? []), '@shadcn/lint']`.
- Project rules, settings, and file overrides go after the spread.
- React projects add `checksVoidReturn: { attributes: false }` for
  `typescript/no-misused-promises` in a `**/*.tsx` override only when handlers
  really do own their rejections. Do not set it globally to hide findings.
- Keep the type-check command. The preset runs type-aware lint; it does not
  replace `tsc --noEmit` compiler diagnostics.

## Write it this way from the start

| The preset rejects | Write this instead |
|---|---|
| `a == b`, `value == null` | `a === b`, `value === null \|\| value === undefined` |
| `if (ok) return value` | Braces around every block (`curly`) |
| `import { type User } from './user'` | `import type { User } from './user'` |
| `any`, or `any` leaking from a boundary | `unknown` plus parsing or narrowing |
| `value!`, `data as Foo` on untrusted input | narrow, `satisfies`, or parse the boundary |
| `fetch(url)` with no await or return | `await fetch(url)` or `return fetch(url)` |
| `void promise` as a silent drop | `void promise.catch(report)` with a SAFETY comment, or await it |
| `items.forEach(async (item) => ...)` | `for (const item of items) {}` or `await Promise.all(items.map(...))` |
| `throw 'message'` | `throw new Error('message')` |
| A `switch` that misses a union case | Handle every case; a `default` must throw or return a typed fallback |
| `eval(code)` | No dynamic code execution |
| `import './same-file'` | Move the shared code into its own module |
| `console.log` in app code | The project logger; entry points get a scoped override |
| `number[]` | `Array<number>` (the nkzw base prefers the generic form) |
| `return Promise.resolve(value)` in async code | `return value` |
| `.catch((error) => ...)` with an implicit `any` | `.catch((error: unknown) => ...)` |

These are verified against `@cloudflare/oxlint-config@0.1.0` with
`oxlint@1.94.0` and `tsrs@0.25.0-ts7.1.0-beta`. The nkzw base also turns on
everyday rules such as `curly`, `react/button-has-type`,
`unicorn/prefer-native-coercion-functions`, and `typescript/array-type`. Run
`oxlint .` to see the full set for the installed version.

### Correct shapes

```ts
export function equal(a: string | null, b: string | null): boolean {
  if (a === null || a === undefined) {
    return b === null || b === undefined
  }
  return a === b
}

export function upper(value: string | null): string {
  if (value === null) {
    return ''
  }
  return value.toUpperCase()
}

export async function saveAll(items: Array<Item>): Promise<void> {
  await Promise.all(
    items.map(async (item) => {
      await save(item)
    }),
  )
}

export function detached(): void {
  // SAFETY: audit write is fire-and-forget; the sink reports failures.
  void sendAudit().catch(reportAuditFailure)
}

export function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`)
}
```

### The unsafe-`any` family

`no-unsafe-argument`, `no-unsafe-assignment`, `no-unsafe-call`,
`no-unsafe-member-access`, `no-unsafe-return`, and `no-unsafe-type-assertion`
fire at every place an `any` crosses a typed boundary. Fix the source, not the
symptom: parse the external value once, then pass a refined type inward. Adding
another `as` makes the lint quieter and the bug louder.

## Tests get a little rope, production does not

The preset relaxes these for
`**/*.{test,spec,integration,e2e}.{ts,tsx,mts,cts}` and
`**/__tests__/**/*.{ts,tsx,mts,cts}`:

- `typescript/no-explicit-any`
- `typescript/no-non-null-assertion`
- `typescript/no-unsafe-argument`
- `typescript/no-unsafe-assignment`
- `typescript/no-unsafe-member-access`
- `typescript/only-throw-error`
- `typescript/unbound-method`

Test files may use those escapes to build fixtures. Application code may not,
and the same escape does not become acceptable because a test uses it.

## `no-console`

`no-console` applies across application paths. When the project has a real entry
point where logging is expected, scope the exception:

```ts
export default defineConfig({
  ...cloudflare,
  overrides: [
    ...(cloudflare.overrides ?? []),
    {
      files: ['src/server.ts', 'scripts/**/*.ts'],
      rules: { 'no-console': 'off' },
    },
  ],
})
```

Never put `// oxlint-disable-next-line no-console` in a feature file. If a
feature needs output, it needs the project logger.

## React and JSX

The README's supported escape hatch for promise-returning JSX handlers:

```ts
export default defineConfig({
  ...cloudflare,
  overrides: [
    ...(cloudflare.overrides ?? []),
    {
      files: ['**/*.tsx'],
      rules: {
        'typescript/no-misused-promises': [
          'error',
          { checksVoidReturn: { attributes: false } },
        ],
      },
    },
  ],
})
```

Use it only when the handler catches and reports its own rejection. Otherwise
fix the handler: make it synchronous and start an owned async function.

## CI and local commands

```bash
oxlint .              # lint, including tests and scripts
oxlint . --fix        # apply autofixes, then read the diff
tsc --noEmit          # compiler diagnostics, still required
```

`package.json`:

```json
{
  "scripts": {
    "lint": "oxlint .",
    "lint:fix": "oxlint . --fix",
    "typecheck": "tsc --noEmit"
  }
}
```

CI runs both. A green lint with a red typecheck is not green.

## Migrating an existing project

The package ships this workflow at
`node_modules/@cloudflare/oxlint-config/skills/migrate-oxlint-config/SKILL.md`.

1. Run the current lint command and record the baseline.
2. Install the preset, write `oxlint.config.ts`, and point the lint command at
   Oxlint. Carry forward applicable ignore patterns, environments, settings, and
   file overrides.
3. Run lint across the same files CI checks. Temporarily set each newly failing
   rule to `'off'` with a `// Temporary during migration` comment, keep every
   other rule enabled, and commit dependencies, config, and command changes as
   one passing baseline.
4. Remove one temporary disable at a time. Fix its findings and commit the
   config change with the fixes. If a rule does not fit, scope the exception to
   the files that need it and record the reason beside it, in its own commit.
5. Open one pull request for the whole migration, summarize any rules that stay
   off and why, keep the per-rule commits through review, and squash on merge.

Do not make the baseline pass by disabling most of the preset and never coming
back. The temporary disables are a checklist, not a resting state.

## When a rule does not fit

A disabled rule needs three things: the narrowest `files` glob that covers the
case, a reason written next to the rule in the config, and a commit that stands
on its own. Prefer a file override to a global `off`.

Never do any of these to get a green run:

- add `any`, `as`, or `!`
- weaken a rule from `error` to `warn`
- add a broad `oxlint-disable` at the top of a file
- delete the type-check command
- replace `{ ...cloudflare }` with a hand-picked subset

## Regression fixture

The skill ships a fixture with one violation per rule and a clean file:

```bash
node ~/.agents/skills/agentic-alade/scripts/verify-lint-fixture.mjs
```

It copies the fixture to a temp directory, installs the current preset, and
asserts that all 14 expected rules still fire at error severity and that
`clean.ts` has zero diagnostics. Run it after any Oxlint, `tsrs`, or preset
upgrade. A green project lint is not proof that a rule still works; this
fixture is.

## Verify

- [ ] `oxlint.config.ts` spreads `@cloudflare/oxlint-config`
- [ ] Config came from `setup-lint.mjs`, or matches its output
- [ ] `oxlint` is 1.94 or newer and `tsrs` is installed
- [ ] `pnpm lint` and `pnpm typecheck` both pass
- [ ] No unscoped `oxlint-disable` or `eslint-disable` in app code
- [ ] No `any`, `!`, or `as` added to silence a finding
- [ ] Every rule left off has a scoped file glob and a written reason
- [ ] `verify-lint-fixture.mjs` passed after the last preset or Oxlint upgrade
