// frontend/src/ui/lesson/useLessonStore.ts
// Bridges the pure machines + gateway to React. Holds lesson + mastery state,
// applies every Event to all relevant machines, and persists via the gateway.
// `now` is captured HERE (the side-effect edge) — domain stays clock-free.
// `nowMs` is exposed on the returned state so render-time components never
// call Date.now() themselves (which would violate react-hooks/purity).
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
  // Captured at load/dispatch edge so render-path components stay pure.
  const [nowMs, setNowMs] = useState<number>(() => Date.now())
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    content.getLesson(lessonId).then((l) => {
      if (!live) return
      setLesson(l)
      setLessonState(lessonInit(lessonId))
      setNowMs(Date.now())
    }).catch((err: unknown) => {
      if (!live) return
      setError(err instanceof Error ? err.message : 'Failed to load lesson')
    })
    progress.loadCards().then((cards: Card[]) => {
      if (!live) return
      setMastery(masteryInit(cards))
      setNowMs(Date.now())
    }).catch((err: unknown) => {
      if (!live) return
      setError(err instanceof Error ? err.message : 'Failed to load progress')
    })
    return () => { live = false }
  }, [lessonId])

  const dispatch = useCallback((e: Event) => {
    const now = Date.now()
    setNowMs(now)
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
    setNowMs(now)
    setMastery((s) => masteryReducer(s, { t: 'CARD_REVIEWED', conceptId, grade: g }, now))
    void progress.reviewCard(conceptId, g, now)
  }, [])

  return { lesson, lessonState, mastery, nowMs, error, dispatch, grade }
}
