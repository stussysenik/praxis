// frontend/src/domain/expr/parser.ts
// Pratt parser: tokens → AST. Handles precedence (^ > unary - > * / > + -),
// right-assoc ^, function calls f(x), grouping.
import { type Token, ExprError } from './lexer'

export type Ast =
  | { k: 'num'; v: number }
  | { k: 'var'; name: string }
  | { k: 'unary'; op: '-'; arg: Ast }
  | { k: 'bin'; op: '+' | '-' | '*' | '/' | '^'; l: Ast; r: Ast }
  | { k: 'call'; name: string; args: Ast[] }

const PREC: Record<string, number> = { '+': 10, '-': 10, '*': 20, '/': 20, '^': 30 }

export function parse(tokens: Token[]): Ast {
  let pos = 0
  const peek = () => tokens[pos]
  const next = () => tokens[pos++]

  function parseExpr(minPrec: number): Ast {
    let left = parsePrefix()
    while (pos < tokens.length) {
      const tk = peek()
      if (tk.t !== 'op') break
      const prec = PREC[tk.v]
      if (prec < minPrec) break
      next()
      const rightAssoc = tk.v === '^'
      const right = parseExpr(rightAssoc ? prec : prec + 1)
      left = { k: 'bin', op: tk.v, l: left, r: right }
    }
    return left
  }

  function parsePrefix(): Ast {
    const tk = next()
    if (!tk) throw new ExprError('unexpected end of input')
    if (tk.t === 'num') return { k: 'num', v: tk.v }
    if (tk.t === 'op' && tk.v === '-') return { k: 'unary', op: '-', arg: parseExpr(25) }
    if (tk.t === 'lp') {
      const inner = parseExpr(0)
      expect('rp')
      return inner
    }
    if (tk.t === 'id') {
      if (peek()?.t === 'lp') {
        next() // consume '('
        const args: Ast[] = []
        if (peek()?.t !== 'rp') {
          args.push(parseExpr(0))
          while (peek()?.t === 'comma') { next(); args.push(parseExpr(0)) }
        }
        expect('rp')
        return { k: 'call', name: tk.v, args }
      }
      return { k: 'var', name: tk.v }
    }
    throw new ExprError(`unexpected token ${JSON.stringify(tk)}`)
  }

  function expect(t: Token['t']) {
    const tk = next()
    if (!tk || tk.t !== t) throw new ExprError(`expected ${t}`)
  }

  const ast = parseExpr(0)
  if (pos !== tokens.length) throw new ExprError('trailing tokens')
  return ast
}
