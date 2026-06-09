// frontend/src/data/memoryMock.ts
// In-memory implementation of both gateways. Lets the whole app run with no
// backend. Play API will implement the same interfaces later.
import type { ContentGateway, ProgressGateway } from './gateways'
import type { Lesson, Progress, Card, Grade } from '../domain/lesson/types'
import { emptyCard, review } from '../domain/srs/fsrs'
import { lessons as seedLessons } from './seed/renderingPath'

export function createMemoryContentGateway(lessons: Lesson[] = seedLessons): ContentGateway {
  return {
    async listLessons() { return lessons },
    async getLesson(id) { return lessons.find((l) => l.id === id) ?? null },
  }
}

export function createMemoryProgressGateway(): ProgressGateway {
  const progress = new Map<string, Progress>()
  const cards = new Map<string, Card>()
  return {
    async loadProgress() { return [...progress.values()] },
    async saveProgress(p) { progress.set(p.lessonId, p) },
    async loadCards() { return [...cards.values()] },
    async reviewCard(conceptId: string, grade: Grade, now: number) {
      const prev = cards.get(conceptId) ?? emptyCard(conceptId)
      const next = review(prev, grade, now)
      cards.set(conceptId, next)
      return next
    },
  }
}
