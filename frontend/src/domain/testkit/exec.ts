// frontend/src/domain/testkit/exec.ts
// Pure execution core — no Worker APIs. Importable in tests without jsdom Worker.
import type { TestCase } from '../lesson/types'
import type { TestResult } from './types'

export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (typeof a !== typeof b) return false
  if (a && b && typeof a === 'object') {
    const ka = Object.keys(a as object), kb = Object.keys(b as object)
    if (ka.length !== kb.length) return false
    return ka.every((k) => deepEqual((a as any)[k], (b as any)[k]))
  }
  return false
}

export function execTests(src: string, tests: TestCase[]): TestResult[] {
  let sandbox: Record<string, unknown>
  try {
    // No "use strict" here: learner code uses __exports (undeclared var), which
    // strict mode would reject. The factory call(ctx) binds `this` to ctx so
    // undeclared assignments land on ctx rather than leaking to globalThis.
    const factory = new Function(`${src}\n;return (typeof __exports !== "undefined") ? __exports : this;`)
    const ctx: Record<string, unknown> = {}
    sandbox = (factory.call(ctx) as Record<string, unknown>) ?? ctx
  } catch (e) {
    return tests.map((t) => ({ id: t.id, name: t.name, pass: false, error: `compile error: ${(e as Error).message}` }))
  }
  return tests.map((t) => {
    try {
      // No "use strict": `with` is used to scope the call into the sandbox and
      // strict mode explicitly forbids `with` statements.
      const call = new Function('S', `with (S) { return (${t.call}); }`)
      const actual = call(sandbox)
      return { id: t.id, name: t.name, pass: deepEqual(actual, t.expected), actual, expected: t.expected }
    } catch (e) {
      return { id: t.id, name: t.name, pass: false, error: (e as Error).message, expected: t.expected }
    }
  })
}
