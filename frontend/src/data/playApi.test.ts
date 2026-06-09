// frontend/src/data/playApi.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPlayContentGateway, createPlayProgressGateway } from './playApi'

beforeEach(() => { vi.restoreAllMocks() })

describe('playApi gateway', () => {
  it('lists lessons from the API', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => [{ id: 'L1' }] }) as unknown as Response))
    const g = createPlayContentGateway('http://x')
    expect(await g.listLessons()).toEqual([{ id: 'L1' }])
  })

  it('returns null for a missing lesson (404)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false }) as unknown as Response))
    const g = createPlayContentGateway('http://x')
    expect(await g.getLesson('nope')).toBeNull()
  })

  it('posts a review and returns the updated card', async () => {
    const card = { conceptId: 'c', due: 1, stability: 1, difficulty: 5, reps: 1, lastReview: 0 }
    const f = vi.fn(async () => ({ ok: true, json: async () => card }) as unknown as Response)
    vi.stubGlobal('fetch', f)
    const g = createPlayProgressGateway('http://x')
    expect(await g.reviewCard('c', 3, 0)).toEqual(card)
    expect(f).toHaveBeenCalledWith('http://x/api/srs/review', expect.objectContaining({ method: 'POST' }))
  })
})
