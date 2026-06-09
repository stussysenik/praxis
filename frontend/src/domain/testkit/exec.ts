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
    return ka.every((k) => deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
  }
  return false
}

export function execTests(src: string, tests: TestCase[]): TestResult[] {
  let sandbox: Record<string, unknown>
  try {
    // No "use strict" here: learner code may use `__exports = {...}` as a
    // CommonJS-style export pattern and strict mode would reject the `with`
    // statement used for test calls below.
    //
    // Isolation: `var __exports = {}` is declared at the top of the generated
    // function body so the assignment is always a write to a LOCAL variable,
    // not to globalThis. Each execTests() call gets its own fresh function
    // activation, so `__exports` is reset to `{}` on every run — no cross-run
    // state leaks between learner submissions in the same JS realm.
    const factory = new Function(`var __exports = {};\n${src}\n;return __exports;`)
    sandbox = (factory() as Record<string, unknown>) ?? {}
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
