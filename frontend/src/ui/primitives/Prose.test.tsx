// frontend/src/ui/primitives/Prose.test.tsx
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Prose } from './Prose'

type IntersectionCallback = (entries: { isIntersecting: boolean }[]) => void

// jsdom lacks IntersectionObserver — stub it so onView fires immediately.
beforeEach(() => {
  ;(globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = class {
    cb: IntersectionCallback
    constructor(cb: IntersectionCallback) { this.cb = cb }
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

  it('renders a plain blockquote as an info callout', () => {
    render(<Prose id="b" md={'> This is a note'} onView={() => {}} />)
    expect(screen.getByText('This is a note')).toBeInTheDocument()
  })

  it('renders > [!OK] callout using the DS Callout component', () => {
    render(<Prose id="b" md={'> [!OK] Great job'} onView={() => {}} />)
    expect(screen.getByText('Great job')).toBeInTheDocument()
  })

  it('renders > [!BAD] callout using the DS Callout component', () => {
    render(<Prose id="b" md={'> [!BAD] Danger zone'} onView={() => {}} />)
    expect(screen.getByText('Danger zone')).toBeInTheDocument()
  })

  it('does not inject html from callout text', () => {
    render(<Prose id="b" md={'> <script>alert(1)</script>'} onView={() => {}} />)
    // literal text visible, no live script element
    expect(screen.getByText('<script>alert(1)</script>')).toBeInTheDocument()
    expect(document.querySelector('script')).toBeNull()
  })
})
