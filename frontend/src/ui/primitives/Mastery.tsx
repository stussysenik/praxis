// frontend/src/ui/primitives/Mastery.tsx
import styled from 'styled-components'
import { t } from '../system/theme'
import { Stack, Button, Card as CardBox } from '../system/primitives'
import type { Card, Grade } from '../../domain/lesson/types'
import { isDue } from '../../domain/srs/fsrs'

const Bar = styled.div`
  height: 8px; background: ${t.color.line}; border-radius: 99px; overflow: hidden;
  > span { display: block; height: 100%; background: ${t.color.accent}; transition: width ${t.dur} ${t.ease}; }
`
const Concept = styled.div`
  display: grid; grid-template-columns: 1fr 8rem; gap: ${t.space(3)}; align-items: center;
`

export function Mastery({
  cards, mastery, titles, now, onGrade,
}: {
  cards: Card[]
  mastery: Record<string, number>
  titles: Record<string, string>
  now: number
  onGrade: (conceptId: string, grade: Grade) => void
}) {
  const due = cards.filter((c) => isDue(c, now))
  return (
    <CardBox>
      <Stack $gap={4}>
        <strong>{due.length} due today</strong>
        <Stack $gap={3}>
          {cards.map((c) => (
            <Concept key={c.conceptId}>
              <Stack $gap={1}>
                <span>{titles[c.conceptId] ?? c.conceptId}</span>
                <Bar><span style={{ width: `${Math.round((mastery[c.conceptId] ?? 0) * 100)}%` }} /></Bar>
              </Stack>
              {isDue(c, now) ? (
                <Stack $gap={1} $row>
                  <Button $variant="ghost" onClick={() => onGrade(c.conceptId, 1)}>Again</Button>
                  <Button $variant="ghost" onClick={() => onGrade(c.conceptId, 3)}>Good</Button>
                  <Button $variant="ghost" onClick={() => onGrade(c.conceptId, 4)}>Easy</Button>
                </Stack>
              ) : (
                <span style={{ color: 'var(--color-muted)', fontSize: 'var(--type-0)' }}>scheduled</span>
              )}
            </Concept>
          ))}
        </Stack>
      </Stack>
    </CardBox>
  )
}
