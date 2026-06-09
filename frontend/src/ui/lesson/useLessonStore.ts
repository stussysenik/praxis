// frontend/src/ui/lesson/useLessonStore.ts
// Bridges the pure machines + gateway to React. Holds lesson + mastery state,
// applies every Event to all relevant machines, and persists via the gateway.
// `now` is read from Date.now() HERE (the edge) — domain stays clock-free.
import { useCallback, useEffect, useState } from 'react'
import type { Lesson, Card, Grade } from '../../domain/lesson/types'
import type { Event } from '../../state/events'
import { lessonInit, lessonReducer, type LessonState } from '../../state/machines/lessonMachine'
import { masteryInit, masteryReducer, type MasteryState } from '../../state/machines/masteryMachine'
import { createMemoryContentGateway, createMemoryProgressGateway } from '../../data/memoryMock'

const content = createMemoryContentGateway()
const progress = createMemoryProgressGateway()

export function useLessonStore(lessonId: string) {
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [lessonState, setLessonState] = useState<LessonState>(() => lessonInit(lessonId))
  const [mastery, setMastery] = useState<MasteryState>(() => masteryInit())

  useEffect(() => {
    let live = true
    content.getLesson(lessonId).then((l) => {
      if (!live) return
      setLesson(l)
      setLessonState(lessonInit(lessonId))
    })
    progress.loadCards().then((cards: Card[]) => live && setMastery(masteryInit(cards)))
    return () => { live = false }
  }, [lessonId])

  const dispatch = useCallback((e: Event) => {
    const now = Date.now()
    setLessonState((s) => {
      const next = lessonReducer(s, e)
      if (next !== s) {
        void progress.saveProgress({
          lessonId: next.lessonId,
          completedBlockIds: next.completedBlockIds,
          mastery: {},
        })
      }
      return next
    })
    setMastery((s) => masteryReducer(s, e, now))
  }, [])

  const grade = useCallback((conceptId: string, g: Grade) => {
    const now = Date.now()
    setMastery((s) => masteryReducer(s, { t: 'CARD_REVIEWED', conceptId, grade: g }, now))
    void progress.reviewCard(conceptId, g, now)
  }, [])

  return { lesson, lessonState, mastery, dispatch, grade }
}
