// frontend/src/state/machines/quizMachine.ts
import type { Event } from '../events'

export type QuizState = { status: 'idle' | 'correct' | 'incorrect'; chosen: string | null }

export function quizInit(): QuizState {
  return { status: 'idle', chosen: null }
}

export function quizReducer(state: QuizState, e: Event): QuizState {
  if (e.t !== 'QUIZ_ANSWERED') return state
  if (state.status !== 'idle') return state // no double-submit
  return { status: e.correct ? 'correct' : 'incorrect', chosen: e.choice }
}
