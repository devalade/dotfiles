#!/usr/bin/env node

/**
 * Adopt @cloudflare/oxlint-config in a TypeScript or JavaScript repository.
 *
 * Safe by default:
 * - never overwrites an existing Oxlint config
 * - never replaces an existing lint/lint:fix script
 * - never rewrites unrelated dependencies
 *
 * Usage:
 *   node setup-lint.mjs [options]
 *
 * Options:
 *   --dir <path>    Repository root (default: cwd)
 *   --shadcn        Also install and merge @shadcn/lint
 *   --force         Back up and replace a non-preset config
 *   --dry-run       Print the plan, change nothing
 *   --no-install    Do not install dependencies
 *   --baseline      Run Oxlint and print a baseline rule summary
 *   --help          Show this help
 */

import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const CONFIG_NAMES = [
  'oxlint.config.ts',
  'oxlint.config.mts',
  'oxlint.config.cts',
  'oxlint.config.js',
  'oxlint.config.mjs',
  'oxlint.config.cjs',
  '.oxlintrc.json',
  '.oxlintrc.jsonc',
  '.oxlintrc',
]

const DEPENDENCIES = [
  '@cloudflare/oxlint-config',
  'oxlint@^1.94.0',
  'tsrs@0.25.0-ts7.1.0-beta',
]

function help() {
  const text = readFileSync(new URL(import.meta.url), 'utf8')
  const match = text.match(/\/\*\*([\s\S]*?)\*\//)
  console.log((match?.[1] ?? '').replace(/^ \* ?/gm, '').trim())
}

function fail(message) {
  console.error(`error: ${message}`)
  process.exit(1)
}

function parseArgs(argv) {
  const options = {
    dir: process.cwd(),
    shadcn: false,
    force: false,
    dryRun: false,
    install: true,
    baseline: false,
  }

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--help' || arg === '-h') {
      options.help = true
    } else if (arg === '--shadcn') {
      options.shadcn = true
    } else if (arg === '--force') {
      options.force = true
    } else if (arg === '--dry-run') {
      options.dryRun = true
    } else if (arg === '--no-install') {
      options.install = false
    } else if (arg === '--baseline') {
      options.baseline = true
    } else if (arg === '--dir') {
      index += 1
      if (!argv[index]) {
        fail('--dir needs a path')
      }
      options.dir = resolve(argv[index])
    } else {
      fail(`unknown option: ${arg}. Use --help for usage.`)
    }
  }

  return options
}

function detectPackageManager(pkg, dir) {
  const declared = pkg.packageManager?.split('@')[0]
  if (['pnpm', 'npm', 'yarn', 'bun'].includes(declared)) {
    return declared
  }
  if (existsSync(join(dir, 'pnpm-lock.yaml'))) {
    return 'pnpm'
  }
  if (existsSync(join(dir, 'yarn.lock'))) {
    return 'yarn'
  }
  if (existsSync(join(dir, 'bun.lock')) || existsSync(join(dir, 'bun.lockb'))) {
    return 'bun'
  }
  if (existsSync(join(dir, 'package-lock.json')) || existsSync(join(dir, 'npm-shrinkwrap.json'))) {
    return 'npm'
  }
  return 'npm'
}

function installCommand(packageManager, dependencies) {
  const suffix = packageManager === 'npm' ? ['--save-dev'] : ['-D']
  return {
    command: packageManager,
    args: ['add', ...suffix, ...dependencies],
  }
}

function detectShadcnUiAlias(dir) {
  const path = join(dir, 'components.json')
  if (!existsSync(path)) {
    return undefined
  }
  try {
    const components = JSON.parse(readFileSync(path, 'utf8'))
    return typeof components.aliases?.ui === 'string' ? components.aliases.ui : undefined
  } catch {
    return undefined
  }
}

function configTemplate({ shadcn, uiAlias = '@/components/ui' }) {
  const imports = [
    "import cloudflare from '@cloudflare/oxlint-config'",
    "import { defineConfig } from 'oxlint'",
  ]

  if (!shadcn) {
    return `${imports.join('\n')}

export default defineConfig({ ...cloudflare })
`
  }

  return `${imports.join('\n')}

export default defineConfig({
  ...cloudflare,
  jsPlugins: [...(cloudflare.jsPlugins ?? []), '@shadcn/lint'],
  ignorePatterns: [
    ...cloudflare.ignorePatterns,
    'src/components/ui/**',
    'src/routeTree.gen.ts',
  ],
  settings: {
    shadcn: {
      ui: ${JSON.stringify(uiAlias)},
      componentImports: ['^@/components/patterns(/|$)'],
      mergeFunctions: ['cn'],
      variantFunctions: ['cva', 'buttonVariants'],
      note: 'docs/design-system.md is the source of truth. Ask before adding a component.',
    },
  },
  rules: {
    ...cloudflare.rules,
    'shadcn/no-restyle': [
      'error',
      {
        allow: ['layout'],
        contracts: [
          { pattern: '^Button$', allow: ['layout'] },
          { pattern: '^CardTitle$', allow: ['layout', 'typography'], deny: ['font-*'] },
          { pattern: '^CardContent$', allow: ['layout', 'spacing'] },
        ],
      },
    ],
    'shadcn/no-raw-colors': 'error',
    'shadcn/no-arbitrary-values': 'error',
    'shadcn/no-inline-styles': 'error',
    'shadcn/no-unknown-classes': 'error',
    'shadcn/require-static-classes': 'error',
  },
})
`
}

function findConfigs(dir) {
  return CONFIG_NAMES.map((name) => join(dir, name)).filter((path) => existsSync(path))
}

function isPresetConfig(path) {
  try {
    return readFileSync(path, 'utf8').includes('@cloudflare/oxlint-config')
  } catch {
    return false
  }
}

function updateScripts(pkg, options) {
  const scripts = pkg.scripts ?? {}
  const changes = []
  const warnings = []

  if (!scripts.lint) {
    scripts.lint = 'oxlint .'
    changes.push('lint')
  } else if (!scripts.lint.includes('oxlint')) {
    warnings.push(`existing lint script left untouched: ${scripts.lint}`)
  }

  if (!scripts['lint:fix']) {
    scripts['lint:fix'] = 'oxlint . --fix'
    changes.push('lint:fix')
  } else if (!scripts['lint:fix'].includes('oxlint')) {
    warnings.push(`existing lint:fix script left untouched: ${scripts['lint:fix']}`)
  }

  if (!scripts.typecheck) {
    scripts.typecheck = 'tsc --noEmit'
    changes.push('typecheck')
  }

  if (changes.length > 0) {
    pkg.scripts = scripts
  }

  return { changes, warnings }
}

function run(command, args, cwd, options = {}) {
  if (options.dryRun) {
    console.log(`  would run: ${command} ${args.join(' ')}`)
    return { status: 0, stdout: '', stderr: '' }
  }
  console.log(`  run: ${command} ${args.join(' ')}`)
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    stdio: options.capture ? 'pipe' : 'inherit',
    shell: process.platform === 'win32',
  })
  if (result.error) {
    fail(`${command} failed: ${result.error.message}`)
  }
  if (result.status !== 0) {
    fail(`${command} exited ${result.status}`)
  }
  return result
}

function baseline(dir) {
  const binary = join(dir, 'node_modules', '.bin', process.platform === 'win32' ? 'oxlint.cmd' : 'oxlint')
  if (!existsSync(binary)) {
    console.log('baseline: skipped, local oxlint binary not found')
    return
  }

  const result = spawnSync(binary, ['.', '--format', 'json'], {
    cwd: dir,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
  const stdout = result.stdout?.trim()
  if (!stdout) {
    console.log('baseline: no Oxlint output')
    return
  }

  let report
  try {
    report = JSON.parse(stdout)
  } catch {
    console.log('baseline: could not parse Oxlint JSON output')
    return
  }

  const counts = new Map()
  for (const diagnostic of report.diagnostics ?? []) {
    counts.set(diagnostic.code, (counts.get(diagnostic.code) ?? 0) + 1)
  }
  const total = report.diagnostics?.length ?? 0
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12)

  console.log(`baseline: ${total} diagnostic${total === 1 ? '' : 's'} across ${counts.size} rules`)
  for (const [code, count] of sorted) {
    console.log(`  ${count.toString().padStart(4)}  ${code}`)
  }
  if (counts.size > sorted.length) {
    console.log(`  ... ${counts.size - sorted.length} more rules`)
  }
  if (total > 0) {
    console.log(`  next: run the lint script, then migrate one rule per commit`)
  }
}

const options = parseArgs(process.argv.slice(2))
if (options.help) {
  help()
  process.exit(0)
}

const [major, minor] = process.versions.node.split('.').map(Number)
if (!(major === 22 && minor >= 18) && !(major >= 24)) {
  fail(`Node 22.18+ or 24+ is required. Current: ${process.versions.node}`)
}

const packageJsonPath = join(options.dir, 'package.json')
if (!existsSync(packageJsonPath)) {
  fail(`no package.json in ${options.dir}`)
}

const pkg = JSON.parse(readFileSync(packageJsonPath, 'utf8'))
const packageManager = detectPackageManager(pkg, options.dir)
const dependencies = [...DEPENDENCIES]
if (options.shadcn) {
  dependencies.push('@shadcn/lint@^0.2.5')
}

console.log(`lint setup: ${options.dir}`)
console.log(`  package manager: ${packageManager}`)

const existingConfigs = findConfigs(options.dir)
const adopted = existingConfigs.filter(isPresetConfig)
const conflicts = existingConfigs.filter((path) => !isPresetConfig(path))

if (conflicts.length > 0 && adopted.length === 0 && !options.force) {
  console.error('')
  console.error('An Oxlint config already exists and does not extend @cloudflare/oxlint-config:')
  for (const path of conflicts) {
    console.error(`  ${path}`)
  }
  console.error('')
  console.error('Merge the preset into that config, or rerun with --force to back it up and replace it.')
  console.error('Migration steps: ~/.agents/skills/agentic-alade/references/lint.md')
  process.exit(2)
}

if (options.install) {
  const install = installCommand(packageManager, dependencies)
  run(install.command, install.args, options.dir, { dryRun: options.dryRun })
} else {
  console.log('  install: skipped (--no-install)')
}

let configPath = existingConfigs[0]
if (conflicts.length > 0 && options.force) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  for (const path of existingConfigs) {
    const backup = `${path}.bak.${stamp}`
    console.log(`  backup: ${path} -> ${backup}`)
    if (!options.dryRun) {
      renameSync(path, backup)
    }
  }
  configPath = undefined
}

if (!configPath) {
  configPath = join(options.dir, 'oxlint.config.ts')
  const uiAlias = options.shadcn ? detectShadcnUiAlias(options.dir) : undefined
  if (options.shadcn && !uiAlias) {
    console.log('  warning: no components.json aliases.ui found; assuming @/components/ui')
  }
  console.log(`  config: ${configPath} (new)`)
  if (!options.dryRun) {
    writeFileSync(configPath, configTemplate({ shadcn: options.shadcn, uiAlias }), 'utf8')
  }
} else if (isPresetConfig(configPath)) {
  console.log(`  config: ${configPath} (preset already present)`)
  if (options.shadcn && !readFileSync(configPath, 'utf8').includes('@shadcn/lint')) {
    console.log('  warning: --shadcn requested, but the existing config has no @shadcn/lint layer')
    console.log('           merge it manually, or rerun with --force to regenerate the shadcn template')
  }
} else {
  console.log(`  config: ${configPath} (left untouched)`)
}

const { changes, warnings } = updateScripts(pkg, options)
if (changes.length > 0) {
  console.log(`  scripts: ${changes.join(', ')}`)
  if (!options.dryRun) {
    writeFileSync(packageJsonPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8')
  }
} else {
  console.log('  scripts: unchanged')
}
for (const warning of warnings) {
  console.log(`  warning: ${warning}`)
}

if (options.baseline) {
  baseline(options.dir)
}

console.log('')
console.log(options.dryRun ? 'Dry run complete. No files changed.' : 'Lint setup complete.')
console.log('Next: run the lint script, then keep tsc --noEmit as a separate check.')
