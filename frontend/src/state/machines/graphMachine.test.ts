// frontend/src/state/machines/graphMachine.test.ts
import { describe, it, expect } from 'vitest'
import { graphInit, graphReducer } from './graphMachine'
import type { ParamSpec } from '../../domain/lesson/types'

const params: ParamSpec[] = [{ name: 'a', min: -2, max: 2, step: 0.1, init: 1 }]

describe('graphMachine', () => {
  it('initializes param values from spec init', () => {
    const s = graphInit(params)
    expect(s.values).toEqual({ a: 1 })
  })

  it('updates a param and clamps to range', () => {
    let s = graphInit(params)
    s = graphReducer(s, { t: 'GRAPH_PARAM_SET', blockId: 'g', name: 'a', value: 5 })
    expect(s.values.a).toBe(2) // clamped to max
    s = graphReducer(s, { t: 'GRAPH_PARAM_SET', blockId: 'g', name: 'a', value: -9 })
    expect(s.values.a).toBe(-2) // clamped to min
  })

  it('ignores params it does not know about', () => {
    const s0 = graphInit(params)
    const s1 = graphReducer(s0, { t: 'GRAPH_PARAM_SET', blockId: 'g', name: 'zzz', value: 1 })
    expect(s1).toEqual(s0)
  })
})
