// frontend/src/ui/primitives/Prose.test.tsx
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Prose } from './Prose'

// jsdom lacks IntersectionObserver — stub it so onView fires immediately.
beforeEach(() => {
  ;(globalThis as any).IntersectionObserver = class {
    cb: any
    constructor(cb: any) { this.cb = cb }
    observe() { this.cb([{ isIntersecting: true }]) }
    disconnect() {}
    unobserve() {}
  }
})

describe('<Prose>', () => {
  it('renders headings, paragraphs, code, and lists', () => {
    render(<Prose id="b" md={'# Hi\n\nbody text\n\n- one\n- two\n\n```\ncode\n```'} onView={() => {}} />)
    expect(screen.getByRole('heading', { name: 'Hi' })).toBeInTheDocument()
    expect(screen.getByText('body text')).toBeInTheDocument()
    expect(screen.getByText('one')).toBeInTheDocument()
    expect(screen.getByText('code')).toBeInTheDocument()
  })

  it('fires onView once when scrolled into view', () => {
    const onView = vi.fn()
    render(<Prose id="b" md={'hello'} onView={onView} />)
    expect(onView).toHaveBeenCalledTimes(1)
  })

  it('does not inject raw html', () => {
    render(<Prose id="b" md={'<b>x</b>'} onView={() => {}} />)
    // the literal text is shown, no actual <b> element created from md
    expect(screen.getByText('<b>x</b>')).toBeInTheDocument()
  })
})
