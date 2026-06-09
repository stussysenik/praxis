// frontend/src/state/machines/masteryMachine.test.ts
import { describe, it, expect } from 'vitest'
import { masteryInit, masteryReducer, dueCards } from './masteryMachine'

const T0 = 1_700_000_000_000

describe('masteryMachine', () => {
  it('a correct quiz creates/advances a card and raises mastery', () => {
    let s = masteryInit()
    s = masteryReducer(s, { t: 'QUIZ_ANSWERED', blockId: 'q', conceptId: 'c', choice: 'a', correct: true }, T0)
    expect(s.cards.c.reps).toBe(1)
    expect(s.mastery.c).toBeGreaterThan(0)
  })

  it('a wrong quiz lapses the concept (grade again)', () => {
    let s = masteryInit()
    s = masteryReducer(s, { t: 'QUIZ_ANSWERED', blockId: 'q', conceptId: 'c', choice: 'a', correct: true }, T0)
    s = masteryReducer(s, { t: 'QUIZ_ANSWERED', blockId: 'q', conceptId: 'c', choice: 'b', correct: false }, T0 + 1000)
    expect(s.cards.c.reps).toBe(2)
  })

  it('explicit CARD_REVIEWED advances the schedule', () => {
    let s = masteryInit()
    s = masteryReducer(s, { t: 'CARD_REVIEWED', conceptId: 'c', grade: 3 }, T0)
    expect(s.cards.c.due).toBeGreaterThan(T0)
  })

  it('dueCards returns only cards due at now', () => {
    let s = masteryInit()
    s = masteryReducer(s, { t: 'CARD_REVIEWED', conceptId: 'c', grade: 3 }, T0)
    expect(dueCards(s, T0).length).toBe(0) // scheduled into future
    expect(dueCards(s, s.cards.c.due).length).toBe(1)
  })
})
