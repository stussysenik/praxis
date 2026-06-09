// frontend/src/ui/primitives/Playground.test.tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

// Mock CodeMirror wrapper → a plain textarea (jsdom has no layout for CM6).
vi.mock('./Editor', () => ({
  Editor: ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
    <textarea data-testid="editor" value={value} onChange={(e) => onChange(e.target.value)} />
  ),
}))
// Mock the worker-backed runner with a synchronous resolver.
vi.mock('../../domain/testkit/run', () => ({
  runCode: vi.fn(async () => [{ id: 't1', name: 'adds', pass: true }]),
}))

import { Playground } from './Playground'
import { runCode } from '../../domain/testkit/run'
import type { Block } from '../../domain/lesson/types'

const block = {
  kind: 'playground', id: 'pg', conceptId: 'c', lang: 'js',
  starter: 'function add(a,b){return a+b} __exports={add}',
  tests: [{ id: 't1', name: 'adds', call: 'add(1,2)', expected: 3 }],
} satisfies Extract<Block, { kind: 'playground' }>

describe('<Playground>', () => {
  it('runs code and shows pass/fail per test, emitting result', async () => {
    const onResult = vi.fn()
    render(<Playground block={block} onResult={onResult} />)
    await userEvent.click(screen.getByRole('button', { name: /run/i }))
    expect(runCode).toHaveBeenCalled()
    expect(await screen.findByText('adds')).toBeInTheDocument()
    expect(screen.getByText(/pass/i)).toBeInTheDocument()
    expect(onResult).toHaveBeenCalledWith('pg', 'c', expect.any(Array), true)
  })
})
