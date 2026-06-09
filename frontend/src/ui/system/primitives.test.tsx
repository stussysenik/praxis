// frontend/src/ui/system/primitives.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Button, Callout } from './primitives'

describe('system primitives', () => {
  it('renders a button with its label and respects disabled', () => {
    render(<Button disabled>Run</Button>)
    const btn = screen.getByRole('button', { name: 'Run' })
    expect(btn).toBeDisabled()
  })

  it('renders a callout with a tone', () => {
    render(<Callout $tone="ok">Nice</Callout>)
    expect(screen.getByText('Nice')).toBeInTheDocument()
  })
})
