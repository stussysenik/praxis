// frontend/src/ui/primitives/Quiz.tsx
import { useReducer } from 'react'
import styled from 'styled-components'
import { t } from '../system/theme'
import { Stack, Callout } from '../system/primitives'
import type { Block } from '../../domain/lesson/types'
import { quizInit, quizReducer } from '../../state/machines/quizMachine'

type QuizBlock = Extract<Block, { kind: 'quiz' }>

const ChoiceBtn = styled.button<{ $state?: 'right' | 'wrong' | 'idle' }>`
  text-align: left; font: inherit; cursor: pointer;
  padding: ${t.space(3)} ${t.space(4)};
  border-radius: ${t.radiusSm};
  background: ${t.color.bg};
  border: 1px solid ${(p) => (p.$state === 'right' ? t.color.ok : p.$state === 'wrong' ? t.color.bad : t.color.line)};
  transition: border-color ${t.durFast} ${t.ease};
  &:disabled { cursor: default; }
  &:hover:not(:disabled) { border-color: ${t.color.accent}; }
`

export function Quiz({
  block,
  onAnswer,
}: {
  block: QuizBlock
  onAnswer: (blockId: string, conceptId: string, choice: string, correct: boolean) => void
}) {
  const [state, dispatch] = useReducer(quizReducer, undefined, quizInit)
  const answered = state.status !== 'idle'

  function choose(choiceId: string) {
    if (answered) return
    const correct = choiceId === block.answer
    dispatch({ t: 'QUIZ_ANSWERED', blockId: block.id, conceptId: block.conceptId, choice: choiceId, correct })
    onAnswer(block.id, block.conceptId, choiceId, correct)
  }

  return (
    <Stack $gap={3}>
      <strong>{block.prompt}</strong>
      <Stack $gap={2}>
        {block.choices.map((c) => {
          const isChosen = state.chosen === c.id
          const isAnswer = c.id === block.answer
          const tone = !answered ? 'idle' : isAnswer ? 'right' : isChosen ? 'wrong' : 'idle'
          return (
            <ChoiceBtn key={c.id} $state={tone} disabled={answered} onClick={() => choose(c.id)}>
              {c.label}
            </ChoiceBtn>
          )
        })}
      </Stack>
      {state.status === 'correct' && <Callout $tone="ok">Correct — <span>{block.explain}</span></Callout>}
      {state.status === 'incorrect' && <Callout $tone="bad">Not quite — <span>{block.explain}</span></Callout>}
    </Stack>
  )
}
