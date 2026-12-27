#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const EXPECTED = [
  'eslint(curly)',
  'eslint(eqeqeq)',
  'eslint(no-console)',
  'eslint(no-eval)',
  'import(consistent-type-specifier-style)',
  'import(no-self-import)',
  'typescript(array-type)',
  'typescript(no-explicit-any)',
  'typescript(no-floating-promises)',
  'typescript(no-misused-promises)',
  'typescript(no-non-null-assertion)',
  'typescript(no-unsafe-type-assertion)',
  'typescript(only-throw-error)',
  'unicorn(prefer-native-coercion-functions)',
]

const binary = join('node_modules', '.bin', process.platform === 'win32' ? 'oxlint.cmd' : 'oxlint')
if (!existsSync(binary)) {
  console.error('error: local oxlint not found. Run the package manager install first.')
  process.exit(1)
}

const result = spawnSync(binary, ['src', '--format', 'json'], {
  encoding: 'utf8',
  maxBuffer: 16 * 1024 * 1024,
})

if (result.error) {
  console.error(`error: could not run oxlint: ${result.error.message}`)
  process.exit(1)
}

let report
try {
  report = JSON.parse(result.stdout.trim())
} catch {
  console.error('error: could not parse oxlint JSON output')
  console.error(result.stdout)
  console.error(result.stderr)
  process.exit(1)
}

const diagnostics = report.diagnostics ?? []
const codes = new Set(diagnostics.map((diagnostic) => diagnostic.code))
const missing = EXPECTED.filter((code) => !codes.has(code))
const wrongSeverity = EXPECTED.filter((code) => {
  const found = diagnostics.filter((diagnostic) => diagnostic.code === code)
  return found.length > 0 && found.every((diagnostic) => diagnostic.severity !== 'error')
})
const cleanDiagnostics = diagnostics.filter((diagnostic) => diagnostic.filename?.endsWith('clean.ts'))

const counts = new Map()
for (const diagnostic of diagnostics) {
  counts.set(diagnostic.code, (counts.get(diagnostic.code) ?? 0) + 1)
}
const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1])

console.log(`fixture: ${diagnostics.length} diagnostics across ${counts.size} rules`)
for (const [code, count] of sorted) {
  console.log(`  ${count.toString().padStart(3)}  ${code}`)
}

let failed = false

if (result.status === 0) {
  console.error('error: violations.ts produced no failing exit code')
  failed = true
}

if (missing.length > 0) {
  console.error('error: expected rules did not fire:')
  for (const code of missing) {
    console.error(`  ${code}`)
  }
  failed = true
}

if (wrongSeverity.length > 0) {
  console.error('error: expected rules did not report at error severity:')
  for (const code of wrongSeverity) {
    console.error(`  ${code}`)
  }
  failed = true
}

if (cleanDiagnostics.length > 0) {
  console.error('error: clean.ts must have zero diagnostics:')
  for (const diagnostic of cleanDiagnostics) {
    console.error(`  ${diagnostic.code}: ${diagnostic.message}`)
  }
  failed = true
}

if (failed) {
  process.exit(1)
}

console.log(`fixture passed: all ${EXPECTED.length} expected rules fired, clean.ts is clean`)
