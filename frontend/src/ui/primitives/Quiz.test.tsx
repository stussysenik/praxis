// frontend/src/ui/primitives/Quiz.test.tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Quiz } from './Quiz'
import type { Block } from '../../domain/lesson/types'

const block = {
  kind: 'quiz', id: 'q1', conceptId: 'c', prompt: 'Pick B',
  choices: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }],
  answer: 'b', explain: 'because B',
} satisfies Extract<Block, { kind: 'quiz' }>

describe('<Quiz>', () => {
  it('shows correct feedback + explanation and emits an answered event', async () => {
    const onAnswer = vi.fn()
    render(<Quiz block={block} onAnswer={onAnswer} />)
    await userEvent.click(screen.getByRole('button', { name: 'B' }))
    expect(screen.getByText(/correct/i)).toBeInTheDocument()
    expect(screen.getByText('because B')).toBeInTheDocument()
    expect(onAnswer).toHaveBeenCalledWith('q1', 'c', 'b', true)
  })

  it('shows incorrect feedback for a wrong choice', async () => {
    const onAnswer = vi.fn()
    render(<Quiz block={block} onAnswer={onAnswer} />)
    await userEvent.click(screen.getByRole('button', { name: 'A' }))
    expect(screen.getByText(/not quite/i)).toBeInTheDocument()
    expect(onAnswer).toHaveBeenCalledWith('q1', 'c', 'a', false)
  })

  it('prevents double submit (choices disabled after answering)', async () => {
    render(<Quiz block={block} onAnswer={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: 'A' }))
    expect(screen.getByRole('button', { name: 'B' })).toBeDisabled()
  })
})
