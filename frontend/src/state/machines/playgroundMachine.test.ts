// frontend/src/state/machines/playgroundMachine.test.ts
import { describe, it, expect } from 'vitest'
import { playgroundInit, playgroundReducer } from './playgroundMachine'

describe('playgroundMachine', () => {
  it('starts with the starter source and idle', () => {
    const s = playgroundInit('const x = 1')
    expect(s.src).toBe('const x = 1')
    expect(s.status).toBe('idle')
    expect(s.results).toEqual([])
  })

  it('edits update source and reset stale results', () => {
    let s = playgroundInit('a')
    // run first so there are stale results to clear
    s = playgroundReducer(s, {
      t: 'CODE_RESULT', blockId: 'p', conceptId: 'c',
      results: [{ id: 't', name: 'n', pass: true }], passedAll: true,
    })
    s = playgroundReducer(s, { t: 'CODE_EDITED', blockId: 'p', src: 'b' })
    expect(s.src).toBe('b')
    expect(s.status).toBe('idle')
    expect(s.results).toEqual([])
    expect(s.passedAll).toBe(false)
  })

  it('running sets status to running, result fills in', () => {
    let s = playgroundInit('a')
    s = playgroundReducer(s, { t: 'CODE_RAN', blockId: 'p' })
    expect(s.status).toBe('running')
    s = playgroundReducer(s, {
      t: 'CODE_RESULT', blockId: 'p', conceptId: 'c',
      results: [{ id: 't', name: 'n', pass: true }], passedAll: true,
    })
    expect(s.status).toBe('done')
    expect(s.results).toHaveLength(1)
    expect(s.passedAll).toBe(true)
  })
})
