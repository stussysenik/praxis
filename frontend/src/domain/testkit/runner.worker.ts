// frontend/src/domain/testkit/runner.worker.ts
// Runs untrusted user code + test cases inside a Worker. The host terminates
// this worker on timeout, so an infinite loop cannot hang the UI.
import type { RunRequest, RunResponse } from './types'
import { execTests } from './exec'

self.onmessage = (ev: MessageEvent<RunRequest>) => {
  const { src, tests } = ev.data
  ;(self as unknown as Worker).postMessage({ results: execTests(src, tests) } satisfies RunResponse)
}
