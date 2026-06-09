// frontend/src/state/machines/masteryMachine.ts
import type { Event } from '../events'
import type { Card } from '../../domain/lesson/types'
import { emptyCard, review, masteryOf, isDue } from '../../domain/srs/fsrs'

export type MasteryState = {
  cards: Record<string, Card>
  mastery: Record<string, number>
}

export function masteryInit(cards: Card[] = []): MasteryState {
  const map: Record<string, Card> = {}
  const mastery: Record<string, number> = {}
  for (const c of cards) { map[c.conceptId] = c; mastery[c.conceptId] = masteryOf(c) }
  return { cards: map, mastery }
}

function advance(state: MasteryState, conceptId: string, grade: 1 | 2 | 3 | 4, now: number): MasteryState {
  const prev = state.cards[conceptId] ?? emptyCard(conceptId)
  const card = review(prev, grade, now)
  return {
    cards: { ...state.cards, [conceptId]: card },
    mastery: { ...state.mastery, [conceptId]: masteryOf(card) },
  }
}

export function masteryReducer(state: MasteryState, e: Event, now: number): MasteryState {
  switch (e.t) {
    case 'QUIZ_ANSWERED':
      return advance(state, e.conceptId, e.correct ? 3 : 1, now)
    case 'CODE_RESULT':
      return advance(state, e.conceptId, e.passedAll ? 3 : 1, now)
    case 'CARD_REVIEWED':
      return advance(state, e.conceptId, e.grade, now)
    default:
      return state
  }
}

export function dueCards(state: MasteryState, now: number): Card[] {
  return Object.values(state.cards).filter((c) => isDue(c, now))
}
