// frontend/src/domain/lesson/types.ts
// The single source of truth for the content + progress model.
// Pure types — no runtime, no imports. Everything inward depends on this.

export type Choice = { id: string; label: string }
export type ParamSpec = { name: string; min: number; max: number; step: number; init: number }
export type TestCase = { id: string; name: string; call: string; expected: unknown }

export type Block =
  | { kind: 'prose'; id: string; md: string }
  | {
      kind: 'quiz'
      id: string
      conceptId: string
      prompt: string
      choices: Choice[]
      answer: string // Choice.id
      explain: string
    }
  | {
      kind: 'graph'
      id: string
      expr: string
      params: ParamSpec[]
      domain: [number, number]
    }
  | {
      kind: 'playground'
      id: string
      conceptId: string
      starter: string
      tests: TestCase[]
      lang: 'js'
    }

export type Lesson = {
  id: string
  title: string
  blocks: Block[]
  conceptIds: string[]
}

export type Concept = { id: string; title: string; prereqIds: string[] }

// FSRS card (per concept).
export type Card = {
  conceptId: string
  due: number // epoch ms
  stability: number
  difficulty: number
  reps: number
  lastReview: number // epoch ms, 0 if never
}

export type Grade = 1 | 2 | 3 | 4 // again / hard / good / easy

export type Progress = {
  lessonId: string
  completedBlockIds: string[]
  mastery: Record<string, number> // conceptId → 0..1
}
