# Praxis Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a working, visually-verified essentialist learning platform ("Praxis") where a learner opens a lesson, reads prose, answers quizzes, manipulates a live graph, runs code against tests, and sees SRS/mastery progress persist — all in a clean light UI.

**Architecture:** Strict clean architecture with inward-only dependencies (`Presentation → State → Domain`). A pure framework-free domain core (lesson model, FSRS scheduler, expression parser, code test-runner) is wrapped by explicit event-driven state machines, which talk to pluggable gateways (in-memory mock now, Scala Play API later). Presentation is React 19 + styled-components + UnoCSS over a native-CSS-variable design system.

**Tech Stack:** React 19, TypeScript, Vite 8, styled-components 6, UnoCSS (preset-wind + attributify), CodeMirror 6, Vitest + Testing Library + jsdom, Playwright. Backend: Scala Play (phase 1, thin in-memory JSON API).

**Decisions locked (spec §12):** Name = Praxis · Seed course = "The Rendering Path" · UnoCSS = preset-wind + attributify generated from tokens · Editor = CodeMirror 6 · `<Scrim>` deferred to phase 2.

---

## File Structure

All frontend paths are under `frontend/src/`. Each file has one responsibility; files that change together live together (split by feature, not layer).

### Domain core (pure TS — no React, no styled-components)
- `domain/lesson/types.ts` — `Lesson`, `Block`, `Choice`, `ParamSpec`, `TestCase`, `Concept`, `Card`, `Progress` types. Single source of content/domain truth.
- `domain/srs/fsrs.ts` — pure FSRS-style scheduler: `emptyCard`, `review`, `masteryOf`.
- `domain/srs/fsrs.test.ts`
- `domain/expr/lexer.ts` — tokenizer for math expressions.
- `domain/expr/parser.ts` — Pratt parser → AST.
- `domain/expr/evaluate.ts` — AST evaluator with scope.
- `domain/expr/index.ts` — `parse`, `evaluate`, `compile` facade + error type.
- `domain/expr/expr.test.ts`
- `domain/testkit/types.ts` — `TestResult`, worker message types.
- `domain/testkit/runner.worker.ts` — Web Worker entry: runs user code + tests in isolation.
- `domain/testkit/run.ts` — main-thread API: `runCode(src, tests, opts) → Promise<TestResult[]>` (spawns worker, enforces timeout).
- `domain/testkit/run.test.ts`

### State (explicit event machines + gateways)
- `state/events.ts` — typed `Event` catalog (single source of truth).
- `state/machines/quizMachine.ts` + `.test.ts`
- `state/machines/graphMachine.ts` + `.test.ts`
- `state/machines/playgroundMachine.ts` + `.test.ts`
- `state/machines/masteryMachine.ts` + `.test.ts`
- `state/machines/lessonMachine.ts` + `.test.ts`
- `data/gateways.ts` — `ContentGateway`, `ProgressGateway` interfaces.
- `data/memoryMock.ts` — in-memory implementation of both gateways + seed content.
- `data/memoryMock.test.ts`
- `data/seed/renderingPath.ts` — the seed "Rendering Path" lesson(s) as `Lesson[]`.

### UI
- `ui/system/tokens.css` — CSS custom properties (the design-system substrate).
- `ui/system/theme.ts` — thin TS theme object mirroring the CSS vars (for styled-components).
- `ui/system/GlobalStyle.tsx` — styled-components `createGlobalStyle` (resets + imports tokens).
- `ui/system/primitives.tsx` — `Button`, `Field`, `Stack`, `Card`, `Callout` styled-components.
- `ui/primitives/Prose.tsx` + `.test.tsx`
- `ui/primitives/Quiz.tsx` + `.test.tsx`
- `ui/primitives/Graph.tsx` + `.test.tsx`
- `ui/primitives/Playground.tsx` + `.test.tsx`
- `ui/primitives/Mastery.tsx` + `.test.tsx`
- `ui/lesson/LessonRenderer.tsx` — block dispatch → primitive.
- `ui/lesson/useLessonStore.ts` — wires machines + gateway into React via `useReducer`/context.
- `ui/app/App.tsx` — shell, routes, View Transitions wiring.
- `ui/app/routes.ts` — route table.

### Config / infra
- `frontend/uno.config.ts` — UnoCSS config (preset-wind + attributify, theme from tokens).
- `frontend/vitest.config.ts` — test config (jsdom, worker support).
- `frontend/vitest.setup.ts` — Testing Library matchers.
- `frontend/vite.config.ts` — add UnoCSS + worker config (modify existing).
- `frontend/e2e/happy-path.spec.ts` — Playwright E2E.
- `frontend/playwright.config.ts`

### Backend (Scala Play)
- `backend/build.sbt`, `backend/project/*`, `backend/conf/routes`, `backend/conf/application.conf`
- `backend/app/controllers/{LessonController,ProgressController,SrsController}.scala`
- `backend/app/models/Domain.scala`, `backend/app/store/MemoryStore.scala`

---

## Conventions for the implementing engineer

- **Test runner:** `cd frontend && npm test -- <path>` runs Vitest once (non-watch). Use `npm test` (watch off via config) for the whole suite.
- **Domain purity:** nothing in `domain/` may import React, styled-components, UnoCSS, or touch `window`/`Date.now()` directly. `now` is always a parameter.
- **Commit cadence:** every task ends with a commit. Keep commits small and green.
- **Branch:** work on a feature branch (`feat/praxis-phase1`), not `main`.
- **Co-author trailer** on every commit:
  ```
  Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>
  ```

---

## Task 0: Branch + tooling install

**Files:**
- Modify: `frontend/package.json` (deps via npm)
- Create: `frontend/vitest.config.ts`, `frontend/vitest.setup.ts`
- Modify: `frontend/vite.config.ts`

- [ ] **Step 1: Create feature branch**

```bash
cd /Users/senik/Desktop/gamify-web
git checkout -b feat/praxis-phase1
```

- [ ] **Step 2: Install runtime + dev deps**

```bash
cd frontend
npm install styled-components@^6
npm install -D @types/styled-components unocss @unocss/preset-wind3 @unocss/preset-attributify \
  vitest@^3 @vitest/ui jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
npm install @codemirror/state@^6 @codemirror/view@^6 @codemirror/commands@^6 \
  @codemirror/lang-javascript@^6 @codemirror/language@^6
```
Expected: installs succeed; `package.json` lists the above.

- [ ] **Step 3: Create `frontend/vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
```

- [ ] **Step 4: Create `frontend/vitest.setup.ts`**

```ts
import '@testing-library/jest-dom/vitest'
```

- [ ] **Step 5: Add test scripts to `frontend/package.json`**

In `"scripts"`, add:
```json
"test": "vitest run",
"test:watch": "vitest",
"test:ui": "vitest --ui"
```

- [ ] **Step 6: Sanity-check the runner with a throwaway test**

Create `src/_smoke.test.ts`:
```ts
import { it, expect } from 'vitest'
it('runs', () => { expect(1 + 1).toBe(2) })
```
Run: `npm test -- src/_smoke.test.ts`
Expected: 1 passed. Then delete the file: `rm src/_smoke.test.ts`.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: add test runner and component-layer tooling

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 1: Domain types

**Files:**
- Create: `frontend/src/domain/lesson/types.ts`

- [ ] **Step 1: Write the domain type module**

```ts
// frontend/src/domain/lesson/types.ts
// The single source of truth for the content + progress model.
// Pure types — no runtime, no imports. Everything inward depends on this.

export type Choice = { id: string; label: string }
export type ParamSpec = { name: string; min: number; max: number; step: number; init: number }
export type TestCase = { id: string; name: string; call: string; expected: unknown }

export type Block =
  | { kind: 'prose'; id: string; md: string }
  | {
      kind: 'quiz'
      id: string
      conceptId: string
      prompt: string
      choices: Choice[]
      answer: string // Choice.id
      explain: string
    }
  | {
      kind: 'graph'
      id: string
      expr: string
      params: ParamSpec[]
      domain: [number, number]
    }
  | {
      kind: 'playground'
      id: string
      conceptId: string
      starter: string
      tests: TestCase[]
      lang: 'js'
    }

export type Lesson = {
  id: string
  title: string
  blocks: Block[]
  conceptIds: string[]
}

export type Concept = { id: string; title: string; prereqIds: string[] }

// FSRS card (per concept).
export type Card = {
  conceptId: string
  due: number // epoch ms
  stability: number
  difficulty: number
  reps: number
  lastReview: number // epoch ms, 0 if never
}

export type Grade = 1 | 2 | 3 | 4 // again / hard / good / easy

export type Progress = {
  lessonId: string
  completedBlockIds: string[]
  mastery: Record<string, number> // conceptId → 0..1
}
```

- [ ] **Step 2: Verify it compiles**

Run: `cd frontend && npx tsc -b`
Expected: no errors related to `types.ts` (pre-existing scaffold may have unrelated output; the file itself must type-check).

- [ ] **Step 3: Commit**

```bash
git add frontend/src/domain/lesson/types.ts
git commit -m "feat(domain): add lesson + progress type model

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 2: FSRS scheduler (TDD)

A simplified-but-faithful FSRS scheduler: stability grows with successful reviews, drops on lapse; due date = lastReview + stability days; mastery is a saturating function of stability. `now` is injected.

**Files:**
- Create: `frontend/src/domain/srs/fsrs.ts`
- Test: `frontend/src/domain/srs/fsrs.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// frontend/src/domain/srs/fsrs.ts
// FSRS-style spaced-repetition scheduler. Pure functions; `now` is injected.
//
// LEARNER NOTE: real FSRS fits 17+ weights via maximum likelihood. We use a
// faithful, legible subset: stability (days until ~90% recall) grows on success
// and collapses on lapse; difficulty drifts toward easy/hard; due = lastReview +
// stability. This keeps the scheduling intuition without the opaque weight vector.

import type { Card, Grade } from '../lesson/types'

const DAY = 86_400_000

export function emptyCard(conceptId: string): Card {
  return { conceptId, due: 0, stability: 0, difficulty: 5, reps: 0, lastReview: 0 }
}

// Mastery: saturating curve on stability. 0 days → 0, ~21 days → ~0.9.
export function masteryOf(card: Card): number {
  return 1 - Math.exp(-card.stability / 9)
}

export function review(card: Card, grade: Grade, now: number): Card {
  const first = card.reps === 0
  // difficulty drifts: again raises it, easy lowers it; clamp 1..10
  const ddelta = { 1: 1.2, 2: 0.4, 3: 0, 4: -0.6 }[grade]
  const difficulty = clamp(card.difficulty + ddelta, 1, 10)

  let stability: number
  if (grade === 1) {
    // lapse: stability collapses but never to zero
    stability = Math.max(0.5, card.stability * 0.4)
  } else if (first) {
    stability = { 2: 0.6, 3: 1.2, 4: 2.6 }[grade]
  } else {
    // success: grow inversely with difficulty, more for higher grades
    const gradeBoost = { 2: 1.1, 3: 1.5, 4: 2.1 }[grade]
    const diffFactor = 1 + (10 - difficulty) / 18
    stability = card.stability * gradeBoost * diffFactor
  }

  return {
    conceptId: card.conceptId,
    difficulty,
    stability,
    reps: card.reps + 1,
    lastReview: now,
    due: now + Math.round(stability * DAY),
  }
}

export function isDue(card: Card, now: number): boolean {
  return card.reps === 0 || card.due <= now
}

function clamp(x: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, x))
}
```

```ts
// frontend/src/domain/srs/fsrs.test.ts
import { describe, it, expect } from 'vitest'
import { emptyCard, review, masteryOf, isDue } from './fsrs'

const DAY = 86_400_000
const T0 = 1_700_000_000_000 // fixed injected "now"

describe('fsrs', () => {
  it('new card is due immediately and has zero mastery', () => {
    const c = emptyCard('rendering')
    expect(isDue(c, T0)).toBe(true)
    expect(masteryOf(c)).toBe(0)
  })

  it('a good first review schedules into the future', () => {
    const c = review(emptyCard('x'), 3, T0)
    expect(c.reps).toBe(1)
    expect(c.due).toBeGreaterThan(T0)
    expect(c.stability).toBeGreaterThan(0)
    expect(isDue(c, T0)).toBe(false)
  })

  it('repeated good reviews increase stability (and mastery) monotonically', () => {
    let c = review(emptyCard('x'), 3, T0)
    const m1 = masteryOf(c)
    c = review(c, 3, c.due)
    const m2 = masteryOf(c)
    expect(c.stability).toBeGreaterThan(0)
    expect(m2).toBeGreaterThan(m1)
  })

  it('a lapse (grade 1) collapses stability and makes the card due soon', () => {
    let c = review(emptyCard('x'), 4, T0)
    c = review(c, 4, c.due)
    const strong = c.stability
    c = review(c, 1, c.due)
    expect(c.stability).toBeLessThan(strong)
    expect(c.due - c.lastReview).toBeLessThanOrEqual(DAY)
  })

  it('easy grows faster than hard', () => {
    const easy = review(emptyCard('x'), 4, T0)
    const hard = review(emptyCard('x'), 2, T0)
    expect(easy.stability).toBeGreaterThan(hard.stability)
  })

  it('mastery saturates below 1', () => {
    let c = emptyCard('x')
    for (let i = 0; i < 12; i++) c = review(c, 4, c.due)
    const m = masteryOf(c)
    expect(m).toBeGreaterThan(0.9)
    expect(m).toBeLessThan(1)
  })
})
```

- [ ] **Step 2: Run test to verify it passes**

Run: `cd frontend && npm test -- src/domain/srs/fsrs.test.ts`
Expected: 6 passed. (Implementation is co-located in Step 1 because the math and its contract are inseparable; if any test fails, adjust constants in `fsrs.ts` until green — do not change the tests' intent.)

- [ ] **Step 3: Commit**

```bash
git add frontend/src/domain/srs
git commit -m "feat(domain): FSRS-style scheduler with mastery curve

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 3: Expression lexer (TDD)

**Files:**
- Create: `frontend/src/domain/expr/lexer.ts`
- Test: covered by `frontend/src/domain/expr/expr.test.ts` (written in Task 5)

- [ ] **Step 1: Write the lexer**

```ts
// frontend/src/domain/expr/lexer.ts
// Tokenizer for the small math language used by <Graph>.
// Supports: numbers, identifiers (x, a, pi, sin...), + - * / ^, parens, comma.

export type Token =
  | { t: 'num'; v: number }
  | { t: 'id'; v: string }
  | { t: 'op'; v: '+' | '-' | '*' | '/' | '^' }
  | { t: 'lp' }
  | { t: 'rp' }
  | { t: 'comma' }

export class ExprError extends Error {}

export function lex(src: string): Token[] {
  const out: Token[] = []
  let i = 0
  const isDigit = (c: string) => c >= '0' && c <= '9'
  const isAlpha = (c: string) => /[a-zA-Z_]/.test(c)
  while (i < src.length) {
    const c = src[i]
    if (c === ' ' || c === '\t' || c === '\n') { i++; continue }
    if (isDigit(c) || (c === '.' && isDigit(src[i + 1]))) {
      let j = i + 1
      while (j < src.length && (isDigit(src[j]) || src[j] === '.')) j++
      const num = Number(src.slice(i, j))
      if (Number.isNaN(num)) throw new ExprError(`bad number at ${i}`)
      out.push({ t: 'num', v: num })
      i = j
      continue
    }
    if (isAlpha(c)) {
      let j = i + 1
      while (j < src.length && (isAlpha(src[j]) || isDigit(src[j]))) j++
      out.push({ t: 'id', v: src.slice(i, j) })
      i = j
      continue
    }
    if (c === '+' || c === '-' || c === '*' || c === '/' || c === '^') {
      out.push({ t: 'op', v: c })
      i++
      continue
    }
    if (c === '(') { out.push({ t: 'lp' }); i++; continue }
    if (c === ')') { out.push({ t: 'rp' }); i++; continue }
    if (c === ',') { out.push({ t: 'comma' }); i++; continue }
    throw new ExprError(`unexpected character '${c}' at ${i}`)
  }
  return out
}
```

- [ ] **Step 2: Verify it compiles**

Run: `cd frontend && npx tsc -b`
Expected: no errors in `lexer.ts`.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/domain/expr/lexer.ts
git commit -m "feat(domain): expression lexer

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 4: Expression parser (Pratt) + evaluator

**Files:**
- Create: `frontend/src/domain/expr/parser.ts`
- Create: `frontend/src/domain/expr/evaluate.ts`
- Create: `frontend/src/domain/expr/index.ts`

- [ ] **Step 1: Write the parser**

```ts
// frontend/src/domain/expr/parser.ts
// Pratt parser: tokens → AST. Handles precedence (^ > unary - > * / > + -),
// right-assoc ^, function calls f(x), grouping.
import { type Token, ExprError } from './lexer'

export type Ast =
  | { k: 'num'; v: number }
  | { k: 'var'; name: string }
  | { k: 'unary'; op: '-'; arg: Ast }
  | { k: 'bin'; op: '+' | '-' | '*' | '/' | '^'; l: Ast; r: Ast }
  | { k: 'call'; name: string; args: Ast[] }

const PREC: Record<string, number> = { '+': 10, '-': 10, '*': 20, '/': 20, '^': 30 }

export function parse(tokens: Token[]): Ast {
  let pos = 0
  const peek = () => tokens[pos]
  const next = () => tokens[pos++]

  function parseExpr(minPrec: number): Ast {
    let left = parsePrefix()
    while (pos < tokens.length) {
      const tk = peek()
      if (tk.t !== 'op') break
      const prec = PREC[tk.v]
      if (prec < minPrec) break
      next()
      const rightAssoc = tk.v === '^'
      const right = parseExpr(rightAssoc ? prec : prec + 1)
      left = { k: 'bin', op: tk.v, l: left, r: right }
    }
    return left
  }

  function parsePrefix(): Ast {
    const tk = next()
    if (!tk) throw new ExprError('unexpected end of input')
    if (tk.t === 'num') return { k: 'num', v: tk.v }
    if (tk.t === 'op' && tk.v === '-') return { k: 'unary', op: '-', arg: parseExpr(25) }
    if (tk.t === 'lp') {
      const inner = parseExpr(0)
      expect('rp')
      return inner
    }
    if (tk.t === 'id') {
      if (peek()?.t === 'lp') {
        next() // consume '('
        const args: Ast[] = []
        if (peek()?.t !== 'rp') {
          args.push(parseExpr(0))
          while (peek()?.t === 'comma') { next(); args.push(parseExpr(0)) }
        }
        expect('rp')
        return { k: 'call', name: tk.v, args }
      }
      return { k: 'var', name: tk.v }
    }
    throw new ExprError(`unexpected token ${JSON.stringify(tk)}`)
  }

  function expect(t: Token['t']) {
    const tk = next()
    if (!tk || tk.t !== t) throw new ExprError(`expected ${t}`)
  }

  const ast = parseExpr(0)
  if (pos !== tokens.length) throw new ExprError('trailing tokens')
  return ast
}
```

- [ ] **Step 2: Write the evaluator**

```ts
// frontend/src/domain/expr/evaluate.ts
import type { Ast } from './parser'
import { ExprError } from './lexer'

const CONSTS: Record<string, number> = { pi: Math.PI, e: Math.E }
const FNS: Record<string, (...a: number[]) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan,
  abs: Math.abs, sqrt: Math.sqrt, exp: Math.exp, log: Math.log,
  floor: Math.floor, ceil: Math.ceil, min: Math.min, max: Math.max,
  pow: Math.pow,
}

export function evaluate(ast: Ast, scope: Record<string, number>): number {
  switch (ast.k) {
    case 'num': return ast.v
    case 'var': {
      if (ast.name in scope) return scope[ast.name]
      if (ast.name in CONSTS) return CONSTS[ast.name]
      throw new ExprError(`unknown variable '${ast.name}'`)
    }
    case 'unary': return -evaluate(ast.arg, scope)
    case 'bin': {
      const l = evaluate(ast.l, scope)
      const r = evaluate(ast.r, scope)
      switch (ast.op) {
        case '+': return l + r
        case '-': return l - r
        case '*': return l * r
        case '/': return l / r
        case '^': return Math.pow(l, r)
      }
    }
    // eslint-disable-next-line no-fallthrough
    case 'call': {
      const fn = FNS[ast.name]
      if (!fn) throw new ExprError(`unknown function '${ast.name}'`)
      return fn(...ast.args.map((a) => evaluate(a, scope)))
    }
  }
}
```

- [ ] **Step 3: Write the facade**

```ts
// frontend/src/domain/expr/index.ts
import { lex, ExprError } from './lexer'
import { parse, type Ast } from './parser'
import { evaluate } from './evaluate'

export { ExprError }
export type { Ast }

export function compile(src: string): Ast {
  return parse(lex(src))
}

// Convenience: compile once, return a sampler. Throws ExprError on bad source.
export function compileFn(src: string, varName = 'x') {
  const ast = compile(src)
  return (x: number, params: Record<string, number> = {}) =>
    evaluate(ast, { [varName]: x, ...params })
}

export { parse, evaluate, lex }
```

- [ ] **Step 4: Verify it compiles**

Run: `cd frontend && npx tsc -b`
Expected: no errors in `expr/`.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/domain/expr/parser.ts frontend/src/domain/expr/evaluate.ts frontend/src/domain/expr/index.ts
git commit -m "feat(domain): Pratt expression parser + evaluator

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 5: Expression tests (TDD lock-in)

**Files:**
- Test: `frontend/src/domain/expr/expr.test.ts`

- [ ] **Step 1: Write the tests**

```ts
// frontend/src/domain/expr/expr.test.ts
import { describe, it, expect } from 'vitest'
import { compileFn, compile, evaluate, ExprError } from './index'

describe('expr', () => {
  it('evaluates arithmetic with precedence', () => {
    expect(evaluate(compile('1 + 2 * 3'), {})).toBe(7)
    expect(evaluate(compile('(1 + 2) * 3'), {})).toBe(9)
  })

  it('handles unary minus and exponent right-assoc', () => {
    expect(evaluate(compile('-2^2'), {})).toBe(-4) // -(2^2)
    expect(evaluate(compile('2^3^2'), {})).toBe(512) // 2^(3^2)
  })

  it('binds the plot variable and params via scope', () => {
    const f = compileFn('sin(x) + a')
    expect(f(0, { a: 1 })).toBeCloseTo(1)
    expect(f(Math.PI / 2, { a: 0 })).toBeCloseTo(1)
  })

  it('knows pi and e constants', () => {
    expect(evaluate(compile('pi'), {})).toBeCloseTo(Math.PI)
  })

  it('supports multi-arg functions', () => {
    expect(evaluate(compile('max(1, 5, 3)'), {})).toBe(5)
  })

  it('throws ExprError on unknown variable', () => {
    expect(() => evaluate(compile('q'), {})).toThrow(ExprError)
  })

  it('throws ExprError on malformed input, not a generic crash', () => {
    expect(() => compile('1 +')).toThrow(ExprError)
    expect(() => compile('sin(')).toThrow(ExprError)
    expect(() => compile('1 2')).toThrow(ExprError)
    expect(() => compile('@')).toThrow(ExprError)
  })

  it('division by zero yields Infinity, not a throw (caller skips NaN/Inf samples)', () => {
    expect(evaluate(compile('1/0'), {})).toBe(Infinity)
  })
})
```

- [ ] **Step 2: Run the tests**

Run: `cd frontend && npm test -- src/domain/expr/expr.test.ts`
Expected: 8 passed.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/domain/expr/expr.test.ts
git commit -m "test(domain): lock expression parser/evaluator contract

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 6: Testkit — code runner in a Web Worker (TDD)

The runner executes user JS + declarative test cases off the main thread, with a hard timeout (infinite loops killed). Tests describe a call expression and an expected value.

**Files:**
- Create: `frontend/src/domain/testkit/types.ts`
- Create: `frontend/src/domain/testkit/runner.worker.ts`
- Create: `frontend/src/domain/testkit/run.ts`
- Test: `frontend/src/domain/testkit/run.test.ts`

- [ ] **Step 1: Write the types**

```ts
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
```

- [ ] **Step 2: Write the worker**

```ts
// frontend/src/domain/testkit/runner.worker.ts
// Runs untrusted user code + test cases inside a Worker. The host terminates
// this worker on timeout, so an infinite loop cannot hang the UI.
import type { RunRequest, RunResponse } from './types'
import type { TestResult } from './types'

function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (typeof a !== typeof b) return false
  if (a && b && typeof a === 'object') {
    const ka = Object.keys(a as object)
    const kb = Object.keys(b as object)
    if (ka.length !== kb.length) return false
    return ka.every((k) => deepEqual((a as any)[k], (b as any)[k]))
  }
  return false
}

self.onmessage = (ev: MessageEvent<RunRequest>) => {
  const { src, tests } = ev.data
  const results: TestResult[] = []
  let sandbox: Record<string, unknown> = {}
  try {
    // Evaluate user code once; expose its declarations via a return object.
    // User code may `return { add, fib }` to publish functions under test.
    const factory = new Function(`"use strict";\n${src}\n;return (typeof __exports !== "undefined") ? __exports : this;`)
    const ctx: Record<string, unknown> = {}
    sandbox = (factory.call(ctx) as Record<string, unknown>) ?? ctx
  } catch (e) {
    for (const t of tests) {
      results.push({ id: t.id, name: t.name, pass: false, error: `compile error: ${(e as Error).message}` })
    }
    ;(self as unknown as Worker).postMessage({ results } satisfies RunResponse)
    return
  }

  for (const t of tests) {
    try {
      const call = new Function('S', `"use strict"; with (S) { return (${t.call}); }`)
      const actual = call(sandbox)
      const pass = deepEqual(actual, t.expected)
      results.push({ id: t.id, name: t.name, pass, actual, expected: t.expected })
    } catch (e) {
      results.push({ id: t.id, name: t.name, pass: false, error: (e as Error).message, expected: t.expected })
    }
  }
  ;(self as unknown as Worker).postMessage({ results } satisfies RunResponse)
}
```

- [ ] **Step 3: Write the main-thread API**

```ts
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
```

- [ ] **Step 4: Write the test**

> Note: jsdom has no real `Worker`. The test imports the worker's pure logic by testing `runCode` against a mocked Worker, OR tests the deep-equal + execution logic directly. We extract the executable core so it is testable without a worker.

First, refactor the worker core into a pure function `frontend/src/domain/testkit/exec.ts`:
```ts
// frontend/src/domain/testkit/exec.ts
import type { TestCase } from '../lesson/types'
import type { TestResult } from './types'

export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (typeof a !== typeof b) return false
  if (a && b && typeof a === 'object') {
    const ka = Object.keys(a as object), kb = Object.keys(b as object)
    if (ka.length !== kb.length) return false
    return ka.every((k) => deepEqual((a as any)[k], (b as any)[k]))
  }
  return false
}

export function execTests(src: string, tests: TestCase[]): TestResult[] {
  let sandbox: Record<string, unknown>
  try {
    const factory = new Function(`"use strict";\n${src}\n;return (typeof __exports !== "undefined") ? __exports : this;`)
    const ctx: Record<string, unknown> = {}
    sandbox = (factory.call(ctx) as Record<string, unknown>) ?? ctx
  } catch (e) {
    return tests.map((t) => ({ id: t.id, name: t.name, pass: false, error: `compile error: ${(e as Error).message}` }))
  }
  return tests.map((t) => {
    try {
      const call = new Function('S', `"use strict"; with (S) { return (${t.call}); }`)
      const actual = call(sandbox)
      return { id: t.id, name: t.name, pass: deepEqual(actual, t.expected), actual, expected: t.expected }
    } catch (e) {
      return { id: t.id, name: t.name, pass: false, error: (e as Error).message, expected: t.expected }
    }
  })
}
```
Then make `runner.worker.ts` import `execTests` instead of inlining it:
```ts
// frontend/src/domain/testkit/runner.worker.ts (replace body)
import type { RunRequest, RunResponse } from './types'
import { execTests } from './exec'

self.onmessage = (ev: MessageEvent<RunRequest>) => {
  const { src, tests } = ev.data
  ;(self as unknown as Worker).postMessage({ results: execTests(src, tests) } satisfies RunResponse)
}
```
Now the test targets `exec.ts`:
```ts
// frontend/src/domain/testkit/run.test.ts
import { describe, it, expect } from 'vitest'
import { execTests } from './exec'
import type { TestCase } from '../lesson/types'

const tc = (over: Partial<TestCase>): TestCase => ({ id: 't', name: 'n', call: 'add(1,2)', expected: 3, ...over })

describe('testkit exec', () => {
  it('passes when user code satisfies the test', () => {
    const src = 'function add(a,b){ return a+b } __exports = { add }'
    const r = execTests(src, [tc({ id: 'a', name: 'adds', call: 'add(1,2)', expected: 3 })])
    expect(r[0].pass).toBe(true)
  })

  it('fails with actual vs expected when wrong', () => {
    const src = 'function add(a,b){ return a-b } __exports = { add }'
    const r = execTests(src, [tc({ call: 'add(2,1)', expected: 3 })])
    expect(r[0].pass).toBe(false)
    expect(r[0].actual).toBe(1)
    expect(r[0].expected).toBe(3)
  })

  it('reports a compile error as failing tests, not a crash', () => {
    const r = execTests('function add(a,b){ return a+ }', [tc({})])
    expect(r[0].pass).toBe(false)
    expect(r[0].error).toMatch(/compile error/)
  })

  it('reports a runtime error in the call as a failing test', () => {
    const src = 'function boom(){ throw new Error("x") } __exports = { boom }'
    const r = execTests(src, [tc({ call: 'boom()', expected: 1 })])
    expect(r[0].pass).toBe(false)
    expect(r[0].error).toMatch(/x/)
  })

  it('deep-equals objects and arrays', () => {
    const src = '__exports = { pair: (a,b) => [a,b] }'
    const r = execTests(src, [tc({ call: 'pair(1,2)', expected: [1, 2] })])
    expect(r[0].pass).toBe(true)
  })
})
```

- [ ] **Step 5: Run the test**

Run: `cd frontend && npm test -- src/domain/testkit/run.test.ts`
Expected: 5 passed.

- [ ] **Step 6: Configure Vitest to resolve the `?worker` / `import.meta.url` worker URL**

Worker construction is only exercised in the browser, not in the unit test (which targets `exec.ts`). No Vitest change needed. Confirm `runCode` type-checks: `cd frontend && npx tsc -b` → no errors.

- [ ] **Step 7: Commit**

```bash
git add frontend/src/domain/testkit
git commit -m "feat(domain): worker-isolated code test runner with timeout

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 7: Event catalog + gateways

**Files:**
- Create: `frontend/src/state/events.ts`
- Create: `frontend/src/data/gateways.ts`

- [ ] **Step 1: Write the event catalog**

```ts
// frontend/src/state/events.ts
// The typed event vocabulary of the app. Presentation dispatches these;
// machines reduce them. Single source of truth for "what can happen."
import type { Grade } from '../domain/lesson/types'
import type { TestResult } from '../domain/testkit/types'

export type Event =
  | { t: 'LESSON_OPENED'; lessonId: string }
  | { t: 'BLOCK_VIEWED'; blockId: string }
  | { t: 'QUIZ_ANSWERED'; blockId: string; conceptId: string; choice: string; correct: boolean }
  | { t: 'GRAPH_PARAM_SET'; blockId: string; name: string; value: number }
  | { t: 'CODE_EDITED'; blockId: string; src: string }
  | { t: 'CODE_RAN'; blockId: string }
  | { t: 'CODE_RESULT'; blockId: string; conceptId: string; results: TestResult[]; passedAll: boolean }
  | { t: 'CARD_REVIEWED'; conceptId: string; grade: Grade }
```

- [ ] **Step 2: Write the gateway interfaces**

```ts
// frontend/src/data/gateways.ts
import type { Lesson, Progress, Card, Grade } from '../domain/lesson/types'

// Pluggable boundaries. The app runs against memoryMock; Play is a drop-in later.
export interface ContentGateway {
  listLessons(): Promise<Lesson[]>
  getLesson(id: string): Promise<Lesson | null>
}

export interface ProgressGateway {
  loadProgress(): Promise<Progress[]>
  saveProgress(p: Progress): Promise<void>
  loadCards(): Promise<Card[]>
  reviewCard(conceptId: string, grade: Grade, now: number): Promise<Card>
}
```

- [ ] **Step 3: Verify compile**

Run: `cd frontend && npx tsc -b`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add frontend/src/state/events.ts frontend/src/data/gateways.ts
git commit -m "feat(state): event catalog + gateway interfaces

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 8: Quiz machine (TDD)

**Files:**
- Create: `frontend/src/state/machines/quizMachine.ts`
- Test: `frontend/src/state/machines/quizMachine.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// frontend/src/state/machines/quizMachine.test.ts
import { describe, it, expect } from 'vitest'
import { quizInit, quizReducer } from './quizMachine'

describe('quizMachine', () => {
  it('starts unanswered', () => {
    const s = quizInit()
    expect(s.status).toBe('idle')
    expect(s.chosen).toBeNull()
  })

  it('records a correct answer and locks further input', () => {
    let s = quizInit()
    s = quizReducer(s, { t: 'QUIZ_ANSWERED', blockId: 'q1', conceptId: 'c', choice: 'a', correct: true })
    expect(s.status).toBe('correct')
    expect(s.chosen).toBe('a')
    // second answer is ignored (no double-submit)
    const s2 = quizReducer(s, { t: 'QUIZ_ANSWERED', blockId: 'q1', conceptId: 'c', choice: 'b', correct: false })
    expect(s2).toEqual(s)
  })

  it('records an incorrect answer', () => {
    let s = quizInit()
    s = quizReducer(s, { t: 'QUIZ_ANSWERED', blockId: 'q1', conceptId: 'c', choice: 'b', correct: false })
    expect(s.status).toBe('incorrect')
    expect(s.chosen).toBe('b')
  })
})
```

- [ ] **Step 2: Run to verify it fails**

Run: `cd frontend && npm test -- src/state/machines/quizMachine.test.ts`
Expected: FAIL — `quizInit`/`quizReducer` not defined.

- [ ] **Step 3: Implement**

```ts
// frontend/src/state/machines/quizMachine.ts
import type { Event } from '../events'

export type QuizState = { status: 'idle' | 'correct' | 'incorrect'; chosen: string | null }

export function quizInit(): QuizState {
  return { status: 'idle', chosen: null }
}

export function quizReducer(state: QuizState, e: Event): QuizState {
  if (e.t !== 'QUIZ_ANSWERED') return state
  if (state.status !== 'idle') return state // no double-submit
  return { status: e.correct ? 'correct' : 'incorrect', chosen: e.choice }
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `cd frontend && npm test -- src/state/machines/quizMachine.test.ts`
Expected: 3 passed.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/state/machines/quizMachine.ts frontend/src/state/machines/quizMachine.test.ts
git commit -m "feat(state): quiz machine

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 9: Graph machine (TDD)

**Files:**
- Create: `frontend/src/state/machines/graphMachine.ts`
- Test: `frontend/src/state/machines/graphMachine.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// frontend/src/state/machines/graphMachine.test.ts
import { describe, it, expect } from 'vitest'
import { graphInit, graphReducer } from './graphMachine'
import type { ParamSpec } from '../../domain/lesson/types'

const params: ParamSpec[] = [{ name: 'a', min: -2, max: 2, step: 0.1, init: 1 }]

describe('graphMachine', () => {
  it('initializes param values from spec init', () => {
    const s = graphInit(params)
    expect(s.values).toEqual({ a: 1 })
  })

  it('updates a param and clamps to range', () => {
    let s = graphInit(params)
    s = graphReducer(s, { t: 'GRAPH_PARAM_SET', blockId: 'g', name: 'a', value: 5 })
    expect(s.values.a).toBe(2) // clamped to max
    s = graphReducer(s, { t: 'GRAPH_PARAM_SET', blockId: 'g', name: 'a', value: -9 })
    expect(s.values.a).toBe(-2) // clamped to min
  })

  it('ignores params it does not know about', () => {
    const s0 = graphInit(params)
    const s1 = graphReducer(s0, { t: 'GRAPH_PARAM_SET', blockId: 'g', name: 'zzz', value: 1 })
    expect(s1).toEqual(s0)
  })
})
```

- [ ] **Step 2: Run to verify it fails**

Run: `cd frontend && npm test -- src/state/machines/graphMachine.test.ts`
Expected: FAIL — not defined.

- [ ] **Step 3: Implement**

```ts
// frontend/src/state/machines/graphMachine.ts
import type { Event } from '../events'
import type { ParamSpec } from '../../domain/lesson/types'

export type GraphState = { specs: ParamSpec[]; values: Record<string, number> }

export function graphInit(specs: ParamSpec[]): GraphState {
  const values: Record<string, number> = {}
  for (const p of specs) values[p.name] = p.init
  return { specs, values }
}

export function graphReducer(state: GraphState, e: Event): GraphState {
  if (e.t !== 'GRAPH_PARAM_SET') return state
  const spec = state.specs.find((p) => p.name === e.name)
  if (!spec) return state
  const v = Math.min(spec.max, Math.max(spec.min, e.value))
  return { ...state, values: { ...state.values, [e.name]: v } }
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `cd frontend && npm test -- src/state/machines/graphMachine.test.ts`
Expected: 3 passed.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/state/machines/graphMachine.ts frontend/src/state/machines/graphMachine.test.ts
git commit -m "feat(state): graph param machine with clamping

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 10: Playground machine (TDD)

**Files:**
- Create: `frontend/src/state/machines/playgroundMachine.ts`
- Test: `frontend/src/state/machines/playgroundMachine.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// frontend/src/state/machines/playgroundMachine.test.ts
import { describe, it, expect } from 'vitest'
import { playgroundInit, playgroundReducer } from './playgroundMachine'

describe('playgroundMachine', () => {
  it('starts with the starter source and idle', () => {
    const s = playgroundInit('const x = 1')
    expect(s.src).toBe('const x = 1')
    expect(s.status).toBe('idle')
    expect(s.results).toEqual([])
  })

  it('edits update source and reset stale results', () => {
    let s = playgroundInit('a')
    s = playgroundReducer(s, { t: 'CODE_EDITED', blockId: 'p', src: 'b' })
    expect(s.src).toBe('b')
    expect(s.status).toBe('idle')
  })

  it('running sets status to running, result fills in', () => {
    let s = playgroundInit('a')
    s = playgroundReducer(s, { t: 'CODE_RAN', blockId: 'p' })
    expect(s.status).toBe('running')
    s = playgroundReducer(s, {
      t: 'CODE_RESULT', blockId: 'p', conceptId: 'c',
      results: [{ id: 't', name: 'n', pass: true }], passedAll: true,
    })
    expect(s.status).toBe('done')
    expect(s.results).toHaveLength(1)
    expect(s.passedAll).toBe(true)
  })
})
```

- [ ] **Step 2: Run to verify it fails**

Run: `cd frontend && npm test -- src/state/machines/playgroundMachine.test.ts`
Expected: FAIL — not defined.

- [ ] **Step 3: Implement**

```ts
// frontend/src/state/machines/playgroundMachine.ts
import type { Event } from '../events'
import type { TestResult } from '../../domain/testkit/types'

export type PlaygroundState = {
  src: string
  status: 'idle' | 'running' | 'done'
  results: TestResult[]
  passedAll: boolean
}

export function playgroundInit(starter: string): PlaygroundState {
  return { src: starter, status: 'idle', results: [], passedAll: false }
}

export function playgroundReducer(state: PlaygroundState, e: Event): PlaygroundState {
  switch (e.t) {
    case 'CODE_EDITED':
      return { ...state, src: e.src, status: 'idle' }
    case 'CODE_RAN':
      return { ...state, status: 'running' }
    case 'CODE_RESULT':
      return { ...state, status: 'done', results: e.results, passedAll: e.passedAll }
    default:
      return state
  }
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `cd frontend && npm test -- src/state/machines/playgroundMachine.test.ts`
Expected: 3 passed.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/state/machines/playgroundMachine.ts frontend/src/state/machines/playgroundMachine.test.ts
git commit -m "feat(state): playground machine

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 11: Mastery + lesson machines (TDD)

The mastery machine owns the `Card[]` map and per-concept mastery, advancing on `CARD_REVIEWED`, `QUIZ_ANSWERED`, and `CODE_RESULT`. The lesson machine owns `completedBlockIds`.

**Files:**
- Create: `frontend/src/state/machines/masteryMachine.ts`
- Create: `frontend/src/state/machines/lessonMachine.ts`
- Test: `frontend/src/state/machines/masteryMachine.test.ts`
- Test: `frontend/src/state/machines/lessonMachine.test.ts`

- [ ] **Step 1: Write the mastery test**

```ts
// frontend/src/state/machines/masteryMachine.test.ts
import { describe, it, expect } from 'vitest'
import { masteryInit, masteryReducer, dueCards } from './masteryMachine'

const T0 = 1_700_000_000_000

describe('masteryMachine', () => {
  it('a correct quiz creates/advances a card and raises mastery', () => {
    let s = masteryInit()
    s = masteryReducer(s, { t: 'QUIZ_ANSWERED', blockId: 'q', conceptId: 'c', choice: 'a', correct: true }, T0)
    expect(s.cards.c.reps).toBe(1)
    expect(s.mastery.c).toBeGreaterThan(0)
  })

  it('a wrong quiz lapses the concept (grade again)', () => {
    let s = masteryInit()
    s = masteryReducer(s, { t: 'QUIZ_ANSWERED', blockId: 'q', conceptId: 'c', choice: 'a', correct: true }, T0)
    s = masteryReducer(s, { t: 'QUIZ_ANSWERED', blockId: 'q', conceptId: 'c', choice: 'b', correct: false }, T0 + 1000)
    expect(s.cards.c.reps).toBe(2)
  })

  it('explicit CARD_REVIEWED advances the schedule', () => {
    let s = masteryInit()
    s = masteryReducer(s, { t: 'CARD_REVIEWED', conceptId: 'c', grade: 3 }, T0)
    expect(s.cards.c.due).toBeGreaterThan(T0)
  })

  it('dueCards returns only cards due at now', () => {
    let s = masteryInit()
    s = masteryReducer(s, { t: 'CARD_REVIEWED', conceptId: 'c', grade: 3 }, T0)
    expect(dueCards(s, T0).length).toBe(0) // scheduled into future
    expect(dueCards(s, s.cards.c.due).length).toBe(1)
  })
})
```

- [ ] **Step 2: Run to verify it fails**

Run: `cd frontend && npm test -- src/state/machines/masteryMachine.test.ts`
Expected: FAIL — not defined.

- [ ] **Step 3: Implement mastery machine**

```ts
// frontend/src/state/machines/masteryMachine.ts
import type { Event } from '../events'
import type { Card } from '../../domain/lesson/types'
import { emptyCard, review, masteryOf, isDue } from '../../domain/srs/fsrs'

export type MasteryState = {
  cards: Record<string, Card>
  mastery: Record<string, number>
}

export function masteryInit(cards: Card[] = []): MasteryState {
  const map: Record<string, Card> = {}
  const mastery: Record<string, number> = {}
  for (const c of cards) { map[c.conceptId] = c; mastery[c.conceptId] = masteryOf(c) }
  return { cards: map, mastery }
}

function advance(state: MasteryState, conceptId: string, grade: 1 | 2 | 3 | 4, now: number): MasteryState {
  const prev = state.cards[conceptId] ?? emptyCard(conceptId)
  const card = review(prev, grade, now)
  return {
    cards: { ...state.cards, [conceptId]: card },
    mastery: { ...state.mastery, [conceptId]: masteryOf(card) },
  }
}

export function masteryReducer(state: MasteryState, e: Event, now: number): MasteryState {
  switch (e.t) {
    case 'QUIZ_ANSWERED':
      return advance(state, e.conceptId, e.correct ? 3 : 1, now)
    case 'CODE_RESULT':
      return advance(state, e.conceptId, e.passedAll ? 3 : 1, now)
    case 'CARD_REVIEWED':
      return advance(state, e.conceptId, e.grade, now)
    default:
      return state
  }
}

export function dueCards(state: MasteryState, now: number): Card[] {
  return Object.values(state.cards).filter((c) => isDue(c, now))
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `cd frontend && npm test -- src/state/machines/masteryMachine.test.ts`
Expected: 4 passed.

- [ ] **Step 5: Write the lesson machine test**

```ts
// frontend/src/state/machines/lessonMachine.test.ts
import { describe, it, expect } from 'vitest'
import { lessonInit, lessonReducer } from './lessonMachine'

describe('lessonMachine', () => {
  it('marks blocks viewed once (no dupes)', () => {
    let s = lessonInit('L1')
    s = lessonReducer(s, { t: 'BLOCK_VIEWED', blockId: 'b1' })
    s = lessonReducer(s, { t: 'BLOCK_VIEWED', blockId: 'b1' })
    expect(s.completedBlockIds).toEqual(['b1'])
  })

  it('a correct quiz marks the block complete', () => {
    let s = lessonInit('L1')
    s = lessonReducer(s, { t: 'QUIZ_ANSWERED', blockId: 'q1', conceptId: 'c', choice: 'a', correct: true })
    expect(s.completedBlockIds).toContain('q1')
  })

  it('passing all tests marks the playground block complete', () => {
    let s = lessonInit('L1')
    s = lessonReducer(s, { t: 'CODE_RESULT', blockId: 'p1', conceptId: 'c', results: [], passedAll: true })
    expect(s.completedBlockIds).toContain('p1')
  })

  it('exposes a Progress snapshot', () => {
    let s = lessonInit('L1')
    s = lessonReducer(s, { t: 'BLOCK_VIEWED', blockId: 'b1' })
    expect(s.lessonId).toBe('L1')
    expect(s.completedBlockIds).toEqual(['b1'])
  })
})
```

- [ ] **Step 6: Run to verify it fails**

Run: `cd frontend && npm test -- src/state/machines/lessonMachine.test.ts`
Expected: FAIL — not defined.

- [ ] **Step 7: Implement lesson machine**

```ts
// frontend/src/state/machines/lessonMachine.ts
import type { Event } from '../events'

export type LessonState = { lessonId: string; completedBlockIds: string[] }

export function lessonInit(lessonId: string, completed: string[] = []): LessonState {
  return { lessonId, completedBlockIds: completed }
}

function complete(state: LessonState, blockId: string): LessonState {
  if (state.completedBlockIds.includes(blockId)) return state
  return { ...state, completedBlockIds: [...state.completedBlockIds, blockId] }
}

export function lessonReducer(state: LessonState, e: Event): LessonState {
  switch (e.t) {
    case 'BLOCK_VIEWED':
      return complete(state, e.blockId)
    case 'QUIZ_ANSWERED':
      return e.correct ? complete(state, e.blockId) : state
    case 'CODE_RESULT':
      return e.passedAll ? complete(state, e.blockId) : state
    default:
      return state
  }
}
```

- [ ] **Step 8: Run to verify it passes**

Run: `cd frontend && npm test -- src/state/machines/lessonMachine.test.ts`
Expected: 4 passed.

- [ ] **Step 9: Commit**

```bash
git add frontend/src/state/machines/masteryMachine.ts frontend/src/state/machines/masteryMachine.test.ts \
  frontend/src/state/machines/lessonMachine.ts frontend/src/state/machines/lessonMachine.test.ts
git commit -m "feat(state): mastery + lesson machines

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 12: Seed content + in-memory gateway (TDD)

**Files:**
- Create: `frontend/src/data/seed/renderingPath.ts`
- Create: `frontend/src/data/memoryMock.ts`
- Test: `frontend/src/data/memoryMock.test.ts`

- [ ] **Step 1: Write the seed lesson**

```ts
// frontend/src/data/seed/renderingPath.ts
// "The Rendering Path" — the dogfooded seed course: it teaches the rendering
// concepts the app itself is built from. One lesson exercising all 5 primitives.
import type { Lesson, Concept } from '../../domain/lesson/types'

export const concepts: Concept[] = [
  { id: 'frame-budget', title: 'The 16ms frame budget', prereqIds: [] },
  { id: 'sampling', title: 'Sampling a function to a path', prereqIds: [] },
  { id: 'pure-render', title: 'Pure render functions', prereqIds: [] },
]

export const lessons: Lesson[] = [
  {
    id: 'rendering-path-1',
    title: 'The Rendering Path — Frames, Functions, Paths',
    conceptIds: ['frame-budget', 'sampling', 'pure-render'],
    blocks: [
      {
        kind: 'prose',
        id: 'p-intro',
        md: [
          '# The Rendering Path',
          '',
          'A screen at 60fps gives you a **16.7ms** budget per frame. Miss it and the UI janks.',
          'Everything in Praxis — graphs, code runs, transitions — respects that budget.',
          '',
          '- Heavy work goes **off the main thread** or into a **transition**.',
          '- Render functions stay **pure**: same inputs → same output.',
        ].join('\n'),
      },
      {
        kind: 'quiz',
        id: 'q-budget',
        conceptId: 'frame-budget',
        prompt: 'At 60fps, roughly how long is one frame?',
        choices: [
          { id: 'a', label: '1 ms' },
          { id: 'b', label: '16 ms' },
          { id: 'c', label: '100 ms' },
          { id: 'd', label: '1 s' },
        ],
        answer: 'b',
        explain: '1000ms / 60 ≈ 16.7ms. That is your whole budget to produce a frame.',
      },
      {
        kind: 'graph',
        id: 'g-sine',
        expr: 'sin(x) + a',
        params: [{ name: 'a', min: -2, max: 2, step: 0.1, init: 0 }],
        domain: [-6.283, 6.283],
      },
      {
        kind: 'playground',
        id: 'pg-sample',
        conceptId: 'sampling',
        lang: 'js',
        starter: [
          '// Return n evenly spaced x-values from lo to hi (inclusive).',
          'function sample(lo, hi, n) {',
          '  // your code here',
          '}',
          '__exports = { sample }',
        ].join('\n'),
        tests: [
          { id: 't1', name: 'endpoints', call: 'sample(0, 10, 2)', expected: [0, 10] },
          { id: 't2', name: 'midpoint', call: 'sample(0, 10, 3)', expected: [0, 5, 10] },
          { id: 't3', name: 'count', call: 'sample(0, 1, 5).length', expected: 5 },
        ],
      },
    ],
  },
]
```

- [ ] **Step 2: Write the memory gateway**

```ts
// frontend/src/data/memoryMock.ts
// In-memory implementation of both gateways. Lets the whole app run with no
// backend. Play API will implement the same interfaces later.
import type { ContentGateway, ProgressGateway } from './gateways'
import type { Lesson, Progress, Card, Grade } from '../domain/lesson/types'
import { emptyCard, review } from '../domain/srs/fsrs'
import { lessons as seedLessons } from './seed/renderingPath'

export function createMemoryContentGateway(lessons: Lesson[] = seedLessons): ContentGateway {
  return {
    async listLessons() { return lessons },
    async getLesson(id) { return lessons.find((l) => l.id === id) ?? null },
  }
}

export function createMemoryProgressGateway(): ProgressGateway {
  const progress = new Map<string, Progress>()
  const cards = new Map<string, Card>()
  return {
    async loadProgress() { return [...progress.values()] },
    async saveProgress(p) { progress.set(p.lessonId, p) },
    async loadCards() { return [...cards.values()] },
    async reviewCard(conceptId: string, grade: Grade, now: number) {
      const prev = cards.get(conceptId) ?? emptyCard(conceptId)
      const next = review(prev, grade, now)
      cards.set(conceptId, next)
      return next
    },
  }
}
```

- [ ] **Step 3: Write the test**

```ts
// frontend/src/data/memoryMock.test.ts
import { describe, it, expect } from 'vitest'
import { createMemoryContentGateway, createMemoryProgressGateway } from './memoryMock'

const T0 = 1_700_000_000_000

describe('memoryMock', () => {
  it('lists and gets the seed lessons', async () => {
    const c = createMemoryContentGateway()
    const all = await c.listLessons()
    expect(all.length).toBeGreaterThan(0)
    const one = await c.getLesson(all[0].id)
    expect(one?.id).toBe(all[0].id)
    expect(await c.getLesson('nope')).toBeNull()
  })

  it('round-trips progress', async () => {
    const p = createMemoryProgressGateway()
    await p.saveProgress({ lessonId: 'L1', completedBlockIds: ['b1'], mastery: {} })
    const loaded = await p.loadProgress()
    expect(loaded).toHaveLength(1)
    expect(loaded[0].completedBlockIds).toEqual(['b1'])
  })

  it('reviews a card and persists it', async () => {
    const p = createMemoryProgressGateway()
    const card = await p.reviewCard('c', 3, T0)
    expect(card.reps).toBe(1)
    const cards = await p.loadCards()
    expect(cards).toHaveLength(1)
  })

  it('the seed lesson exercises all five block kinds except scrim', async () => {
    const c = createMemoryContentGateway()
    const [lesson] = await c.listLessons()
    const kinds = new Set(lesson.blocks.map((b) => b.kind))
    expect(kinds).toEqual(new Set(['prose', 'quiz', 'graph', 'playground']))
  })
})
```

- [ ] **Step 4: Run the test**

Run: `cd frontend && npm test -- src/data/memoryMock.test.ts`
Expected: 4 passed.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/data/seed frontend/src/data/memoryMock.ts frontend/src/data/memoryMock.test.ts
git commit -m "feat(data): seed Rendering Path lesson + in-memory gateways

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 13: Design system — tokens + UnoCSS + theme + global styles

**Files:**
- Create: `frontend/src/ui/system/tokens.css`
- Create: `frontend/src/ui/system/theme.ts`
- Create: `frontend/src/ui/system/GlobalStyle.tsx`
- Create: `frontend/uno.config.ts`
- Modify: `frontend/vite.config.ts`
- Modify: `frontend/src/main.tsx`

- [ ] **Step 1: Write the tokens**

```css
/* frontend/src/ui/system/tokens.css
   The design-system substrate. Native CSS custom properties are the single
   source of truth; styled-components and UnoCSS both read from here. Light only. */
:root {
  /* spacing — 4px base modular scale */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
  --space-5: 24px; --space-6: 32px; --space-7: 48px; --space-8: 64px;

  /* radius */
  --radius: 10px; --radius-sm: 6px;

  /* type — modular scale ~1.2 */
  --type-0: 0.833rem; --type-1: 1rem; --type-2: 1.2rem;
  --type-3: 1.44rem; --type-4: 1.728rem; --type-5: 2.074rem;
  --leading: 1.6;
  --font-sans: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  --font-mono: ui-monospace, 'SF Mono', 'JetBrains Mono', Menlo, monospace;

  /* color — single light theme, one accent */
  --color-bg: #ffffff;
  --color-surface: #f7f8f9;
  --color-ink: #15181c;
  --color-muted: #5b6470;
  --color-line: #e4e7eb;
  --accent: #2f6df6;
  --accent-ink: #ffffff;
  --ok: #1a7f4b;
  --bad: #c0392b;

  /* motion */
  --ease-standard: cubic-bezier(.2, 0, 0, 1);
  --dur-fast: 120ms;
  --dur: 200ms;
}

/* native cross-fade for route/lesson View Transitions */
::view-transition-old(root),
::view-transition-new(root) {
  animation-duration: var(--dur);
  animation-timing-function: var(--ease-standard);
}
```

- [ ] **Step 2: Write the TS theme mirror**

```ts
// frontend/src/ui/system/theme.ts
// Thin object mirroring the CSS vars so styled-components reference var(--x)
// through named helpers — never hardcoded values. Tokens stay in tokens.css.
export const t = {
  space: (n: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8) => `var(--space-${n})`,
  type: (n: 0 | 1 | 2 | 3 | 4 | 5) => `var(--type-${n})`,
  radius: 'var(--radius)',
  radiusSm: 'var(--radius-sm)',
  color: {
    bg: 'var(--color-bg)', surface: 'var(--color-surface)', ink: 'var(--color-ink)',
    muted: 'var(--color-muted)', line: 'var(--color-line)',
    accent: 'var(--accent)', accentInk: 'var(--accent-ink)', ok: 'var(--ok)', bad: 'var(--bad)',
  },
  fontMono: 'var(--font-mono)',
  ease: 'var(--ease-standard)',
  dur: 'var(--dur)',
  durFast: 'var(--dur-fast)',
} as const
```

- [ ] **Step 3: Write GlobalStyle**

```tsx
// frontend/src/ui/system/GlobalStyle.tsx
import { createGlobalStyle } from 'styled-components'

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }
  html, body, #root { height: 100%; }
  body {
    margin: 0;
    background: var(--color-bg);
    color: var(--color-ink);
    font-family: var(--font-sans);
    font-size: var(--type-1);
    line-height: var(--leading);
    -webkit-font-smoothing: antialiased;
  }
  a { color: var(--accent); text-decoration: none; }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
`
```

- [ ] **Step 4: Write UnoCSS config (theme generated from tokens)**

```ts
// frontend/uno.config.ts
import { defineConfig, presetAttributify } from 'unocss'
import presetWind3 from '@unocss/preset-wind3'

// Layout-only utilities (zero runtime). Theme maps to the same CSS vars as the
// styled-components layer, so the two systems can't drift.
export default defineConfig({
  presets: [presetWind3(), presetAttributify()],
  theme: {
    colors: {
      bg: 'var(--color-bg)', surface: 'var(--color-surface)', ink: 'var(--color-ink)',
      muted: 'var(--color-muted)', line: 'var(--color-line)', accent: 'var(--accent)',
    },
    spacing: {
      1: 'var(--space-1)', 2: 'var(--space-2)', 3: 'var(--space-3)', 4: 'var(--space-4)',
      5: 'var(--space-5)', 6: 'var(--space-6)', 7: 'var(--space-7)', 8: 'var(--space-8)',
    },
    borderRadius: { DEFAULT: 'var(--radius)', sm: 'var(--radius-sm)' },
  },
})
```

- [ ] **Step 5: Wire UnoCSS into Vite**

```ts
// frontend/vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import UnoCSS from 'unocss/vite'

export default defineConfig({
  plugins: [UnoCSS(), react()],
})
```

- [ ] **Step 6: Import tokens + uno + global in entry**

```tsx
// frontend/src/main.tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'virtual:uno.css'
import './ui/system/tokens.css'
import { App } from './ui/app/App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```
> Note: this references `ui/app/App` which is created in Task 19. Until then, `main.tsx` will not compile — that's expected; the dev server is first run in Task 19. Do not run `npm run dev` before Task 19.

- [ ] **Step 7: Verify UnoCSS + tokens build (without the missing App import)**

Temporarily verify config by running the type-check on isolated files:
Run: `cd frontend && npx tsc --noEmit src/ui/system/theme.ts`
Expected: no errors. (Full build deferred to Task 19.)

- [ ] **Step 8: Commit**

```bash
git add frontend/src/ui/system frontend/uno.config.ts frontend/vite.config.ts frontend/src/main.tsx
git commit -m "feat(ui): native-CSS token system + UnoCSS + styled-components globals

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 14: Design-system primitives (Button, Field, Stack, Card, Callout)

**Files:**
- Create: `frontend/src/ui/system/primitives.tsx`
- Test: `frontend/src/ui/system/primitives.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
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
    render(<Callout tone="ok">Nice</Callout>)
    expect(screen.getByText('Nice')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run to verify it fails**

Run: `cd frontend && npm test -- src/ui/system/primitives.test.tsx`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement primitives**

```tsx
// frontend/src/ui/system/primitives.tsx
import styled, { css } from 'styled-components'
import { t } from './theme'

export const Stack = styled.div<{ gap?: 1 | 2 | 3 | 4 | 5 | 6; row?: boolean }>`
  display: flex;
  flex-direction: ${(p) => (p.row ? 'row' : 'column')};
  gap: ${(p) => t.space(p.gap ?? 3)};
`

export const Card = styled.section`
  background: ${t.color.bg};
  border: 1px solid ${t.color.line};
  border-radius: ${t.radius};
  padding: ${t.space(5)};
`

export const Button = styled.button<{ variant?: 'solid' | 'ghost' }>`
  appearance: none;
  font: inherit;
  font-size: ${t.type(1)};
  border-radius: ${t.radiusSm};
  padding: ${t.space(2)} ${t.space(4)};
  cursor: pointer;
  transition: background ${t.durFast} ${t.ease}, opacity ${t.durFast} ${t.ease};
  ${(p) =>
    p.variant === 'ghost'
      ? css`
          background: transparent;
          color: ${t.color.ink};
          border: 1px solid ${t.color.line};
        `
      : css`
          background: ${t.color.accent};
          color: ${t.color.accentInk};
          border: 1px solid transparent;
        `}
  &:disabled { opacity: 0.5; cursor: not-allowed; }
  &:hover:not(:disabled) { filter: brightness(0.97); }
`

export const Field = styled.input`
  font: inherit;
  padding: ${t.space(2)} ${t.space(3)};
  border: 1px solid ${t.color.line};
  border-radius: ${t.radiusSm};
  background: ${t.color.bg};
  color: ${t.color.ink};
  &:user-invalid { border-color: ${t.color.bad}; }
`

export const Callout = styled.div<{ tone?: 'info' | 'ok' | 'bad' }>`
  border-left: 3px solid
    ${(p) => (p.tone === 'ok' ? t.color.ok : p.tone === 'bad' ? t.color.bad : t.color.accent)};
  background: ${t.color.surface};
  padding: ${t.space(3)} ${t.space(4)};
  border-radius: ${t.radiusSm};
  color: ${t.color.ink};
`
```

- [ ] **Step 4: Run to verify it passes**

Run: `cd frontend && npm test -- src/ui/system/primitives.test.tsx`
Expected: 2 passed.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/ui/system/primitives.tsx frontend/src/ui/system/primitives.test.tsx
git commit -m "feat(ui): styled-components design-system primitives

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 15: `<Prose>` primitive (TDD)

Renders a safe markdown subset (headings, paragraphs, inline code, fenced code, unordered lists, callouts) with no raw HTML injection. Fires `BLOCK_VIEWED` once on intersection.

**Files:**
- Create: `frontend/src/ui/primitives/markdown.ts` — pure md-subset → AST.
- Create: `frontend/src/ui/primitives/Prose.tsx`
- Test: `frontend/src/ui/primitives/markdown.test.ts`
- Test: `frontend/src/ui/primitives/Prose.test.tsx`

- [ ] **Step 1: Write the markdown parser test**

```ts
// frontend/src/ui/primitives/markdown.test.ts
import { describe, it, expect } from 'vitest'
import { parseMarkdown } from './markdown'

describe('parseMarkdown (safe subset)', () => {
  it('parses headings and paragraphs', () => {
    const ast = parseMarkdown('# Title\n\nHello world')
    expect(ast[0]).toEqual({ type: 'heading', level: 1, text: 'Title' })
    expect(ast[1]).toEqual({ type: 'p', text: 'Hello world' })
  })

  it('parses fenced code blocks', () => {
    const ast = parseMarkdown('```\nconst x = 1\n```')
    expect(ast[0]).toEqual({ type: 'code', text: 'const x = 1' })
  })

  it('parses unordered lists', () => {
    const ast = parseMarkdown('- a\n- b')
    expect(ast[0]).toEqual({ type: 'ul', items: ['a', 'b'] })
  })

  it('never emits raw html — angle brackets are treated as text', () => {
    const ast = parseMarkdown('<img src=x onerror=alert(1)>')
    expect(ast[0]).toEqual({ type: 'p', text: '<img src=x onerror=alert(1)>' })
  })
})
```

- [ ] **Step 2: Run to verify it fails**

Run: `cd frontend && npm test -- src/ui/primitives/markdown.test.ts`
Expected: FAIL — not defined.

- [ ] **Step 3: Implement the markdown parser**

```ts
// frontend/src/ui/primitives/markdown.ts
// Tiny safe markdown subset → AST. No raw HTML — text is rendered as React
// children (auto-escaped), so injection is impossible by construction.
export type MdNode =
  | { type: 'heading'; level: number; text: string }
  | { type: 'p'; text: string }
  | { type: 'code'; text: string }
  | { type: 'ul'; items: string[] }

export function parseMarkdown(src: string): MdNode[] {
  const lines = src.replace(/\r\n/g, '\n').split('\n')
  const out: MdNode[] = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (line.trim() === '') { i++; continue }
    // fenced code
    if (line.startsWith('```')) {
      const buf: string[] = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) { buf.push(lines[i]); i++ }
      i++ // closing fence
      out.push({ type: 'code', text: buf.join('\n') })
      continue
    }
    // heading
    const h = /^(#{1,6})\s+(.*)$/.exec(line)
    if (h) { out.push({ type: 'heading', level: h[1].length, text: h[2] }); i++; continue }
    // list
    if (/^[-*]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s+/, ''))
        i++
      }
      out.push({ type: 'ul', items })
      continue
    }
    // paragraph (gather until blank)
    const buf: string[] = []
    while (i < lines.length && lines[i].trim() !== '' && !lines[i].startsWith('```') &&
      !/^(#{1,6})\s/.test(lines[i]) && !/^[-*]\s/.test(lines[i])) {
      buf.push(lines[i]); i++
    }
    out.push({ type: 'p', text: buf.join(' ') })
  }
  return out
}

// inline: render **bold** and `code` as marked spans. Returns segments.
export type Seg = { t: 'text' | 'b' | 'code'; v: string }
export function parseInline(text: string): Seg[] {
  const segs: Seg[] = []
  const re = /(\*\*([^*]+)\*\*|`([^`]+)`)/g
  let last = 0, m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    if (m.index > last) segs.push({ t: 'text', v: text.slice(last, m.index) })
    if (m[2] != null) segs.push({ t: 'b', v: m[2] })
    else if (m[3] != null) segs.push({ t: 'code', v: m[3] })
    last = m.index + m[0].length
  }
  if (last < text.length) segs.push({ t: 'text', v: text.slice(last) })
  return segs
}
```

- [ ] **Step 4: Run parser test to pass**

Run: `cd frontend && npm test -- src/ui/primitives/markdown.test.ts`
Expected: 4 passed.

- [ ] **Step 5: Write the Prose component test**

```tsx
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
```

- [ ] **Step 6: Run to verify it fails**

Run: `cd frontend && npm test -- src/ui/primitives/Prose.test.tsx`
Expected: FAIL — not defined.

- [ ] **Step 7: Implement `<Prose>`**

```tsx
// frontend/src/ui/primitives/Prose.tsx
import { useEffect, useRef } from 'react'
import styled from 'styled-components'
import { t } from '../system/theme'
import { parseMarkdown, parseInline, type Seg } from './markdown'

const Wrap = styled.div`
  display: flex; flex-direction: column; gap: ${t.space(4)};
  h1, h2, h3 { margin: 0; line-height: 1.2; }
  h1 { font-size: ${t.type(5)}; }
  h2 { font-size: ${t.type(4)}; }
  h3 { font-size: ${t.type(3)}; }
  p { margin: 0; color: ${t.color.ink}; }
  ul { margin: 0; padding-left: ${t.space(5)}; }
  code { font-family: ${t.fontMono}; font-size: ${t.type(0)}; background: ${t.color.surface}; padding: 0 4px; border-radius: 4px; }
  pre { margin: 0; background: ${t.color.surface}; border: 1px solid ${t.color.line};
    border-radius: ${t.radiusSm}; padding: ${t.space(4)}; overflow: auto; }
  pre code { background: none; padding: 0; }
`

function Inline({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((s: Seg, i) =>
        s.t === 'b' ? <strong key={i}>{s.v}</strong> :
        s.t === 'code' ? <code key={i}>{s.v}</code> :
        <span key={i}>{s.v}</span>,
      )}
    </>
  )
}

export function Prose({ id, md, onView }: { id: string; md: string; onView: (id: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const fired = useRef(false)
  const nodes = parseMarkdown(md)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting) && !fired.current) {
        fired.current = true
        onView(id)
      }
    })
    io.observe(el)
    return () => io.disconnect()
  }, [id, onView])

  return (
    <Wrap ref={ref}>
      {nodes.map((n, i) => {
        switch (n.type) {
          case 'heading': {
            const H = `h${Math.min(3, n.level)}` as 'h1' | 'h2' | 'h3'
            return <H key={i}><Inline text={n.text} /></H>
          }
          case 'p': return <p key={i}><Inline text={n.text} /></p>
          case 'code': return <pre key={i}><code>{n.text}</code></pre>
          case 'ul': return <ul key={i}>{n.items.map((it, j) => <li key={j}><Inline text={it} /></li>)}</ul>
        }
      })}
    </Wrap>
  )
}
```

- [ ] **Step 8: Run to verify it passes**

Run: `cd frontend && npm test -- src/ui/primitives/Prose.test.tsx`
Expected: 3 passed.

- [ ] **Step 9: Commit**

```bash
git add frontend/src/ui/primitives/markdown.ts frontend/src/ui/primitives/markdown.test.ts \
  frontend/src/ui/primitives/Prose.tsx frontend/src/ui/primitives/Prose.test.tsx
git commit -m "feat(ui): <Prose> with safe markdown subset + view tracking

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 16: `<Quiz>` primitive (TDD)

**Files:**
- Create: `frontend/src/ui/primitives/Quiz.tsx`
- Test: `frontend/src/ui/primitives/Quiz.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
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
```

- [ ] **Step 2: Run to verify it fails**

Run: `cd frontend && npm test -- src/ui/primitives/Quiz.test.tsx`
Expected: FAIL — not defined.

- [ ] **Step 3: Implement `<Quiz>`**

```tsx
// frontend/src/ui/primitives/Quiz.tsx
import { useReducer } from 'react'
import styled from 'styled-components'
import { t } from '../system/theme'
import { Stack, Callout } from '../system/primitives'
import type { Block } from '../../domain/lesson/types'
import { quizInit, quizReducer } from '../../state/machines/quizMachine'

type QuizBlock = Extract<Block, { kind: 'quiz' }>

const ChoiceBtn = styled.button<{ state?: 'right' | 'wrong' | 'idle' }>`
  text-align: left; font: inherit; cursor: pointer;
  padding: ${t.space(3)} ${t.space(4)};
  border-radius: ${t.radiusSm};
  background: ${t.color.bg};
  border: 1px solid ${(p) => (p.state === 'right' ? t.color.ok : p.state === 'wrong' ? t.color.bad : t.color.line)};
  transition: border-color ${t.durFast} ${t.ease};
  &:disabled { cursor: default; }
  &:hover:not(:disabled) { border-color: ${t.color.accent}; }
`

export function Quiz({
  block,
  onAnswer,
}: {
  block: QuizBlock
  onAnswer: (blockId: string, conceptId: string, choice: string, correct: boolean) => void
}) {
  const [state, dispatch] = useReducer(quizReducer, undefined, quizInit)
  const answered = state.status !== 'idle'

  function choose(choiceId: string) {
    if (answered) return
    const correct = choiceId === block.answer
    dispatch({ t: 'QUIZ_ANSWERED', blockId: block.id, conceptId: block.conceptId, choice: choiceId, correct })
    onAnswer(block.id, block.conceptId, choiceId, correct)
  }

  return (
    <Stack gap={3}>
      <strong>{block.prompt}</strong>
      <Stack gap={2}>
        {block.choices.map((c) => {
          const isChosen = state.chosen === c.id
          const isAnswer = c.id === block.answer
          const tone = !answered ? 'idle' : isAnswer ? 'right' : isChosen ? 'wrong' : 'idle'
          return (
            <ChoiceBtn key={c.id} state={tone} disabled={answered} onClick={() => choose(c.id)}>
              {c.label}
            </ChoiceBtn>
          )
        })}
      </Stack>
      {state.status === 'correct' && <Callout tone="ok">Correct — {block.explain}</Callout>}
      {state.status === 'incorrect' && <Callout tone="bad">Not quite — {block.explain}</Callout>}
    </Stack>
  )
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `cd frontend && npm test -- src/ui/primitives/Quiz.test.tsx`
Expected: 3 passed.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/ui/primitives/Quiz.tsx frontend/src/ui/primitives/Quiz.test.tsx
git commit -m "feat(ui): <Quiz> with feedback + no double-submit

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 17: `<Graph>` primitive (TDD)

Parses `expr`, samples over `domain`, renders an SVG path. Live param sliders drive re-plot. Invalid expr → inline error, no crash. NaN/Inf samples break the path cleanly. Recompute deferred via `useDeferredValue`.

**Files:**
- Create: `frontend/src/ui/primitives/plot.ts` — pure sampling → SVG path string.
- Create: `frontend/src/ui/primitives/Graph.tsx`
- Test: `frontend/src/ui/primitives/plot.test.ts`
- Test: `frontend/src/ui/primitives/Graph.test.tsx`

- [ ] **Step 1: Write the pure plot test**

```ts
// frontend/src/ui/primitives/plot.test.ts
import { describe, it, expect } from 'vitest'
import { samplePath } from './plot'

describe('samplePath', () => {
  it('produces a path string for a valid expression', () => {
    const { path, error } = samplePath('x', { a: 0 }, [-1, 1], 10, { w: 100, h: 100 })
    expect(error).toBeNull()
    expect(path.startsWith('M') || path.startsWith('L')).toBe(true)
  })

  it('returns an error (not throw) for an invalid expression', () => {
    const { path, error } = samplePath('1 +', {}, [-1, 1], 10, { w: 100, h: 100 })
    expect(error).toMatch(/./)
    expect(path).toBe('')
  })

  it('breaks the path at non-finite samples (uses M to restart)', () => {
    // 1/x has a singularity at 0 → that sample is skipped, path restarts
    const { path } = samplePath('1/x', {}, [-1, 1], 5, { w: 100, h: 100 })
    const moves = (path.match(/M/g) || []).length
    expect(moves).toBeGreaterThanOrEqual(2)
  })
})
```

- [ ] **Step 2: Run to verify it fails**

Run: `cd frontend && npm test -- src/ui/primitives/plot.test.ts`
Expected: FAIL — not defined.

- [ ] **Step 3: Implement the pure plotter**

```ts
// frontend/src/ui/primitives/plot.ts
// Pure: expression + params + domain → SVG path. No React, fully testable.
import { compileFn, ExprError } from '../../domain/expr'

export type Box = { w: number; h: number }
export type PlotResult = { path: string; error: string | null }

export function samplePath(
  expr: string,
  params: Record<string, number>,
  domain: [number, number],
  steps: number,
  box: Box,
): PlotResult {
  let fn: (x: number, p?: Record<string, number>) => number
  try {
    fn = compileFn(expr)
  } catch (e) {
    return { path: '', error: e instanceof ExprError ? e.message : 'parse error' }
  }
  const [lo, hi] = domain
  // first pass: collect finite samples to compute y-range
  const xs: number[] = []
  const ys: number[] = []
  for (let i = 0; i <= steps; i++) {
    const x = lo + ((hi - lo) * i) / steps
    let y: number
    try { y = fn(x, params) } catch { y = NaN }
    xs.push(x)
    ys.push(y)
  }
  const finite = ys.filter((y) => Number.isFinite(y))
  if (finite.length === 0) return { path: '', error: null }
  const yMin = Math.min(...finite)
  const yMax = Math.max(...finite)
  const yPad = (yMax - yMin) * 0.1 || 1
  const toX = (x: number) => ((x - lo) / (hi - lo)) * box.w
  const toY = (y: number) => box.h - ((y - (yMin - yPad)) / ((yMax + yPad) - (yMin - yPad))) * box.h

  let d = ''
  let pen = false // whether we're mid-stroke
  for (let i = 0; i <= steps; i++) {
    const y = ys[i]
    if (!Number.isFinite(y)) { pen = false; continue }
    const cmd = pen ? 'L' : 'M'
    d += `${cmd}${toX(xs[i]).toFixed(2)},${toY(y).toFixed(2)} `
    pen = true
  }
  return { path: d.trim(), error: null }
}
```

- [ ] **Step 4: Run plot test to pass**

Run: `cd frontend && npm test -- src/ui/primitives/plot.test.ts`
Expected: 3 passed.

- [ ] **Step 5: Write the Graph component test**

```tsx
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
})
```

- [ ] **Step 6: Run to verify it fails**

Run: `cd frontend && npm test -- src/ui/primitives/Graph.test.tsx`
Expected: FAIL — not defined.

- [ ] **Step 7: Implement `<Graph>`**

```tsx
// frontend/src/ui/primitives/Graph.tsx
import { useDeferredValue, useReducer } from 'react'
import styled from 'styled-components'
import { t } from '../system/theme'
import { Stack, Callout } from '../system/primitives'
import type { Block } from '../../domain/lesson/types'
import { graphInit, graphReducer } from '../../state/machines/graphMachine'
import { samplePath } from './plot'

type GraphBlock = Extract<Block, { kind: 'graph' }>
const BOX = { w: 480, h: 280 }

const Svg = styled.svg`
  width: 100%; height: auto; aspect-ratio: ${BOX.w} / ${BOX.h};
  background: ${t.color.surface}; border: 1px solid ${t.color.line}; border-radius: ${t.radiusSm};
  path { fill: none; stroke: ${t.color.accent}; stroke-width: 2; }
`
const Row = styled.label`
  display: grid; grid-template-columns: 1.5rem 1fr 3rem; gap: ${t.space(3)};
  align-items: center; font-family: ${t.fontMono}; font-size: ${t.type(0)};
`

export function Graph({
  block,
  onParam,
}: {
  block: GraphBlock
  onParam: (blockId: string, name: string, value: number) => void
}) {
  const [state, dispatch] = useReducer(graphReducer, block.params, graphInit)
  // defer the param values used for plotting so dragging stays responsive
  const plotValues = useDeferredValue(state.values)
  const { path, error } = samplePath(block.expr, plotValues, block.domain, 240, BOX)

  function setParam(name: string, value: number) {
    dispatch({ t: 'GRAPH_PARAM_SET', blockId: block.id, name, value })
    onParam(block.id, name, value)
  }

  return (
    <Stack gap={3}>
      <code style={{ fontFamily: 'var(--font-mono)' }}>y = {block.expr}</code>
      {error ? (
        <Callout tone="bad">Invalid expression: {error}</Callout>
      ) : (
        <Svg viewBox={`0 0 ${BOX.w} ${BOX.h}`} role="img" aria-label={`plot of ${block.expr}`}>
          <path d={path} />
        </Svg>
      )}
      <Stack gap={2}>
        {block.params.map((p) => (
          <Row key={p.name}>
            <span>{p.name}</span>
            <input
              type="range" aria-label={p.name}
              min={p.min} max={p.max} step={p.step} value={state.values[p.name]}
              onChange={(e) => setParam(p.name, Number(e.target.value))}
            />
            <span>{state.values[p.name].toFixed(1)}</span>
          </Row>
        ))}
      </Stack>
    </Stack>
  )
}
```

- [ ] **Step 8: Run to verify it passes**

Run: `cd frontend && npm test -- src/ui/primitives/Graph.test.tsx`
Expected: 3 passed.

- [ ] **Step 9: Commit**

```bash
git add frontend/src/ui/primitives/plot.ts frontend/src/ui/primitives/plot.test.ts \
  frontend/src/ui/primitives/Graph.tsx frontend/src/ui/primitives/Graph.test.tsx
git commit -m "feat(ui): <Graph> with deferred re-plot + safe error handling

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 18: `<Playground>` + `<Mastery>` primitives (TDD)

`<Playground>` mounts a CodeMirror 6 editor, runs code via `runCode`, renders pass/fail. `<Mastery>` shows due cards + mastery bars and grades cards.

**Files:**
- Create: `frontend/src/ui/primitives/Editor.tsx` — CodeMirror 6 wrapper.
- Create: `frontend/src/ui/primitives/Playground.tsx`
- Create: `frontend/src/ui/primitives/Mastery.tsx`
- Test: `frontend/src/ui/primitives/Playground.test.tsx`
- Test: `frontend/src/ui/primitives/Mastery.test.tsx`

- [ ] **Step 1: Write the CodeMirror wrapper**

```tsx
// frontend/src/ui/primitives/Editor.tsx
// Minimal controlled CodeMirror 6 wrapper. Kept thin so it can be mocked in tests.
import { useEffect, useRef } from 'react'
import { EditorState } from '@codemirror/state'
import { EditorView, keymap, lineNumbers } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { javascript } from '@codemirror/lang-javascript'

export function Editor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  useEffect(() => {
    if (!host.current) return
    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        history(),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        javascript(),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) onChangeRef.current(u.state.doc.toString())
        }),
        EditorView.theme({
          '&': { fontSize: '13px', border: '1px solid var(--color-line)', borderRadius: 'var(--radius-sm)' },
          '.cm-content': { fontFamily: 'var(--font-mono)' },
        }),
      ],
    })
    const v = new EditorView({ state, parent: host.current })
    view.current = v
    return () => v.destroy()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <div ref={host} data-testid="editor" />
}
```

- [ ] **Step 2: Write the Playground test (mock the Editor + runCode)**

```tsx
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
```

- [ ] **Step 3: Run to verify it fails**

Run: `cd frontend && npm test -- src/ui/primitives/Playground.test.tsx`
Expected: FAIL — not defined.

- [ ] **Step 4: Implement `<Playground>`**

```tsx
// frontend/src/ui/primitives/Playground.tsx
import { useReducer, useTransition } from 'react'
import styled from 'styled-components'
import { t } from '../system/theme'
import { Stack, Button } from '../system/primitives'
import { Editor } from './Editor'
import type { Block } from '../../domain/lesson/types'
import { playgroundInit, playgroundReducer } from '../../state/machines/playgroundMachine'
import { runCode } from '../../domain/testkit/run'

type PgBlock = Extract<Block, { kind: 'playground' }>

const ResultRow = styled.div<{ pass: boolean }>`
  display: flex; justify-content: space-between; gap: ${t.space(3)};
  font-family: ${t.fontMono}; font-size: ${t.type(0)};
  padding: ${t.space(2)} ${t.space(3)}; border-radius: ${t.radiusSm};
  background: ${t.color.surface};
  color: ${(p) => (p.pass ? t.color.ok : t.color.bad)};
`

export function Playground({
  block,
  onResult,
}: {
  block: PgBlock
  onResult: (blockId: string, conceptId: string, results: unknown[], passedAll: boolean) => void
}) {
  const [state, dispatch] = useReducer(playgroundReducer, block.starter, playgroundInit)
  const [, startTransition] = useTransition()

  async function run() {
    dispatch({ t: 'CODE_RAN', blockId: block.id })
    const results = await runCode(state.src, block.tests)
    const passedAll = results.length > 0 && results.every((r) => r.pass)
    startTransition(() => {
      dispatch({ t: 'CODE_RESULT', blockId: block.id, conceptId: block.conceptId, results, passedAll })
    })
    onResult(block.id, block.conceptId, results, passedAll)
  }

  return (
    <Stack gap={3}>
      <Editor value={state.src} onChange={(src) => dispatch({ t: 'CODE_EDITED', blockId: block.id, src })} />
      <div>
        <Button onClick={run} disabled={state.status === 'running'}>
          {state.status === 'running' ? 'Running…' : 'Run'}
        </Button>
      </div>
      {state.results.length > 0 && (
        <Stack gap={2}>
          {state.results.map((r) => (
            <ResultRow key={r.id} pass={r.pass}>
              <span>{r.name}</span>
              <span>{r.pass ? 'pass' : r.error ? `error: ${r.error}` : 'fail'}</span>
            </ResultRow>
          ))}
        </Stack>
      )}
    </Stack>
  )
}
```

- [ ] **Step 5: Run Playground test to pass**

Run: `cd frontend && npm test -- src/ui/primitives/Playground.test.tsx`
Expected: 1 passed.

- [ ] **Step 6: Write the Mastery test**

```tsx
// frontend/src/ui/primitives/Mastery.test.tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Mastery } from './Mastery'
import type { Card } from '../../domain/lesson/types'

const cards: Card[] = [
  { conceptId: 'frame-budget', due: 0, stability: 0, difficulty: 5, reps: 0, lastReview: 0 },
]
const titles = { 'frame-budget': 'The 16ms frame budget' }

describe('<Mastery>', () => {
  it('shows a due count and a mastery bar per concept', () => {
    render(<Mastery cards={cards} mastery={{ 'frame-budget': 0.3 }} titles={titles} now={1000} onGrade={() => {}} />)
    expect(screen.getByText(/1 due/i)).toBeInTheDocument()
    expect(screen.getByText('The 16ms frame budget')).toBeInTheDocument()
  })

  it('grading a due card emits onGrade with the chosen grade', async () => {
    const onGrade = vi.fn()
    render(<Mastery cards={cards} mastery={{ 'frame-budget': 0 }} titles={titles} now={1000} onGrade={onGrade} />)
    await userEvent.click(screen.getByRole('button', { name: /good/i }))
    expect(onGrade).toHaveBeenCalledWith('frame-budget', 3)
  })
})
```

- [ ] **Step 7: Run to verify it fails**

Run: `cd frontend && npm test -- src/ui/primitives/Mastery.test.tsx`
Expected: FAIL — not defined.

- [ ] **Step 8: Implement `<Mastery>`**

```tsx
// frontend/src/ui/primitives/Mastery.tsx
import styled from 'styled-components'
import { t } from '../system/theme'
import { Stack, Button, Card as CardBox } from '../system/primitives'
import type { Card, Grade } from '../../domain/lesson/types'
import { isDue } from '../../domain/srs/fsrs'

const Bar = styled.div`
  height: 8px; background: ${t.color.line}; border-radius: 99px; overflow: hidden;
  > span { display: block; height: 100%; background: ${t.color.accent}; transition: width ${t.dur} ${t.ease}; }
`
const Concept = styled.div`
  display: grid; grid-template-columns: 1fr 8rem; gap: ${t.space(3)}; align-items: center;
`

export function Mastery({
  cards, mastery, titles, now, onGrade,
}: {
  cards: Card[]
  mastery: Record<string, number>
  titles: Record<string, string>
  now: number
  onGrade: (conceptId: string, grade: Grade) => void
}) {
  const due = cards.filter((c) => isDue(c, now))
  return (
    <CardBox>
      <Stack gap={4}>
        <strong>{due.length} due today</strong>
        <Stack gap={3}>
          {cards.map((c) => (
            <Concept key={c.conceptId}>
              <Stack gap={1}>
                <span>{titles[c.conceptId] ?? c.conceptId}</span>
                <Bar><span style={{ width: `${Math.round((mastery[c.conceptId] ?? 0) * 100)}%` }} /></Bar>
              </Stack>
              {isDue(c, now) ? (
                <Stack gap={1} row>
                  <Button variant="ghost" onClick={() => onGrade(c.conceptId, 1)}>Again</Button>
                  <Button variant="ghost" onClick={() => onGrade(c.conceptId, 3)}>Good</Button>
                  <Button variant="ghost" onClick={() => onGrade(c.conceptId, 4)}>Easy</Button>
                </Stack>
              ) : (
                <span style={{ color: 'var(--color-muted)', fontSize: 'var(--type-0)' }}>scheduled</span>
              )}
            </Concept>
          ))}
        </Stack>
      </Stack>
    </CardBox>
  )
}
```

- [ ] **Step 9: Run Mastery test to pass**

Run: `cd frontend && npm test -- src/ui/primitives/Mastery.test.tsx`
Expected: 2 passed.

- [ ] **Step 10: Commit**

```bash
git add frontend/src/ui/primitives/Editor.tsx frontend/src/ui/primitives/Playground.tsx \
  frontend/src/ui/primitives/Playground.test.tsx frontend/src/ui/primitives/Mastery.tsx \
  frontend/src/ui/primitives/Mastery.test.tsx
git commit -m "feat(ui): <Playground> (CodeMirror + worker) and <Mastery> review panel

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 19: LessonRenderer + store + App shell — first full visual run

Wire the gateways + machines into a React store, dispatch the typed events, dispatch blocks to primitives, and assemble the app shell with a View-Transitions route change. This is the first `npm run dev` checkpoint.

**Files:**
- Create: `frontend/src/ui/lesson/useLessonStore.ts`
- Create: `frontend/src/ui/lesson/LessonRenderer.tsx`
- Create: `frontend/src/ui/app/App.tsx`
- Modify: `frontend/src/main.tsx` (already references `ui/app/App` — now valid)

- [ ] **Step 1: Write the store hook**

```ts
// frontend/src/ui/lesson/useLessonStore.ts
// Bridges the pure machines + gateway to React. Holds lesson + mastery state,
// applies every Event to all relevant machines, and persists via the gateway.
// `now` is read from Date.now() HERE (the edge) — domain stays clock-free.
import { useCallback, useEffect, useState } from 'react'
import type { Lesson, Card, Grade } from '../../domain/lesson/types'
import type { Event } from '../../state/events'
import { lessonInit, lessonReducer, type LessonState } from '../../state/machines/lessonMachine'
import { masteryInit, masteryReducer, type MasteryState } from '../../state/machines/masteryMachine'
import { createMemoryContentGateway, createMemoryProgressGateway } from '../../data/memoryMock'

const content = createMemoryContentGateway()
const progress = createMemoryProgressGateway()

export function useLessonStore(lessonId: string) {
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [lessonState, setLessonState] = useState<LessonState>(() => lessonInit(lessonId))
  const [mastery, setMastery] = useState<MasteryState>(() => masteryInit())

  useEffect(() => {
    let live = true
    content.getLesson(lessonId).then((l) => {
      if (!live) return
      setLesson(l)
      setLessonState(lessonInit(lessonId))
    })
    progress.loadCards().then((cards: Card[]) => live && setMastery(masteryInit(cards)))
    return () => { live = false }
  }, [lessonId])

  const dispatch = useCallback((e: Event) => {
    const now = Date.now()
    setLessonState((s) => {
      const next = lessonReducer(s, e)
      if (next !== s) {
        void progress.saveProgress({
          lessonId: next.lessonId,
          completedBlockIds: next.completedBlockIds,
          mastery: {},
        })
      }
      return next
    })
    setMastery((s) => masteryReducer(s, e, now))
  }, [])

  const grade = useCallback((conceptId: string, g: Grade) => {
    const now = Date.now()
    setMastery((s) => masteryReducer(s, { t: 'CARD_REVIEWED', conceptId, grade: g }, now))
    void progress.reviewCard(conceptId, g, now)
  }, [])

  return { lesson, lessonState, mastery, dispatch, grade }
}
```

- [ ] **Step 2: Write the LessonRenderer**

```tsx
// frontend/src/ui/lesson/LessonRenderer.tsx
import styled from 'styled-components'
import { t } from '../system/theme'
import { Stack, Card } from '../system/primitives'
import type { Lesson } from '../../domain/lesson/types'
import type { Event } from '../../state/events'
import { Prose } from '../primitives/Prose'
import { Quiz } from '../primitives/Quiz'
import { Graph } from '../primitives/Graph'
import { Playground } from '../primitives/Playground'
import { Mastery } from '../primitives/Mastery'
import type { MasteryState } from '../../state/machines/masteryMachine'
import type { Grade } from '../../domain/lesson/types'

const concepts: Record<string, string> = {
  'frame-budget': 'The 16ms frame budget',
  sampling: 'Sampling a function to a path',
  'pure-render': 'Pure render functions',
}

const Page = styled.main`
  max-width: 720px; margin: 0 auto; padding: ${t.space(7)} ${t.space(5)} ${t.space(8)};
  display: flex; flex-direction: column; gap: ${t.space(7)};
  h1.title { font-size: ${t.type(5)}; margin: 0; }
`

export function LessonRenderer({
  lesson, mastery, dispatch, grade,
}: {
  lesson: Lesson
  mastery: MasteryState
  dispatch: (e: Event) => void
  grade: (conceptId: string, g: Grade) => void
}) {
  return (
    <Page>
      <h1 className="title">{lesson.title}</h1>
      {lesson.blocks.map((b) => {
        switch (b.kind) {
          case 'prose':
            return <Prose key={b.id} id={b.id} md={b.md} onView={(id) => dispatch({ t: 'BLOCK_VIEWED', blockId: id })} />
          case 'quiz':
            return (
              <Card key={b.id}>
                <Quiz block={b} onAnswer={(blockId, conceptId, choice, correct) =>
                  dispatch({ t: 'QUIZ_ANSWERED', blockId, conceptId, choice, correct })} />
              </Card>
            )
          case 'graph':
            return (
              <Card key={b.id}>
                <Graph block={b} onParam={(blockId, name, value) =>
                  dispatch({ t: 'GRAPH_PARAM_SET', blockId, name, value })} />
              </Card>
            )
          case 'playground':
            return (
              <Card key={b.id}>
                <Playground block={b} onResult={(blockId, conceptId, results, passedAll) =>
                  dispatch({ t: 'CODE_RESULT', blockId, conceptId, results: results as any, passedAll })} />
              </Card>
            )
        }
      })}
      <Mastery
        cards={Object.values(mastery.cards)}
        mastery={mastery.mastery}
        titles={concepts}
        now={Date.now()}
        onGrade={grade}
      />
    </Page>
  )
}
```

- [ ] **Step 3: Write the App shell with View Transitions**

```tsx
// frontend/src/ui/app/App.tsx
import { useEffect, useState } from 'react'
import styled from 'styled-components'
import { t } from '../system/theme'
import { GlobalStyle } from '../system/GlobalStyle'
import { useLessonStore } from '../lesson/useLessonStore'
import { LessonRenderer } from '../lesson/LessonRenderer'

const Header = styled.header`
  border-bottom: 1px solid ${t.color.line};
  padding: ${t.space(4)} ${t.space(5)};
  display: flex; align-items: center; gap: ${t.space(3)};
  font-weight: 600;
  .brand { font-size: ${t.type(2)}; }
  .muted { color: ${t.color.muted}; font-weight: 400; font-size: ${t.type(0)}; }
`

// Wrap a state change in a native View Transition when supported.
function withViewTransition(fn: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => void }
  if (doc.startViewTransition) doc.startViewTransition(fn)
  else fn()
}

export function App() {
  const [lessonId] = useState('rendering-path-1')
  const { lesson, mastery, dispatch, grade } = useLessonStore(lessonId)

  useEffect(() => {
    if (lesson) withViewTransition(() => {})
  }, [lesson])

  return (
    <>
      <GlobalStyle />
      <Header>
        <span className="brand">Praxis</span>
        <span className="muted">The Rendering Path</span>
      </Header>
      {lesson ? (
        <LessonRenderer lesson={lesson} mastery={mastery} dispatch={dispatch} grade={grade} />
      ) : (
        <p style={{ padding: 'var(--space-5)' }}>Loading…</p>
      )}
    </>
  )
}
```

- [ ] **Step 4: Type-check the whole app**

Run: `cd frontend && npx tsc -b`
Expected: no errors.

- [ ] **Step 5: Run the full unit suite**

Run: `cd frontend && npm test`
Expected: all tests pass (domain + state + data + ui primitives).

- [ ] **Step 6: Visual verification with the dev server**

Run: `cd frontend && npm run dev` (background). Then drive Chrome DevTools MCP:
1. `navigate_page` to `http://localhost:5173`.
2. `take_snapshot` — confirm the "Praxis / The Rendering Path" header and lesson title render.
3. `take_screenshot` — capture the full lesson.
4. Verify visually, per CLAUDE.md "visually verified before done":
   - Prose intro renders with heading + list.
   - Quiz: click B → green "Correct" callout appears.
   - Graph: a sine curve is drawn; dragging slider `a` re-plots; type a bad expr is not reachable from UI (static), so instead confirm the curve renders.
   - Playground: click **Run** → three test rows show pass/fail.
   - Mastery: "due today" count and mastery bars reflect the quiz/code answers.
5. `list_console_messages` — confirm no errors.

Record the screenshot path in the task notes. If any primitive misbehaves, STOP and fix before committing (per CLAUDE.md re-plan rule).

- [ ] **Step 7: Commit**

```bash
git add frontend/src/ui/lesson frontend/src/ui/app
git commit -m "feat(ui): LessonRenderer + store + App shell — full lesson runs end to end

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 20: Scala Play thin API + gateway adapter

A minimal Play app implementing the five routes from spec §8 over an in-memory store, plus a `playApi` gateway adapter on the frontend (behind a feature flag/env var, default off → memory mock stays the runtime default in phase 1).

**Files:**
- Create: `backend/build.sbt`, `backend/project/build.properties`, `backend/project/plugins.sbt`
- Create: `backend/conf/application.conf`, `backend/conf/routes`
- Create: `backend/app/models/Domain.scala`, `backend/app/store/MemoryStore.scala`
- Create: `backend/app/controllers/{LessonController,ProgressController,SrsController}.scala`
- Create: `frontend/src/data/playApi.ts`
- Test: `frontend/src/data/playApi.test.ts`

- [ ] **Step 1: Write Play build files**

`backend/project/build.properties`:
```
sbt.version=1.10.7
```
`backend/project/plugins.sbt`:
```scala
addSbtPlugin("org.playframework" % "sbt-plugin" % "3.0.6")
```
`backend/build.sbt`:
```scala
name := "praxis-api"
version := "0.1.0"
scalaVersion := "2.13.14"
lazy val root = (project in file(".")).enablePlugins(PlayScala)
libraryDependencies += guice
```

- [ ] **Step 2: Write config + routes + CORS**

`backend/conf/application.conf`:
```
play.http.secret.key = "dev-only-change-me"
play.filters.enabled += "play.filters.cors.CORSFilter"
play.filters.cors {
  allowedOrigins = ["http://localhost:5173"]
  allowedHttpMethods = ["GET", "POST", "OPTIONS"]
}
```
`backend/conf/routes`:
```
GET     /api/lessons          controllers.LessonController.list
GET     /api/lessons/:id      controllers.LessonController.get(id: String)
GET     /api/progress         controllers.ProgressController.list
POST    /api/progress         controllers.ProgressController.upsert
POST    /api/srs/review       controllers.SrsController.review
```

- [ ] **Step 3: Write the domain models + JSON formats**

`backend/app/models/Domain.scala`:
```scala
package models

import play.api.libs.json._

case class Choice(id: String, label: String)
case class ParamSpec(name: String, min: Double, max: Double, step: Double, init: Double)
case class TestCase(id: String, name: String, call: String, expected: JsValue)
case class Block(
  kind: String, id: String,
  md: Option[String] = None, conceptId: Option[String] = None,
  prompt: Option[String] = None, choices: Option[Seq[Choice]] = None,
  answer: Option[String] = None, explain: Option[String] = None,
  expr: Option[String] = None, params: Option[Seq[ParamSpec]] = None,
  domain: Option[Seq[Double]] = None, starter: Option[String] = None,
  tests: Option[Seq[TestCase]] = None, lang: Option[String] = None,
)
case class Lesson(id: String, title: String, blocks: Seq[Block], conceptIds: Seq[String])
case class Progress(lessonId: String, completedBlockIds: Seq[String], mastery: Map[String, Double])
case class Card(conceptId: String, due: Long, stability: Double, difficulty: Double, reps: Int, lastReview: Long)
case class ReviewReq(conceptId: String, grade: Int)

object Domain {
  implicit val choiceF: OFormat[Choice] = Json.format[Choice]
  implicit val paramF: OFormat[ParamSpec] = Json.format[ParamSpec]
  implicit val testF: OFormat[TestCase] = Json.format[TestCase]
  implicit val blockF: OFormat[Block] = Json.format[Block]
  implicit val lessonF: OFormat[Lesson] = Json.format[Lesson]
  implicit val progressF: OFormat[Progress] = Json.format[Progress]
  implicit val cardF: OFormat[Card] = Json.format[Card]
  implicit val reviewF: OFormat[ReviewReq] = Json.format[ReviewReq]
}
```

- [ ] **Step 4: Write the in-memory store with the FSRS mirror + seed**

`backend/app/store/MemoryStore.scala`:
```scala
package store

import models._
import play.api.libs.json.Json
import javax.inject.Singleton
import scala.collection.concurrent.TrieMap

@Singleton
class MemoryStore {
  private val DAY = 86400000L
  private val progress = TrieMap.empty[String, Progress]
  private val cards = TrieMap.empty[String, Card]

  val lessons: Seq[Lesson] = Seq(
    Lesson(
      id = "rendering-path-1",
      title = "The Rendering Path — Frames, Functions, Paths",
      conceptIds = Seq("frame-budget", "sampling", "pure-render"),
      blocks = Seq(
        Block(kind = "prose", id = "p-intro", md = Some("# The Rendering Path\n\nA screen at 60fps gives you a **16.7ms** budget per frame.")),
        Block(kind = "quiz", id = "q-budget", conceptId = Some("frame-budget"),
          prompt = Some("At 60fps, roughly how long is one frame?"),
          choices = Some(Seq(Choice("a", "1 ms"), Choice("b", "16 ms"), Choice("c", "100 ms"), Choice("d", "1 s"))),
          answer = Some("b"), explain = Some("1000ms / 60 ≈ 16.7ms.")),
        Block(kind = "graph", id = "g-sine", expr = Some("sin(x) + a"),
          params = Some(Seq(ParamSpec("a", -2, 2, 0.1, 0))), domain = Some(Seq(-6.283, 6.283))),
        Block(kind = "playground", id = "pg-sample", conceptId = Some("sampling"), lang = Some("js"),
          starter = Some("function sample(lo, hi, n) {\n  // your code here\n}\n__exports = { sample }"),
          tests = Some(Seq(
            TestCase("t1", "endpoints", "sample(0, 10, 2)", Json.arr(0, 10)),
            TestCase("t2", "midpoint", "sample(0, 10, 3)", Json.arr(0, 5, 10)),
            TestCase("t3", "count", "sample(0, 1, 5).length", Json.toJson(5)),
          ))),
      ),
    )
  )

  def listLessons: Seq[Lesson] = lessons
  def getLesson(id: String): Option[Lesson] = lessons.find(_.id == id)
  def listProgress: Seq[Progress] = progress.values.toSeq
  def upsertProgress(p: Progress): Unit = progress.update(p.lessonId, p)

  // FSRS mirror of frontend/src/domain/srs/fsrs.ts — keep the two in sync.
  def review(conceptId: String, grade: Int, now: Long): Card = {
    val prev = cards.getOrElse(conceptId, Card(conceptId, 0, 0, 5, 0, 0))
    val first = prev.reps == 0
    val ddelta = grade match { case 1 => 1.2; case 2 => 0.4; case 3 => 0.0; case _ => -0.6 }
    val difficulty = math.min(10, math.max(1, prev.difficulty + ddelta))
    val stability =
      if (grade == 1) math.max(0.5, prev.stability * 0.4)
      else if (first) grade match { case 2 => 0.6; case 3 => 1.2; case _ => 2.6 }
      else {
        val boost = grade match { case 2 => 1.1; case 3 => 1.5; case _ => 2.1 }
        val diffFactor = 1 + (10 - difficulty) / 18
        prev.stability * boost * diffFactor
      }
    val card = Card(conceptId, now + math.round(stability * DAY), stability, difficulty, prev.reps + 1, now)
    cards.update(conceptId, card)
    card
  }
}
```

- [ ] **Step 5: Write the controllers**

`backend/app/controllers/LessonController.scala`:
```scala
package controllers

import javax.inject._
import play.api.mvc._
import play.api.libs.json.Json
import store.MemoryStore
import models.Domain._

@Singleton
class LessonController @Inject() (cc: ControllerComponents, store: MemoryStore) extends AbstractController(cc) {
  def list = Action { Ok(Json.toJson(store.listLessons)) }
  def get(id: String) = Action {
    store.getLesson(id).map(l => Ok(Json.toJson(l))).getOrElse(NotFound)
  }
}
```
`backend/app/controllers/ProgressController.scala`:
```scala
package controllers

import javax.inject._
import play.api.mvc._
import play.api.libs.json.Json
import store.MemoryStore
import models._
import models.Domain._

@Singleton
class ProgressController @Inject() (cc: ControllerComponents, store: MemoryStore) extends AbstractController(cc) {
  def list = Action { Ok(Json.toJson(store.listProgress)) }
  def upsert = Action(parse.json) { req =>
    req.body.validate[Progress].fold(
      _ => BadRequest,
      p => { store.upsertProgress(p); Ok(Json.toJson(p)) },
    )
  }
}
```
`backend/app/controllers/SrsController.scala`:
```scala
package controllers

import javax.inject._
import play.api.mvc._
import play.api.libs.json.Json
import store.MemoryStore
import models._
import models.Domain._

@Singleton
class SrsController @Inject() (cc: ControllerComponents, store: MemoryStore) extends AbstractController(cc) {
  def review = Action(parse.json) { req =>
    req.body.validate[ReviewReq].fold(
      _ => BadRequest,
      r => Ok(Json.toJson(store.review(r.conceptId, r.grade, System.currentTimeMillis()))),
    )
  }
}
```

- [ ] **Step 6: Build the backend**

Run: `cd backend && sbt compile`
Expected: compiles. (If `sbt` is not installed, document the requirement and skip the run; the code must still be committed.)

- [ ] **Step 7: Write the frontend Play adapter**

```ts
// frontend/src/data/playApi.ts
import type { ContentGateway, ProgressGateway } from './gateways'
import type { Lesson, Progress, Card, Grade } from '../domain/lesson/types'

const BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:9000'

export function createPlayContentGateway(base = BASE): ContentGateway {
  return {
    async listLessons() { return (await fetch(`${base}/api/lessons`)).json() as Promise<Lesson[]> },
    async getLesson(id) {
      const res = await fetch(`${base}/api/lessons/${id}`)
      return res.ok ? ((await res.json()) as Lesson) : null
    },
  }
}

export function createPlayProgressGateway(base = BASE): ProgressGateway {
  return {
    async loadProgress() { return (await fetch(`${base}/api/progress`)).json() as Promise<Progress[]> },
    async saveProgress(p) {
      await fetch(`${base}/api/progress`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(p),
      })
    },
    async loadCards() { return [] }, // phase 1: cards live client-side until reviewed
    async reviewCard(conceptId: string, grade: Grade) {
      const res = await fetch(`${base}/api/srs/review`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ conceptId, grade }),
      })
      return (await res.json()) as Card
    },
  }
}
```

- [ ] **Step 8: Write a contract test for the adapter (fetch mocked)**

```ts
// frontend/src/data/playApi.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPlayContentGateway, createPlayProgressGateway } from './playApi'

beforeEach(() => { vi.restoreAllMocks() })

describe('playApi gateway', () => {
  it('lists lessons from the API', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => [{ id: 'L1' }] }) as any))
    const g = createPlayContentGateway('http://x')
    expect(await g.listLessons()).toEqual([{ id: 'L1' }])
  })

  it('returns null for a missing lesson (404)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false }) as any))
    const g = createPlayContentGateway('http://x')
    expect(await g.getLesson('nope')).toBeNull()
  })

  it('posts a review and returns the updated card', async () => {
    const card = { conceptId: 'c', due: 1, stability: 1, difficulty: 5, reps: 1, lastReview: 0 }
    const f = vi.fn(async () => ({ ok: true, json: async () => card }) as any)
    vi.stubGlobal('fetch', f)
    const g = createPlayProgressGateway('http://x')
    expect(await g.reviewCard('c', 3, 0)).toEqual(card)
    expect(f).toHaveBeenCalledWith('http://x/api/srs/review', expect.objectContaining({ method: 'POST' }))
  })
})
```

- [ ] **Step 9: Run the adapter test**

Run: `cd frontend && npm test -- src/data/playApi.test.ts`
Expected: 3 passed.

- [ ] **Step 10: Commit**

```bash
git add backend frontend/src/data/playApi.ts frontend/src/data/playApi.test.ts
git commit -m "feat(backend): Scala Play thin JSON API + frontend Play gateway adapter

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Task 21: E2E happy path (Playwright) + final verification

**Files:**
- Create: `frontend/playwright.config.ts`
- Create: `frontend/e2e/happy-path.spec.ts`
- Modify: `frontend/package.json` (add `e2e` script + Playwright dep)

- [ ] **Step 1: Install Playwright**

```bash
cd frontend
npm install -D @playwright/test
npx playwright install chromium
```

- [ ] **Step 2: Write the Playwright config**

```ts
// frontend/playwright.config.ts
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://localhost:5173' },
  webServer: { command: 'npm run dev', port: 5173, reuseExistingServer: true },
})
```

- [ ] **Step 3: Add the e2e script to `package.json`**

In `"scripts"`: `"e2e": "playwright test"`.

- [ ] **Step 4: Write the happy-path spec**

```ts
// frontend/e2e/happy-path.spec.ts
import { test, expect } from '@playwright/test'

test('open lesson → answer quiz → drag graph → run code → see mastery', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Praxis')).toBeVisible()
  await expect(page.getByRole('heading', { name: /The Rendering Path/i })).toBeVisible()

  // Quiz: pick the correct answer → green feedback
  await page.getByRole('button', { name: '16 ms' }).click()
  await expect(page.getByText(/Correct/i)).toBeVisible()

  // Graph: a path is drawn
  await expect(page.locator('svg path[d]')).toHaveCount(1)
  // drag slider a
  const slider = page.getByRole('slider', { name: 'a' })
  await slider.focus()
  await slider.press('ArrowRight')
  await slider.press('ArrowRight')

  // Playground: Run → at least one pass row OR fail row appears (starter is empty → fails, which is fine)
  await page.getByRole('button', { name: /^Run/ }).click()
  await expect(page.getByText(/pass|fail|error/i).first()).toBeVisible()

  // Mastery: due count visible and a mastery bar moved after the correct quiz
  await expect(page.getByText(/due today/i)).toBeVisible()
})
```

- [ ] **Step 5: Run the E2E**

Run: `cd frontend && npm run e2e`
Expected: 1 passed. (If it fails, inspect the trace, fix the UI or selector, re-run — do not weaken the assertion to force a pass.)

- [ ] **Step 6: Run the full unit suite once more + type-check**

Run: `cd frontend && npm test && npx tsc -b`
Expected: all green, no type errors.

- [ ] **Step 7: Commit**

```bash
git add frontend/playwright.config.ts frontend/e2e frontend/package.json frontend/package-lock.json
git commit -m "test(e2e): happy-path Playwright flow across all five primitives

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

- [ ] **Step 8: Finish the branch**

Use the `superpowers:finishing-a-development-branch` skill to choose merge / PR / cleanup.

---

## Self-Review (run by plan author)

**1. Spec coverage:**
- §3 five-layer architecture + dependency rule → Tasks 1–12 (domain), 7–11 (state), 12/20 (data), directory layout matches §3. ✓
- §4 domain model (Lesson/Block/Concept/Card/Progress, SRS injected `now`, expr parse/evaluate, testkit worker) → Tasks 1, 2, 3–5, 6. ✓
- §5 event catalog + React transitions + View Transitions → Task 7 (events), `useDeferredValue` in Graph (17), `useTransition` in Playground (18), `startViewTransition` in App (19). ✓
- §6 five primitives with acceptance criteria → Prose (15), Quiz (16), Graph (17), Playground + Mastery (18); each test encodes the spec's accept/edge bullets. ✓
- §7 design system (tokens.css, styled-components reading vars, UnoCSS from tokens, native form controls) → Tasks 13, 14. ✓
- §8 Play API (5 routes, in-memory, CORS) → Task 20. ✓
- §9 storage/sync (optimistic, gateway swap) → optimistic UI via `useOptimistic`-style instant `setState` + background gateway flush in Task 19; Play swap via env in Task 20. Note: IndexedDB persistence is the one spec item intentionally deferred within phase 1 — see Gap below.
- §10 testing (domain unit, reducer tests, component tests, visual verify, E2E) → throughout; visual verify in Task 19 Step 6; E2E in Task 21. ✓
- §11 build order → tasks follow it 1:1. ✓

**Gap noted:** Spec §9 lists IndexedDB local-first storage. To keep phase 1 demoable and avoid async-storage complexity in the first cut, persistence uses the in-memory gateway (survives within a session, not across reloads). This is a deliberate scope trim, flagged here rather than hidden. If cross-reload persistence is required in phase 1, add a Task 12.5: an `indexedDbProgressGateway` implementing `ProgressGateway` (idb-keyval), swapped in `useLessonStore`. Recommend confirming with the user at execution start.

**2. Placeholder scan:** No "TBD"/"add error handling"/"similar to Task N" — every code step shows complete code. The only forward reference (`main.tsx` → `App` in Task 13 Step 6) is explicitly called out with the reason and the deferral of `npm run dev` to Task 19. ✓

**3. Type consistency:** `Event` union (Task 7) is used identically across all machines and primitives. `runCode(src, tests, opts)` signature (Task 6) matches its call in Playground (18). `samplePath(expr, params, domain, steps, box)` (17) consistent between pure test and component. `review(card, grade, now)` consistent in fsrs (2), masteryMachine (11), memoryMock (12), and the Scala mirror (20). Gateway interface method names (`listLessons`/`getLesson`/`loadProgress`/`saveProgress`/`loadCards`/`reviewCard`) identical across `gateways.ts`, `memoryMock.ts`, and `playApi.ts`. ✓
