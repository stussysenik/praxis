// frontend/src/domain/expr/lexer.ts
// Tokenizer for the small math language used by <Graph>.
// Supports: numbers, identifiers (x, a, pi, sin...), + - * / ^, parens, comma.

export type Token =
  | { t: 'num'; v: number }
  | { t: 'id'; v: string }
  | { t: 'op'; v: '+' | '-' | '*' | '/' | '^' }
  | { t: 'lp' }
  | { t: 'rp' }
  | { t: 'comma' }

export class ExprError extends Error {}

export function lex(src: string): Token[] {
  const out: Token[] = []
  let i = 0
  const isDigit = (c: string) => c >= '0' && c <= '9'
  const isAlpha = (c: string) => /[a-zA-Z_]/.test(c)
  while (i < src.length) {
    const c = src[i]
    if (c === ' ' || c === '\t' || c === '\n') { i++; continue }
    if (isDigit(c) || (c === '.' && isDigit(src[i + 1]))) {
      let j = i + 1
      while (j < src.length && (isDigit(src[j]) || src[j] === '.')) j++
      // Consume optional scientific-notation exponent: [eE][+-]?digits
      if (j < src.length && (src[j] === 'e' || src[j] === 'E')) {
        let k = j + 1
        if (k < src.length && (src[k] === '+' || src[k] === '-')) k++
        if (k < src.length && isDigit(src[k])) {
          while (k < src.length && isDigit(src[k])) k++
          j = k
        }
        // If no digits follow the [eE][+-]?, leave j as-is (bare 'e' stays as identifier)
      }
      const num = Number(src.slice(i, j))
      if (Number.isNaN(num)) throw new ExprError(`bad number at ${i}`)
      out.push({ t: 'num', v: num })
      i = j
      continue
    }
    if (isAlpha(c)) {
      let j = i + 1
      while (j < src.length && (isAlpha(src[j]) || isDigit(src[j]))) j++
      out.push({ t: 'id', v: src.slice(i, j) })
      i = j
      continue
    }
    if (c === '+' || c === '-' || c === '*' || c === '/' || c === '^') {
      out.push({ t: 'op', v: c })
      i++
      continue
    }
    if (c === '(') { out.push({ t: 'lp' }); i++; continue }
    if (c === ')') { out.push({ t: 'rp' }); i++; continue }
    if (c === ',') { out.push({ t: 'comma' }); i++; continue }
    throw new ExprError(`unexpected character '${c}' at ${i}`)
  }
  return out
}
