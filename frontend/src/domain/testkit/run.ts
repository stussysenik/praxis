// frontend/src/domain/testkit/run.ts
import type { TestCase } from '../lesson/types'
import type { TestResult, RunResponse } from './types'

export type RunOpts = { timeoutMs?: number }

// Spawns a fresh worker per run (isolation), enforces a timeout, terminates on
// hang. Resolves with one failing result per test on timeout — never rejects.
export function runCode(src: string, tests: TestCase[], opts: RunOpts = {}): Promise<TestResult[]> {
  const timeoutMs = opts.timeoutMs ?? 2000
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./runner.worker.ts', import.meta.url), { type: 'module' })
    const timer = setTimeout(() => {
      worker.terminate()
      resolve(tests.map((t) => ({ id: t.id, name: t.name, pass: false, error: 'timeout (possible infinite loop)' })))
    }, timeoutMs)
    worker.onmessage = (ev: MessageEvent<RunResponse>) => {
      clearTimeout(timer)
      worker.terminate()
      resolve(ev.data.results)
    }
    worker.onerror = (e) => {
      clearTimeout(timer)
      worker.terminate()
      resolve(tests.map((t) => ({ id: t.id, name: t.name, pass: false, error: e.message || 'worker error' })))
    }
    worker.postMessage({ src, tests })
  })
}
