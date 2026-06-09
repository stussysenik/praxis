// frontend/src/ui/lesson/LessonRenderer.tsx
import styled from 'styled-components'
import { t } from '../system/theme'
import { Stack, Card } from '../system/primitives'
import type { Lesson } from '../../domain/lesson/types'
import type { Event } from '../../state/events'
import { Prose } from '../primitives/Prose'
import { Quiz } from '../primitives/Quiz'
import { Graph } from '../primitives/Graph'
import { Playground } from '../primitives/Playground'
import { Mastery } from '../primitives/Mastery'
import type { MasteryState } from '../../state/machines/masteryMachine'
import type { Grade } from '../../domain/lesson/types'

const concepts: Record<string, string> = {
  'frame-budget': 'The 16ms frame budget',
  sampling: 'Sampling a function to a path',
  'pure-render': 'Pure render functions',
}

const Page = styled.main`
  max-width: 720px; margin: 0 auto; padding: ${t.space(7)} ${t.space(5)} ${t.space(8)};
  display: flex; flex-direction: column; gap: ${t.space(7)};
  h1.title { font-size: ${t.type(5)}; margin: 0; }
`

export function LessonRenderer({
  lesson, mastery, nowMs, dispatch, grade,
}: {
  lesson: Lesson
  mastery: MasteryState
  nowMs: number
  dispatch: (e: Event) => void
  grade: (conceptId: string, g: Grade) => void
}) {
  return (
    <Page>
      <h1 className="title">{lesson.title}</h1>
      {lesson.blocks.map((b) => {
        switch (b.kind) {
          case 'prose':
            return <Prose key={b.id} id={b.id} md={b.md} onView={(id) => dispatch({ t: 'BLOCK_VIEWED', blockId: id })} />
          case 'quiz':
            return (
              <Card key={b.id}>
                <Quiz block={b} onAnswer={(blockId, conceptId, choice, correct) =>
                  dispatch({ t: 'QUIZ_ANSWERED', blockId, conceptId, choice, correct })} />
              </Card>
            )
          case 'graph':
            return (
              <Card key={b.id}>
                <Graph block={b} onParam={(blockId, name, value) =>
                  dispatch({ t: 'GRAPH_PARAM_SET', blockId, name, value })} />
              </Card>
            )
          case 'playground':
            return (
              <Card key={b.id}>
                <Playground block={b} onResult={(blockId, conceptId, results, passedAll) =>
                  dispatch({ t: 'CODE_RESULT', blockId, conceptId, results: results as import('../../domain/testkit/types').TestResult[], passedAll })} />
              </Card>
            )
        }
      })}
      <Stack $gap={4}>
        <Mastery
          cards={Object.values(mastery.cards)}
          mastery={mastery.mastery}
          titles={concepts}
          now={nowMs}
          onGrade={grade}
        />
      </Stack>
    </Page>
  )
}
