// frontend/src/domain/testkit/types.ts
import type { TestCase } from '../lesson/types'

export type TestResult = {
  id: string
  name: string
  pass: boolean
  actual?: unknown
  expected?: unknown
  error?: string
}

export type RunRequest = { src: string; tests: TestCase[] }
export type RunResponse = { results: TestResult[] }
