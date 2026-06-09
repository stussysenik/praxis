// frontend/src/domain/srs/fsrs.test.ts
import { describe, it, expect } from 'vitest'
import { emptyCard, review, masteryOf, isDue } from './fsrs'

const DAY = 86_400_000
const T0 = 1_700_000_000_000 // fixed injected "now"

describe('fsrs', () => {
  it('new card is due immediately and has zero mastery', () => {
    const c = emptyCard('rendering')
    expect(isDue(c, T0)).toBe(true)
    expect(masteryOf(c)).toBe(0)
  })

  it('a good first review schedules into the future', () => {
    const c = review(emptyCard('x'), 3, T0)
    expect(c.reps).toBe(1)
    expect(c.due).toBeGreaterThan(T0)
    expect(c.stability).toBeGreaterThan(0)
    expect(isDue(c, T0)).toBe(false)
  })

  it('repeated good reviews increase stability (and mastery) monotonically', () => {
    let c = review(emptyCard('x'), 3, T0)
    const m1 = masteryOf(c)
    c = review(c, 3, c.due)
    const m2 = masteryOf(c)
    expect(c.stability).toBeGreaterThan(0)
    expect(m2).toBeGreaterThan(m1)
  })

  it('a lapse (grade 1) collapses stability and makes the card due soon', () => {
    let c = review(emptyCard('x'), 4, T0)
    c = review(c, 4, c.due)
    const strong = c.stability
    c = review(c, 1, c.due)
    expect(c.stability).toBeLessThan(strong)
    expect(c.due - c.lastReview).toBeLessThanOrEqual(DAY)
  })

  it('easy grows faster than hard', () => {
    const easy = review(emptyCard('x'), 4, T0)
    const hard = review(emptyCard('x'), 2, T0)
    expect(easy.stability).toBeGreaterThan(hard.stability)
  })

  it('mastery saturates below 1', () => {
    let c = emptyCard('x')
    for (let i = 0; i < 12; i++) c = review(c, 4, c.due)
    const m = masteryOf(c)
    expect(m).toBeGreaterThan(0.9)
    expect(m).toBeLessThan(1)
  })
})
