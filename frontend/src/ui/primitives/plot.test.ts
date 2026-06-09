// frontend/src/ui/primitives/plot.test.ts
import { describe, it, expect } from 'vitest'
import { samplePath } from './plot'

describe('samplePath', () => {
  it('produces a path string for a valid expression', () => {
    const { path, error } = samplePath('x', { a: 0 }, [-1, 1], 10, { w: 100, h: 100 })
    expect(error).toBeNull()
    expect(path.startsWith('M') || path.startsWith('L')).toBe(true)
  })

  it('returns an error (not throw) for an invalid expression', () => {
    const { path, error } = samplePath('1 +', {}, [-1, 1], 10, { w: 100, h: 100 })
    expect(error).toMatch(/./)
    expect(path).toBe('')
  })

  it('breaks the path at non-finite samples (uses M to restart)', () => {
    // 1/x has a singularity at 0 → that sample is skipped, path restarts
    const { path } = samplePath('1/x', {}, [-1, 1], 5, { w: 100, h: 100 })
    const moves = (path.match(/M/g) || []).length
    expect(moves).toBeGreaterThanOrEqual(2)
  })

  it('never produces NaN or Infinity in the path string', () => {
    const { path } = samplePath('1/x', {}, [-1, 1], 20, { w: 100, h: 100 })
    expect(path).not.toMatch(/NaN/)
    expect(path).not.toMatch(/Infinity/)
  })
})
