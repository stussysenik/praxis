// frontend/src/data/playApi.ts
// Drop-in Play backend adapter implementing ContentGateway + ProgressGateway.
// Default off — the app still wires memoryMock. Set VITE_API_BASE to opt in.
import type { ContentGateway, ProgressGateway } from './gateways'
import type { Lesson, Progress, Card, Grade } from '../domain/lesson/types'

const BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:9000'

export function createPlayContentGateway(base = BASE): ContentGateway {
  return {
    async listLessons() {
      return (await fetch(`${base}/api/lessons`)).json() as Promise<Lesson[]>
    },
    async getLesson(id) {
      const res = await fetch(`${base}/api/lessons/${id}`)
      return res.ok ? ((await res.json()) as Lesson) : null
    },
  }
}

export function createPlayProgressGateway(base = BASE): ProgressGateway {
  return {
    async loadProgress() {
      return (await fetch(`${base}/api/progress`)).json() as Promise<Progress[]>
    },
    async saveProgress(p) {
      await fetch(`${base}/api/progress`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(p),
      })
    },
    // Phase 1: cards live client-side until reviewed; server is notified on review.
    async loadCards(): Promise<Card[]> {
      return []
    },
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- server derives its own timestamp; interface requires the param
    async reviewCard(conceptId: string, grade: Grade, _now: number): Promise<Card> {
      const res = await fetch(`${base}/api/srs/review`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ conceptId, grade }),
      })
      return (await res.json()) as Card
    },
  }
}
