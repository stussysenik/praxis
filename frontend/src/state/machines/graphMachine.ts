// frontend/src/state/machines/graphMachine.ts
import type { Event } from '../events'
import type { ParamSpec } from '../../domain/lesson/types'

export type GraphState = { specs: ParamSpec[]; values: Record<string, number> }

export function graphInit(specs: ParamSpec[]): GraphState {
  const values: Record<string, number> = {}
  for (const p of specs) values[p.name] = p.init
  // Defensive copy: own the specs array so later caller-side mutation can't
  // silently change machine state.
  return { specs: [...specs], values }
}

export function graphReducer(state: GraphState, e: Event): GraphState {
  if (e.t !== 'GRAPH_PARAM_SET') return state
  const spec = state.specs.find((p) => p.name === e.name)
  if (!spec) return state
  const v = Math.min(spec.max, Math.max(spec.min, e.value))
  return { ...state, values: { ...state.values, [e.name]: v } }
}
