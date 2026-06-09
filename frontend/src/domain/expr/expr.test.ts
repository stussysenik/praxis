// frontend/src/domain/expr/expr.test.ts
import { describe, it, expect } from 'vitest'
import { compileFn, compile, evaluate, ExprError } from './index'

describe('expr', () => {
  it('evaluates arithmetic with precedence', () => {
    expect(evaluate(compile('1 + 2 * 3'), {})).toBe(7)
    expect(evaluate(compile('(1 + 2) * 3'), {})).toBe(9)
  })

  it('handles unary minus and exponent right-assoc', () => {
    expect(evaluate(compile('-2^2'), {})).toBe(-4) // -(2^2)
    expect(evaluate(compile('2^3^2'), {})).toBe(512) // 2^(3^2)
  })

  it('binds the plot variable and params via scope', () => {
    const f = compileFn('sin(x) + a')
    expect(f(0, { a: 1 })).toBeCloseTo(1)
    expect(f(Math.PI / 2, { a: 0 })).toBeCloseTo(1)
  })

  it('knows pi and e constants', () => {
    expect(evaluate(compile('pi'), {})).toBeCloseTo(Math.PI)
  })

  it('supports multi-arg functions', () => {
    expect(evaluate(compile('max(1, 5, 3)'), {})).toBe(5)
  })

  it('throws ExprError on unknown variable', () => {
    expect(() => evaluate(compile('q'), {})).toThrow(ExprError)
  })

  it('throws ExprError on malformed input, not a generic crash', () => {
    expect(() => compile('1 +')).toThrow(ExprError)
    expect(() => compile('sin(')).toThrow(ExprError)
    expect(() => compile('1 2')).toThrow(ExprError)
    expect(() => compile('@')).toThrow(ExprError)
  })

  it('division by zero yields Infinity, not a throw (caller skips NaN/Inf samples)', () => {
    expect(evaluate(compile('1/0'), {})).toBe(Infinity)
  })

  it('parses scientific notation numbers correctly', () => {
    expect(evaluate(compile('1e-3'), {})).toBeCloseTo(0.001)
    expect(evaluate(compile('2.5e3'), {})).toBeCloseTo(2500)
    expect(evaluate(compile('1e10'), {})).toBeCloseTo(1e10)
  })

  it('constant e and exp() are unaffected by scientific-notation lexing', () => {
    expect(evaluate(compile('e'), {})).toBeCloseTo(Math.E)
    expect(evaluate(compile('exp(1)'), {})).toBeCloseTo(Math.E)
  })
})
