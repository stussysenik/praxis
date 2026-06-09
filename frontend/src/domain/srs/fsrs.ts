// frontend/src/domain/srs/fsrs.ts
// FSRS-style spaced-repetition scheduler. Pure functions; `now` is injected.
//
// LEARNER NOTE: real FSRS fits 17+ weights via maximum likelihood. We use a
// faithful, legible subset: stability (days until ~90% recall) grows on success
// and collapses on lapse; difficulty drifts toward easy/hard; due = lastReview +
// stability. This keeps the scheduling intuition without the opaque weight vector.

import type { Card, Grade } from '../lesson/types'

const DAY = 86_400_000

export function emptyCard(conceptId: string): Card {
  return { conceptId, due: 0, stability: 0, difficulty: 5, reps: 0, lastReview: 0 }
}

// Mastery: saturating curve on stability. 0 days → 0, ~21 days → ~0.9.
// Clamped strictly below 1 so callers always get a value in [0, 1).
export function masteryOf(card: Card): number {
  return Math.min(1 - 1e-9, 1 - Math.exp(-card.stability / 9))
}

export function review(card: Card, grade: Grade, now: number): Card {
  const first = card.reps === 0
  // difficulty drifts: again raises it, easy lowers it; clamp 1..10
  const ddelta = { 1: 1.2, 2: 0.4, 3: 0, 4: -0.6 }[grade]
  const difficulty = clamp(card.difficulty + ddelta, 1, 10)

  let stability: number
  if (grade === 1) {
    // lapse: stability collapses but never to zero; capped at 1 day so
    // the card resurfaces quickly regardless of prior strength
    stability = Math.max(0.5, Math.min(1, card.stability * 0.4))
  } else if (first) {
    stability = { 2: 0.6, 3: 1.2, 4: 2.6 }[grade]
  } else {
    // success: grow inversely with difficulty, more for higher grades
    const gradeBoost = { 2: 1.1, 3: 1.5, 4: 2.1 }[grade]
    const diffFactor = 1 + (10 - difficulty) / 18
    stability = card.stability * gradeBoost * diffFactor
  }

  return {
    conceptId: card.conceptId,
    difficulty,
    stability,
    reps: card.reps + 1,
    lastReview: now,
    due: now + Math.round(stability * DAY),
  }
}

export function isDue(card: Card, now: number): boolean {
  return card.reps === 0 || card.due <= now
}

function clamp(x: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, x))
}
