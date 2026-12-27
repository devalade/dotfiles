#!/usr/bin/env node

/**
 * Run the lint regression fixture in a temp directory.
 *
 * Usage:
 *   node verify-lint-fixture.mjs [--pm pnpm|npm] [--keep]
 *
 * The fixture asserts that @cloudflare/oxlint-config still reports every rule
 * the skill relies on, and that the recommended fixes stay clean. Run it after
 * any Oxlint, tsrs, or preset upgrade.
 */

import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const fixtureDir = resolve(scriptDir, '..', 'templates', 'lint-fixture')

function help() {
  console.log(`Usage: node verify-lint-fixture.mjs [--pm pnpm|npm] [--keep]

Runs the Oxlint regression fixture in a temp directory.
  --pm <name>  Package manager to use (default: pnpm, fallback npm)
  --keep       Keep the temp directory and print its path
  --help       Show this help`)
}

function parseArgs(argv) {
  const options = { keep: false, pm: undefined }
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--help' || arg === '-h') {
      options.help = true
    } else if (arg === '--keep') {
      options.keep = true
    } else if (arg === '--pm') {
      index += 1
      if (!['pnpm', 'npm'].includes(argv[index])) {
        console.error('error: --pm must be pnpm or npm')
        process.exit(1)
      }
      options.pm = argv[index]
    } else {
      console.error(`error: unknown option: ${arg}`)
      process.exit(1)
    }
  }
  return options
}

function available(command) {
  const result = spawnSync(command, ['--version'], { encoding: 'utf8' })
  return result.status === 0
}

function run(command, args, cwd) {
  console.log(`  run: ${command} ${args.join(' ')}`)
  const result = spawnSync(command, args, { cwd, stdio: 'inherit' })
  if (result.error) {
    console.error(`error: ${command} failed: ${result.error.message}`)
    process.exit(1)
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

const options = parseArgs(process.argv.slice(2))
if (options.help) {
  help()
  process.exit(0)
}

if (!existsSync(fixtureDir)) {
  console.error(`error: fixture not found at ${fixtureDir}`)
  process.exit(1)
}

const packageManager = options.pm ?? (available('pnpm') ? 'pnpm' : 'npm')
if (!available(packageManager)) {
  console.error(`error: ${packageManager} is not installed`)
  process.exit(1)
}

const tempDir = mkdtempSync(join(tmpdir(), 'agentic-alade-lint-'))
const skip = new Set([
  'node_modules',
  'pnpm-lock.yaml',
  'package-lock.json',
  'yarn.lock',
  'bun.lock',
  'bun.lockb',
])
cpSync(fixtureDir, tempDir, {
  recursive: true,
  filter: (source) => !skip.has(basename(source)),
})

console.log(`lint fixture: ${tempDir}`)
console.log(`  package manager: ${packageManager}`)

try {
  run(packageManager, ['install', '--silent'], tempDir)
  run(process.execPath, ['verify.mjs'], tempDir)
} finally {
  if (options.keep) {
    console.log(`  kept: ${tempDir}`)
  } else {
    rmSync(tempDir, { recursive: true, force: true })
  }
}
