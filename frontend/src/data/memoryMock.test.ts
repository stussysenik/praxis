// frontend/src/data/memoryMock.test.ts
import { describe, it, expect } from 'vitest'
import { createMemoryContentGateway, createMemoryProgressGateway } from './memoryMock'

const T0 = 1_700_000_000_000

describe('memoryMock', () => {
  it('lists and gets the seed lessons', async () => {
    const c = createMemoryContentGateway()
    const all = await c.listLessons()
    expect(all.length).toBeGreaterThan(0)
    const one = await c.getLesson(all[0].id)
    expect(one?.id).toBe(all[0].id)
    expect(await c.getLesson('nope')).toBeNull()
  })

  it('round-trips progress', async () => {
    const p = createMemoryProgressGateway()
    await p.saveProgress({ lessonId: 'L1', completedBlockIds: ['b1'], mastery: {} })
    const loaded = await p.loadProgress()
    expect(loaded).toHaveLength(1)
    expect(loaded[0].completedBlockIds).toEqual(['b1'])
  })

  it('reviews a card and persists it', async () => {
    const p = createMemoryProgressGateway()
    const card = await p.reviewCard('c', 3, T0)
    expect(card.reps).toBe(1)
    const cards = await p.loadCards()
    expect(cards).toHaveLength(1)
  })

  it('the seed lesson exercises all five block kinds except scrim', async () => {
    const c = createMemoryContentGateway()
    const [lesson] = await c.listLessons()
    const kinds = new Set(lesson.blocks.map((b) => b.kind))
    expect(kinds).toEqual(new Set(['prose', 'quiz', 'graph', 'playground']))
  })
})
