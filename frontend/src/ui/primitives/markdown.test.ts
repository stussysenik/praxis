// frontend/src/ui/primitives/markdown.test.ts
import { describe, it, expect } from 'vitest'
import { parseMarkdown } from './markdown'

describe('parseMarkdown (safe subset)', () => {
  it('parses headings and paragraphs', () => {
    const ast = parseMarkdown('# Title\n\nHello world')
    expect(ast[0]).toEqual({ type: 'heading', level: 1, text: 'Title' })
    expect(ast[1]).toEqual({ type: 'p', text: 'Hello world' })
  })

  it('parses fenced code blocks', () => {
    const ast = parseMarkdown('```\nconst x = 1\n```')
    expect(ast[0]).toEqual({ type: 'code', text: 'const x = 1' })
  })

  it('parses unordered lists', () => {
    const ast = parseMarkdown('- a\n- b')
    expect(ast[0]).toEqual({ type: 'ul', items: ['a', 'b'] })
  })

  it('never emits raw html — angle brackets are treated as text', () => {
    const ast = parseMarkdown('<img src=x onerror=alert(1)>')
    expect(ast[0]).toEqual({ type: 'p', text: '<img src=x onerror=alert(1)>' })
  })
})
