// frontend/src/ui/primitives/Playground.tsx
import { useReducer, useTransition } from 'react'
import styled from 'styled-components'
import { t } from '../system/theme'
import { Stack, Button } from '../system/primitives'
import { Editor } from './Editor'
import type { Block } from '../../domain/lesson/types'
import { playgroundInit, playgroundReducer } from '../../state/machines/playgroundMachine'
import { runCode } from '../../domain/testkit/run'

type PgBlock = Extract<Block, { kind: 'playground' }>

const ResultRow = styled.div<{ $pass: boolean }>`
  display: flex; justify-content: space-between; gap: ${t.space(3)};
  font-family: ${t.fontMono}; font-size: ${t.type(0)};
  padding: ${t.space(2)} ${t.space(3)}; border-radius: ${t.radiusSm};
  background: ${t.color.surface};
  color: ${(p) => (p.$pass ? t.color.ok : t.color.bad)};
`

export function Playground({
  block,
  onResult,
}: {
  block: PgBlock
  onResult: (blockId: string, conceptId: string, results: unknown[], passedAll: boolean) => void
}) {
  const [state, dispatch] = useReducer(playgroundReducer, block.starter, playgroundInit)
  const [, startTransition] = useTransition()

  async function run() {
    dispatch({ t: 'CODE_RAN', blockId: block.id })
    const results = await runCode(state.src, block.tests)
    const passedAll = results.length > 0 && results.every((r) => r.pass)
    startTransition(() => {
      dispatch({ t: 'CODE_RESULT', blockId: block.id, conceptId: block.conceptId, results, passedAll })
    })
    onResult(block.id, block.conceptId, results, passedAll)
  }

  return (
    <Stack $gap={3}>
      <Editor value={state.src} onChange={(src) => dispatch({ t: 'CODE_EDITED', blockId: block.id, src })} />
      <div>
        <Button onClick={run} disabled={state.status === 'running'}>
          {state.status === 'running' ? 'Running…' : 'Run'}
        </Button>
      </div>
      {state.results.length > 0 && (
        <Stack $gap={2}>
          {state.results.map((r) => (
            <ResultRow key={r.id} $pass={r.pass}>
              <span>{r.name}</span>
              <span>{r.pass ? 'pass' : r.error ? `error: ${r.error}` : 'fail'}</span>
            </ResultRow>
          ))}
        </Stack>
      )}
    </Stack>
  )
}
