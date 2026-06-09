// frontend/src/state/machines/playgroundMachine.ts
import type { Event } from '../events'
import type { TestResult } from '../../domain/testkit/types'

export type PlaygroundState = {
  src: string
  status: 'idle' | 'running' | 'done'
  results: TestResult[]
  passedAll: boolean
}

export function playgroundInit(starter: string): PlaygroundState {
  return { src: starter, status: 'idle', results: [], passedAll: false }
}

export function playgroundReducer(state: PlaygroundState, e: Event): PlaygroundState {
  switch (e.t) {
    case 'CODE_EDITED':
      // Editing invalidates the previous run: clear stale results so the UI
      // never shows green/red feedback for code the learner has since changed.
      return { ...state, src: e.src, status: 'idle', results: [], passedAll: false }
    case 'CODE_RAN':
      return { ...state, status: 'running' }
    case 'CODE_RESULT':
      return { ...state, status: 'done', results: e.results, passedAll: e.passedAll }
    default:
      return state
  }
}
