// frontend/src/domain/testkit/run.timeout.test.ts
// Verifies the timeout / infinite-loop-kill path in run.ts.
// jsdom does not ship a real Worker, so we stub globalThis.Worker with a fake
// that records terminate() calls and deliberately never posts a reply — this
// simulates a hung worker (e.g. one running an infinite loop).
import { describe, it, expect, vi, afterEach } from 'vitest'
import { runCode } from './run'
import type { TestCase } from '../lesson/types'

const tc = (over: Partial<TestCase> = {}): TestCase => ({
  id: 'x',
  name: 'hangs forever',
  call: 'hang()',
  expected: undefined,
  ...over,
})

describe('runCode timeout / infinite-loop kill', () => {
  // Keep a reference to the original Worker (undefined in jsdom, but restore
  // cleanly regardless so we don't pollute other test files).
  const originalWorker = (globalThis as { Worker?: unknown }).Worker

  afterEach(() => {
    ;(globalThis as { Worker?: unknown }).Worker = originalWorker
    vi.useRealTimers()
  })

  it('resolves (never rejects) with a timeout error and calls worker.terminate()', async () => {
    // Track whether terminate() was called on the fake worker.
    let terminateCalled = false

    // A fake Worker that silently ignores any postMessage and never fires
    // onmessage — simulating a worker stuck in an infinite loop.
    class FakeWorker {
      onmessage: ((ev: MessageEvent) => void) | null = null
      onerror: ((ev: ErrorEvent) => void) | null = null

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      postMessage(_data: unknown) {
        // Intentionally silent: no reply is ever posted.
      }

      terminate() {
        terminateCalled = true
      }
    }

    ;(globalThis as { Worker?: unknown }).Worker = FakeWorker

    const tests = [tc()]
    // Use a very short timeout so the test stays fast.
    const resultPromise = runCode('while(true){}', tests, { timeoutMs: 20 })

    const results = await resultPromise

    // The promise must resolve (not reject) — runCode guarantees this.
    expect(Array.isArray(results)).toBe(true)
    expect(results).toHaveLength(1)

    // Each result must be a failing entry with a timeout error message.
    expect(results[0].pass).toBe(false)
    expect(results[0].id).toBe(tests[0].id)
    expect(results[0].name).toBe(tests[0].name)
    expect(results[0].error).toMatch(/timeout/)

    // The fake worker must have been terminated to free resources.
    expect(terminateCalled).toBe(true)
  })
})
