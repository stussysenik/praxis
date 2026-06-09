// frontend/src/domain/testkit/run.test.ts
import { describe, it, expect } from 'vitest'
import { execTests } from './exec'
import type { TestCase } from '../lesson/types'

const tc = (over: Partial<TestCase>): TestCase => ({ id: 't', name: 'n', call: 'add(1,2)', expected: 3, ...over })

describe('testkit exec', () => {
  it('passes when user code satisfies the test', () => {
    const src = 'function add(a,b){ return a+b } __exports = { add }'
    const r = execTests(src, [tc({ id: 'a', name: 'adds', call: 'add(1,2)', expected: 3 })])
    expect(r[0].pass).toBe(true)
  })

  it('fails with actual vs expected when wrong', () => {
    const src = 'function add(a,b){ return a-b } __exports = { add }'
    const r = execTests(src, [tc({ call: 'add(2,1)', expected: 3 })])
    expect(r[0].pass).toBe(false)
    expect(r[0].actual).toBe(1)
    expect(r[0].expected).toBe(3)
  })

  it('reports a compile error as failing tests, not a crash', () => {
    const r = execTests('function add(a,b){ return a+ }', [tc({})])
    expect(r[0].pass).toBe(false)
    expect(r[0].error).toMatch(/compile error/)
  })

  it('reports a runtime error in the call as a failing test', () => {
    const src = 'function boom(){ throw new Error("x") } __exports = { boom }'
    const r = execTests(src, [tc({ call: 'boom()', expected: 1 })])
    expect(r[0].pass).toBe(false)
    expect(r[0].error).toMatch(/x/)
  })

  it('deep-equals objects and arrays', () => {
    const src = '__exports = { pair: (a,b) => [a,b] }'
    const r = execTests(src, [tc({ call: 'pair(1,2)', expected: [1, 2] })])
    expect(r[0].pass).toBe(true)
  })
})
