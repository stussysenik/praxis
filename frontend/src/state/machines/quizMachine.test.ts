// frontend/src/state/machines/quizMachine.test.ts
import { describe, it, expect } from 'vitest'
import { quizInit, quizReducer } from './quizMachine'

describe('quizMachine', () => {
  it('starts unanswered', () => {
    const s = quizInit()
    expect(s.status).toBe('idle')
    expect(s.chosen).toBeNull()
  })

  it('records a correct answer and locks further input', () => {
    let s = quizInit()
    s = quizReducer(s, { t: 'QUIZ_ANSWERED', blockId: 'q1', conceptId: 'c', choice: 'a', correct: true })
    expect(s.status).toBe('correct')
    expect(s.chosen).toBe('a')
    // second answer is ignored (no double-submit)
    const s2 = quizReducer(s, { t: 'QUIZ_ANSWERED', blockId: 'q1', conceptId: 'c', choice: 'b', correct: false })
    expect(s2).toEqual(s)
  })

  it('records an incorrect answer', () => {
    let s = quizInit()
    s = quizReducer(s, { t: 'QUIZ_ANSWERED', blockId: 'q1', conceptId: 'c', choice: 'b', correct: false })
    expect(s.status).toBe('incorrect')
    expect(s.chosen).toBe('b')
  })
})
