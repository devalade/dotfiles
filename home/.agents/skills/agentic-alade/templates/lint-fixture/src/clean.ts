// Correct shapes. This file must produce zero diagnostics.

import type { Thing } from './types'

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

export function makeThing(id: number): Thing {
  return { id }
}

export async function settle(items: Array<Promise<number>>): Promise<Array<number>> {
  return Promise.all(items)
}

export function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`)
}
