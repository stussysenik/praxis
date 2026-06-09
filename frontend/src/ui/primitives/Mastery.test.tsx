// frontend/src/ui/primitives/Mastery.test.tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Mastery } from './Mastery'
import type { Card } from '../../domain/lesson/types'

const cards: Card[] = [
  { conceptId: 'frame-budget', due: 0, stability: 0, difficulty: 5, reps: 0, lastReview: 0 },
]
const titles = { 'frame-budget': 'The 16ms frame budget' }

describe('<Mastery>', () => {
  it('shows a due count and a mastery bar per concept', () => {
    render(<Mastery cards={cards} mastery={{ 'frame-budget': 0.3 }} titles={titles} now={1000} onGrade={() => {}} />)
    expect(screen.getByText(/1 due/i)).toBeInTheDocument()
    expect(screen.getByText('The 16ms frame budget')).toBeInTheDocument()
  })

  it('grading a due card emits onGrade with the chosen grade', async () => {
    const onGrade = vi.fn()
    render(<Mastery cards={cards} mastery={{ 'frame-budget': 0 }} titles={titles} now={1000} onGrade={onGrade} />)
    await userEvent.click(screen.getByRole('button', { name: /good/i }))
    expect(onGrade).toHaveBeenCalledWith('frame-budget', 3)
  })
})
