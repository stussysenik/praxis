// frontend/src/domain/expr/evaluate.ts
import type { Ast } from './parser'
import { ExprError } from './lexer'

const CONSTS: Record<string, number> = { pi: Math.PI, e: Math.E }
const FNS: Record<string, (...a: number[]) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan,
  abs: Math.abs, sqrt: Math.sqrt, exp: Math.exp, log: Math.log,
  floor: Math.floor, ceil: Math.ceil, min: Math.min, max: Math.max,
  pow: Math.pow,
}

export function evaluate(ast: Ast, scope: Record<string, number>): number {
  switch (ast.k) {
    case 'num': return ast.v
    case 'var': {
      if (ast.name in scope) return scope[ast.name]
      if (ast.name in CONSTS) return CONSTS[ast.name]
      throw new ExprError(`unknown variable '${ast.name}'`)
    }
    case 'unary': return -evaluate(ast.arg, scope)
    case 'bin': {
      const l = evaluate(ast.l, scope)
      const r = evaluate(ast.r, scope)
      switch (ast.op) {
        case '+': return l + r
        case '-': return l - r
        case '*': return l * r
        case '/': return l / r
        case '^': return Math.pow(l, r)
        default: throw new ExprError(`unknown operator '${(ast as { op: string }).op}'`)
      }
    }
    case 'call': {
      const fn = FNS[ast.name]
      if (!fn) throw new ExprError(`unknown function '${ast.name}'`)
      return fn(...ast.args.map((a) => evaluate(a, scope)))
    }
  }
}
