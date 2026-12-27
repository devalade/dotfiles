// One deliberate violation per rule the skill relies on.
// verify.mjs asserts that every expected rule still fires.

import { type Thing } from './types'
import { helper } from './violations'

export function loose(a: unknown, b: unknown): boolean {
  if (a == b) return true
  return false
}

export function helper(value: unknown): string {
  return String(value)
}

export function badType(): any {
  const value: any = 1
  return value
}

export function maybe(value: string | null): string {
  return value!.toUpperCase()
}

export function floating(): void {
  Promise.resolve(1)
}

export async function badThrow(): Promise<void> {
  throw 'nope'
}

export async function badPromise(items: Array<number>): Promise<void> {
  items.forEach(async (item) => {
    await Promise.resolve(item)
  })
}

export function asserted(input: string): Thing {
  return JSON.parse(input) as Thing
}

export function badArray(): void {
  const values: number[] = [1, 2]
  values.push(3)
}

export function useEval(code: string): unknown {
  return eval(code)
}

export function logIt(): void {
  console.log('hi')
}
