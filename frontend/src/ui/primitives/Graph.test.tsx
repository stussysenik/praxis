// frontend/src/ui/primitives/Graph.test.tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Graph } from './Graph'
import type { Block } from '../../domain/lesson/types'

const block = {
  kind: 'graph', id: 'g', expr: 'sin(x) + a',
  params: [{ name: 'a', min: -2, max: 2, step: 0.1, init: 0 }],
  domain: [-3, 3] as [number, number],
} satisfies Extract<Block, { kind: 'graph' }>

describe('<Graph>', () => {
  it('renders an svg path for a valid expression', () => {
    render(<Graph block={block} onParam={() => {}} />)
    const path = document.querySelector('path[d]')
    expect(path).not.toBeNull()
    expect(path!.getAttribute('d')!.length).toBeGreaterThan(0)
  })

  it('renders a slider per param and emits onParam on change', async () => {
    const onParam = vi.fn()
    render(<Graph block={block} onParam={onParam} />)
    const slider = screen.getByRole('slider', { name: /a/i })
    await userEvent.click(slider)
    // fire a change directly (range drag is awkward in jsdom)
    slider.setAttribute('value', '1')
    slider.dispatchEvent(new Event('input', { bubbles: true }))
    expect(onParam).toHaveBeenCalled()
  })

  it('shows an inline error for a bad expression instead of crashing', () => {
    const bad = { ...block, expr: '1 +' }
    render(<Graph block={bad} onParam={() => {}} />)
    expect(screen.getByText(/error|invalid/i)).toBeInTheDocument()
  })

  it('never has NaN or Infinity in the path d attribute', () => {
    render(<Graph block={block} onParam={() => {}} />)
    const path = document.querySelector('path[d]')
    const d = path?.getAttribute('d') ?? ''
    expect(d).not.toMatch(/NaN/)
    expect(d).not.toMatch(/Infinity/)
  })
})
