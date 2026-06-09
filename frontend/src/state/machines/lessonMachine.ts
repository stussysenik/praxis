// frontend/src/state/machines/lessonMachine.ts
import type { Event } from '../events'

export type LessonState = { lessonId: string; completedBlockIds: string[] }

export function lessonInit(lessonId: string, completed: string[] = []): LessonState {
  return { lessonId, completedBlockIds: completed }
}

function complete(state: LessonState, blockId: string): LessonState {
  if (state.completedBlockIds.includes(blockId)) return state
  return { ...state, completedBlockIds: [...state.completedBlockIds, blockId] }
}

export function lessonReducer(state: LessonState, e: Event): LessonState {
  switch (e.t) {
    case 'BLOCK_VIEWED':
      return complete(state, e.blockId)
    case 'QUIZ_ANSWERED':
      return e.correct ? complete(state, e.blockId) : state
    case 'CODE_RESULT':
      return e.passedAll ? complete(state, e.blockId) : state
    default:
      return state
  }
}
