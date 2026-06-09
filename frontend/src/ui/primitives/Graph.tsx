// frontend/src/ui/primitives/Graph.tsx
import { useDeferredValue, useReducer } from 'react'
import styled from 'styled-components'
import { t } from '../system/theme'
import { Stack, Callout } from '../system/primitives'
import type { Block } from '../../domain/lesson/types'
import { graphInit, graphReducer } from '../../state/machines/graphMachine'
import { samplePath } from './plot'

type GraphBlock = Extract<Block, { kind: 'graph' }>
const BOX = { w: 480, h: 280 }

const Svg = styled.svg`
  width: 100%; height: auto; aspect-ratio: ${BOX.w} / ${BOX.h};
  background: ${t.color.surface}; border: 1px solid ${t.color.line}; border-radius: ${t.radiusSm};
  path { fill: none; stroke: ${t.color.accent}; stroke-width: 2; }
`
const Row = styled.label`
  display: grid; grid-template-columns: 1.5rem 1fr 3rem; gap: ${t.space(3)};
  align-items: center; font-family: ${t.fontMono}; font-size: ${t.type(0)};
`

export function Graph({
  block,
  onParam,
}: {
  block: GraphBlock
  onParam: (blockId: string, name: string, value: number) => void
}) {
  const [state, dispatch] = useReducer(graphReducer, block.params, graphInit)
  // defer the param values used for plotting so dragging stays responsive
  const plotValues = useDeferredValue(state.values)
  const { path, error } = samplePath(block.expr, plotValues, block.domain, 240, BOX)

  function setParam(name: string, value: number) {
    dispatch({ t: 'GRAPH_PARAM_SET', blockId: block.id, name, value })
    onParam(block.id, name, value)
  }

  return (
    <Stack $gap={3}>
      <code style={{ fontFamily: 'var(--font-mono)' }}>y = {block.expr}</code>
      {error ? (
        <Callout $tone="bad">Invalid expression: {error}</Callout>
      ) : (
        <Svg viewBox={`0 0 ${BOX.w} ${BOX.h}`} role="img" aria-label={`plot of ${block.expr}`}>
          <path d={path} />
        </Svg>
      )}
      <Stack $gap={2}>
        {block.params.map((p) => (
          <Row key={p.name}>
            <span>{p.name}</span>
            <input
              type="range" aria-label={p.name}
              min={p.min} max={p.max} step={p.step} value={state.values[p.name]}
              onChange={(e) => setParam(p.name, Number(e.target.value))}
            />
            <span>{state.values[p.name].toFixed(1)}</span>
          </Row>
        ))}
      </Stack>
    </Stack>
  )
}
