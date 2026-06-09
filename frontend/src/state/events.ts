// frontend/src/state/events.ts
// The typed event vocabulary of the app. Presentation dispatches these;
// machines reduce them. Single source of truth for "what can happen."
import type { Grade } from '../domain/lesson/types'
import type { TestResult } from '../domain/testkit/types'

export type Event =
  | { t: 'LESSON_OPENED'; lessonId: string }
  | { t: 'BLOCK_VIEWED'; blockId: string }
  | { t: 'QUIZ_ANSWERED'; blockId: string; conceptId: string; choice: string; correct: boolean }
  | { t: 'GRAPH_PARAM_SET'; blockId: string; name: string; value: number }
  | { t: 'CODE_EDITED'; blockId: string; src: string }
  | { t: 'CODE_RAN'; blockId: string }
  | { t: 'CODE_RESULT'; blockId: string; conceptId: string; results: TestResult[]; passedAll: boolean }
  | { t: 'CARD_REVIEWED'; conceptId: string; grade: Grade }
