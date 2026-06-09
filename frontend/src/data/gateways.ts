// frontend/src/data/gateways.ts
import type { Lesson, Progress, Card, Grade } from '../domain/lesson/types'

// Pluggable boundaries. The app runs against memoryMock; Play is a drop-in later.
export interface ContentGateway {
  listLessons(): Promise<Lesson[]>
  getLesson(id: string): Promise<Lesson | null>
}

export interface ProgressGateway {
  loadProgress(): Promise<Progress[]>
  saveProgress(p: Progress): Promise<void>
  loadCards(): Promise<Card[]>
  reviewCard(conceptId: string, grade: Grade, now: number): Promise<Card>
}
