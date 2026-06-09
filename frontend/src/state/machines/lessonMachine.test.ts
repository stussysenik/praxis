// frontend/src/state/machines/lessonMachine.test.ts
import { describe, it, expect } from 'vitest'
import { lessonInit, lessonReducer } from './lessonMachine'

describe('lessonMachine', () => {
  it('marks blocks viewed once (no dupes)', () => {
    let s = lessonInit('L1')
    s = lessonReducer(s, { t: 'BLOCK_VIEWED', blockId: 'b1' })
    s = lessonReducer(s, { t: 'BLOCK_VIEWED', blockId: 'b1' })
    expect(s.completedBlockIds).toEqual(['b1'])
  })

  it('a correct quiz marks the block complete', () => {
    let s = lessonInit('L1')
    s = lessonReducer(s, { t: 'QUIZ_ANSWERED', blockId: 'q1', conceptId: 'c', choice: 'a', correct: true })
    expect(s.completedBlockIds).toContain('q1')
  })

  it('passing all tests marks the playground block complete', () => {
    let s = lessonInit('L1')
    s = lessonReducer(s, { t: 'CODE_RESULT', blockId: 'p1', conceptId: 'c', results: [], passedAll: true })
    expect(s.completedBlockIds).toContain('p1')
  })

  it('exposes a Progress snapshot', () => {
    let s = lessonInit('L1')
    s = lessonReducer(s, { t: 'BLOCK_VIEWED', blockId: 'b1' })
    expect(s.lessonId).toBe('L1')
    expect(s.completedBlockIds).toEqual(['b1'])
  })
})
