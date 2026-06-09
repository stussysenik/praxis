// frontend/src/domain/expr/index.ts
import { lex, ExprError } from './lexer'
import { parse, type Ast } from './parser'
import { evaluate } from './evaluate'

export { ExprError }
export type { Ast }

export function compile(src: string): Ast {
  return parse(lex(src))
}

// Convenience: compile once, return a sampler. Throws ExprError on bad source.
export function compileFn(src: string, varName = 'x') {
  const ast = compile(src)
  return (x: number, params: Record<string, number> = {}) =>
    evaluate(ast, { [varName]: x, ...params })
}

export { parse, evaluate, lex }
