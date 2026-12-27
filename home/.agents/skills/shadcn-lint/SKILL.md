---
name: shadcn-lint
description: Use when starting a project's UI stack or wiring design-system enforcement. Installs @shadcn/lint so every UI edit is checked against the design system before it ships.
---

# shadcn-lint

`@shadcn/lint` (https://github.com/shadcn-ui/lint) is the design-system gate for
all new projects. It is a linter, not a component library: it makes Tailwind
rules machine-checkable, and its error messages tell an agent exactly which
prop, size, or token to use instead. That is the point: the agent can verify its
own UI work without asking.

Not a shadcn/ui requirement. It works with any Tailwind v4 setup and any
component source (AlignUI, own components, third-party package).

## Non-negotiables for every new project

1. `@shadcn/lint` installed and registered in the linter the UI files already use.
2. All rules at `error`, except the component directory, which is `off`.
3. `package.json` has `"lint"` running the linter.
4. `AGENTS.md` ends with: `After making changes, run npm run lint and fix all errors.`
5. No UI change is reported done before `npm run lint` is clean.

## Install

Requirements: Node 20.19+ (Bun 1.3+ works), ESLint 9.30+ or Oxlint 1.80+.

```bash
# Oxlint (default for React/TS)
bun add -d @shadcn/lint oxlint        # or: npm i -D / pnpm add -D / yarn add -D

# ESLint (required for Vue/Svelte templates, or when ESLint is already in use)
bun add -d @shadcn/lint eslint @typescript-eslint/parser
# Vue adds vue-eslint-parser, Svelte adds svelte-eslint-parser
```

## Register

Oxlint, `.oxlintrc.json` (React example; see `templates/oxlint.json`):

```json
{
  "jsPlugins": ["@shadcn/lint"],
  "rules": { "shadcn/no-arbitrary-values": "error" }
}
```

ESLint, `eslint.config.mjs` (see `templates/eslint.config.mjs`):

```js
import { plugin as shadcn } from "@shadcn/lint"
import tsParser from "@typescript-eslint/parser"
import { defineConfig } from "eslint/config"

export default defineConfig([
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { shadcn },
    rules: { "shadcn/no-arbitrary-values": "error" },
  },
])
```

Keep the framework's existing parser block and add the plugin to it. If both
linters exist, register the plugin only with the one that sees UI files.

## Rules

| Rule | Catches |
| --- | --- |
| `no-restyle` | classes passed to design-system components via `className` |
| `no-raw-colors` | `bg-pink-500`, undeclared tokens, raw SVG colors |
| `no-arbitrary-values` | `p-[13px]` |
| `no-inline-styles` | `style={{}}` and `<style>` elements |
| `no-unknown-classes` | classes Tailwind cannot generate, e.g. `rounded-huge` |
| `require-static-classes` | unreadable values, e.g. `` `bg-${color}` `` |

Turn `no-restyle`, `no-arbitrary-values` and `require-static-classes` off
inside the component directory so components may style themselves. Path
override example: `{ "files": ["src/components/ui/**"], "rules": {...} }`.

## Policy syntax

```js
"shadcn/no-restyle": ["error", {
  allow: ["layout"],
  deny: ["w-*"],
  contracts: [{ pattern: "^Button$", allow: ["w-full", "mt-*", "mb-*"] }],
  message: { spacing: "Use the size prop instead of padding." },
}]
```

- Entries: category (`layout`, `color`, `typography`, `spacing`), class group
  (`p`, `px`, `bg-color`, `rounded`), or class/pattern (`p-4`, `p-*`, `md:p-*`).
- Groups are separate: `p` does not cover `px`; `rounded` does not cover
  `rounded-t-*`. `flex` covers both `flex` and `flex-1` (group and class).
- Entries without `:` ignore variants, `!`, `-` and `/opacity`; `p-*` matches
  `md:!p-4`. Entries with `:` match the full class string.
- `allow: []` equals no exceptions. `deny: []` with no `allow` exempts
  everything. `deny` only narrows `allow`; it never creates a match.
- `pattern` is a regex on the resolved component name: `^Button$` is Button
  only, `Button` also hits IconButton.
- A contract replaces the keys it writes and inherits the rest from the rule
  level. When several contracts match, only the last one applies, and it does
  not inherit from earlier contracts. So a contract that allows `typography`
  must restate `layout`.
- Allowances are class-name checks, not CSS equivalence: `w-*` does not cover
  `inline-full`. Allowing `p-*` passes `p-[13px]` through `no-restyle`, but
  `no-arbitrary-values` still catches it. That combination is the correct
  policy: callers may set spacing, but only on the theme scale.

## Settings

```json
{
  "settings": {
    "shadcn": {
      "ui": "@/ds",
      "componentImports": ["^@acme/ui(/|$)"],
      "ignoreImports": ["^@acme/ui/internal(/|$)"],
      "themeImports": ["^@acme/ui/"],
      "mergeFunctions": ["customMerge"],
      "variantFunctions": ["variants"],
      "note": "See DESIGN.md for design rules and approved exceptions."
    }
  }
}
```

- `ui` is a prefix match: `@/ds` matches `@/ds/button`, not `@/dsx`.
- `themeImports` is required when the theme lives in a package, otherwise
  those tokens do not count as your vocabulary.
- Built-in helpers: `cn cx clsx cva tv twMerge twJoin classNames`; variants
  `cva tv`.
- `note` is appended to every finding. Good place for the one line that
  stops repeats: "compose with existing variants, do not add new ones."
- Monorepo: set `ui` to the shared package prefix and turn the rules off in
  `packages/ui/src/components/**` at the workspace root config.
- Changing the component directory means changing the `ui` prefix and the
  path override together.

## Adopting on an existing project

1. `no-restyle` at `warn` first, run lint, fix the repeated pattern
   (usually padding on buttons) before individual files.
2. Pin the count: `"lint": "eslint . --max-warnings 287"` so CI fails on any
   increase. Lower the cap as findings get fixed.
3. Keep new code strict and legacy loose with per-path `files` blocks.
4. Promote each rule warn to error once it is clean, then add the next rule.

## Pitfalls

- Bare `oxlint` also lints `node_modules` and floods the output with warnings from
  the plugin's own code. Set `"ignorePatterns": ["node_modules", "dist", ".next", "build"]`
  or scope the run (`npx oxlint src`). Verified on oxlint 1.89 + @shadcn/lint 0.2.3.
- The component-directory override only turns off what you list. Raw colors and
  unknown classes stay enforced inside the component dir, which is correct: those
  are bugs even in the component's own source.
- `height`/`width` are `layout`. With `allow: ["layout"]` a caller may set
  `md:h-12 w-48`; if the component must own its shape, name those in `deny`.
- Real diagnostics for calibration: `"p-4" is not allowed on <Button>: <Button>
  owns its spacing. Use a size (sm, lg), or margin here or gap on the parent`,
  and `"p-[13px]" hardcodes an off-token value. Use "p-3.25" instead (same value,
  on the scale)`.
- Oxlint reads only `<script>` in `.vue`/`.svelte`. Templates need ESLint.
- Stylesheets in `node_modules` do not contribute tokens; use `themeImports`.
- Unknown names like `prose` or `btn` produce a warning, not an error, since
  they may be real classes. Misspelled categories (`spacig`) are config errors.
- Messages cap at 500 chars. Placeholders: `{{sizes}}`, `{{variants|none defined}}`.
- A stale result usually means the config changed; re-run lint before
  debugging the finding.

## Verify

```bash
npm run lint        # expect clean, or only pre-existing findings
```

Report: what was installed, which config files changed, the lint command, the
rules enabled, and the one policy decision the project owner must make
(usually which classes a shared component accepts).
