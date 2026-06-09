# Praxis — Essentialist Learning Platform (Design Spec)

**Date:** 2026-06-09
**Status:** Draft — awaiting user review
**Working name:** Praxis _(decision — changeable)_
**Seed curriculum:** "The Rendering Path" — a front-end & rendering engineering course _(decision — changeable)_

---

## 1. Context

Fresh Vite + React 19 + TypeScript scaffold in `frontend/`, empty `backend/`. Goal: one
**essentialist** learning platform that distills the *essence* of six products
(execute.program, Khan Academy, Brilliant, Desmos, freeCodeCamp, Scrimba) into a single clean,
light, functional UI — **not** six clones. The engineering focus is **rendering and front-end
engineering**. The platform dogfoods itself: it teaches the very techniques used to build it.

### Stack (user-mandated)

- **React 19** + TypeScript + Vite (frontend SPA)
- **styled-components** — component layer + theming (reads design tokens from native CSS vars)
- **UnoCSS** with **attributify** + **Tachyons-style utilities** — zero-runtime layout utilities only
- **Native CSS** — design-system substrate: custom properties (tokens), transitions/animations,
  **View Transitions API**, `:has()`, container queries, native form controls
- **React Transitions** — `useTransition`, `useDeferredValue`, `useOptimistic` for non-blocking state
- **Scala Play Framework** — thin JSON API + durable sync target

### Design language

Light theme only. Essentialist / functional: generous whitespace, one type scale, one accent
color, no gamified noise, no bloat. Linear/Stripe-clean, not carnival.

---

## 2. Goals / Non-Goals

### Goals
- A working, visually-verified product: a learner opens a lesson, reads, interacts with primitives,
  answers quizzes, runs code, manipulates a graph, and sees mastery/SRS progress persist.
- Strict clean architecture: pure framework-free **domain core**, explicit **event-driven state**,
  thin adapters. Each unit independently testable.
- Five lean interactive primitives, each the distilled essence of a product.
- A design system built on native CSS variables that styled-components + UnoCSS consume.

### Non-Goals (phase 1)
- `<Scrim>` (Scrimba-style recorded interactive screencasts) — deferred to phase 2 (most complex).
- Auth/accounts, social features, payments, content authoring UI, mobile-native.
- Dark theme. Multi-language. Video hosting.

---

## 3. Architecture — Five Layers (Presentation / State / Domain / Data / Storage·Sync)

```mermaid
flowchart TD
    subgraph Presentation["Presentation — React 19 + styled-components + UnoCSS"]
        UI[LessonRenderer + 5 primitives]
    end
    subgraph StateL["State — explicit event machines"]
        SM[Typed events -> reducers / state machines]
    end
    subgraph Domain["Domain core — pure TS, framework-free"]
        D[Lesson model · SRS/FSRS · expr parser · test runner]
    end
    subgraph Data["Data — adapters"]
        API[Play JSON API client · in-memory mock]
    end
    subgraph Storage["Storage / Sync"]
        LS[IndexedDB local-first] --> SYNC[sync to Play backend]
    end
    UI -->|dispatch events| SM
    SM -->|call| D
    SM -->|persist| API
    API --> Storage
    Storage -.->|hydrate| SM
    D -.->|pure types| UI
```

### Dependency rule (strict SRP / clean architecture)
Dependencies point **inward only**: `Presentation → State → Domain`. Domain depends on nothing.
Data/Storage are plugged into State via interfaces (`ProgressGateway`, `ContentGateway`), so the
app runs against an **in-memory mock** with zero backend, and the Play API is a drop-in adapter.

### Directory layout (`frontend/src`)
```
domain/            # pure TS — no React, no styled-components
  lesson/          # Lesson, Block, content model + types
  srs/             # FSRS scheduler (pure functions)
  expr/            # math expression lexer→parser→evaluator (for <Graph>)
  testkit/         # code test-runner harness (pure, runs in worker)
state/             # event machines (reducers), one per primitive + app shell
  events.ts        # the typed event catalog (single source of truth)
  machines/        # quizMachine, graphMachine, playgroundMachine, masteryMachine, lessonMachine
data/              # gateways (interfaces) + adapters (playApi, memoryMock, indexedDb)
ui/
  system/          # design tokens (CSS vars), ThemeProvider, primitives (Button, Field, Stack)
  primitives/      # <Prose> <Quiz> <Graph> <Playground> <Mastery>
  lesson/          # LessonRenderer, block dispatch
  app/             # routes, shell, View Transitions wiring
```

---

## 4. Domain Model (pure core)

```ts
type Lesson   = { id: string; title: string; blocks: Block[]; conceptIds: string[] }
type Block =
  | { kind: 'prose';      id: string; md: string }
  | { kind: 'quiz';       id: string; conceptId: string; prompt: string; choices: Choice[]; answer: string; explain: string }
  | { kind: 'graph';      id: string; expr: string; params: ParamSpec[]; domain: [number, number] }
  | { kind: 'playground'; id: string; starter: string; tests: TestCase[]; lang: 'js' }
type Concept  = { id: string; title: string; prereqIds: string[] }
type Card     = { conceptId: string; due: number; stability: number; difficulty: number; reps: number }  // FSRS
type Progress = { lessonId: string; completedBlockIds: string[]; mastery: Record<string, number> }
```

- **SRS:** FSRS-style pure scheduler `review(card, grade, now) → card`. No clock inside domain — `now`
  is injected (testable, and respects the harness rule that `Date.now()` is side-effected at edges).
- **expr:** `parse(src) → AST`, `evaluate(ast, scope) → number`. Used by `<Graph>` to plot.
- **testkit:** `run(userCode, tests) → TestResult[]` — executes inside a Web Worker sandbox.

---

## 5. State — Explicit Events ("in control of state in time")

No scattered `useState` for domain logic. Every primitive is a **state machine**: typed event →
reducer → new state. Presentation dispatches; it never mutates domain state directly.

### Event catalog (excerpt)
```ts
type Event =
  | { t: 'LESSON_OPENED';   lessonId: string }
  | { t: 'BLOCK_VIEWED';    blockId: string }
  | { t: 'QUIZ_ANSWERED';   blockId: string; choice: string }
  | { t: 'GRAPH_PARAM_SET'; blockId: string; name: string; value: number }
  | { t: 'CODE_EDITED';     blockId: string; src: string }
  | { t: 'CODE_RAN';        blockId: string }
  | { t: 'CODE_RESULT';     blockId: string; results: TestResult[] }
  | { t: 'CARD_REVIEWED';   conceptId: string; grade: 1|2|3|4 }
```

- **React 19 transitions:** expensive, non-urgent updates wrapped in `startTransition` /
  `useDeferredValue` (graph recompute on drag, test-run results) so input stays responsive.
  `useOptimistic` for progress/mastery — UI updates instantly, sync reconciles.
- **View Transitions API:** lesson→lesson and route changes wrapped in `document.startViewTransition`
  for native cross-fade/morph, no animation library.

---

## 6. The Five Primitives (essentialist specs)

Each: **input** (block data) → **events** → **render**. Each has explicit acceptance criteria.

### 6.1 `<Prose>` — (Khan / execute.program)
Renders typed prose blocks (safe subset of markdown: headings, paragraphs, inline code, code
fences, lists, callouts). No raw HTML injection. Fires `BLOCK_VIEWED` on intersection.
**Accept:** renders the markdown subset correctly; emits view event once when scrolled into view.

### 6.2 `<Quiz>` — (Brilliant / execute.program)
MCQ or short-input. On answer: `QUIZ_ANSWERED` → immediate correct/incorrect feedback + explanation,
updates the concept's mastery and schedules an SRS card.
**Edge:** no double-submit; keyboard-navigable; correct answer reveal after attempt.
**Accept:** right/wrong feedback shows; mastery for `conceptId` moves; SRS card created/updated.

### 6.3 `<Graph>` — (Desmos / Brilliant) — the rendering star
Parses `expr` via domain `expr` parser, samples over `domain`, renders an SVG path. One or more
live param sliders (`a`, `b`…) → `GRAPH_PARAM_SET` → re-evaluate → re-plot. Drag is wrapped in a
transition so dragging stays at 60fps; recompute is deferred.
**Edge:** invalid expression → inline error, no crash; division-by-zero/NaN samples skipped (path
breaks cleanly); domain clamped.
**Accept:** `y=sin(x)+a` plots; dragging `a` re-plots smoothly; bad expr shows error not white screen.

### 6.4 `<Playground>` — (freeCodeCamp / Scrimba-lite)
CodeMirror 6 editor (light theme), `starter` code, **Run** executes user code + `tests` inside a
**Web Worker** sandbox (no main-thread blocking, no `eval` on main thread), renders pass/fail per
test. `CODE_EDITED` (debounced) → `CODE_RAN` → worker → `CODE_RESULT`.
**Edge:** infinite loop → worker terminated on timeout; runtime error surfaced as a failing test,
not a crash; worker is recreated per run for isolation.
**Accept:** edit + Run shows green/red per test; an infinite loop is killed within the timeout and
reported; results render without freezing the UI.

### 6.5 `<Mastery>` — (Khan + SRS spine)
A review panel: due cards from the FSRS scheduler, mastery bars per concept, "X due today." Grading
a card → `CARD_REVIEWED` → scheduler advances `due`. Mastery bar = function of stability/reps.
**Accept:** answering quizzes feeds due cards; reviewing advances the schedule; mastery reflects it.

---

## 7. Design System (native-CSS substrate)

Single source of truth = **CSS custom properties** in `ui/system/tokens.css`:
```css
:root {
  --space-1..8;  --radius;  --type-0..5 (modular scale);
  --color-bg; --color-surface; --color-ink; --color-muted; --color-line; --accent;
  --ease-standard: cubic-bezier(.2,0,0,1); --dur-fast: 120ms; --dur: 200ms;
}
```
- **styled-components** components reference `var(--…)` (or a thin theme object mirroring them) — they
  never hardcode values. One light theme; no dark variant.
- **UnoCSS attributify + Tachyons utilities** for layout in markup (`<div flex items-center gap-3>`),
  zero runtime. UnoCSS theme is generated *from* the same CSS vars so the two systems can't drift.
- **Native CSS** for transitions/hover/focus states and the **View Transitions** route morph.
- **Native form controls** (`<form>`, `<input>`, native validation, `:user-invalid`) styled minimally
  for the clean "form feel." No form library.

---

## 8. Backend — Scala Play (thin JSON API)

Local-first: the app fully runs against an **in-memory/IndexedDB mock** with no backend. Play is the
durable sync target, swapped in via the `ProgressGateway` / `ContentGateway` interfaces.

| Method | Route | Body / Returns |
|---|---|---|
| GET  | `/api/lessons`        | `Lesson[]` (seed curriculum) |
| GET  | `/api/lessons/:id`    | `Lesson` |
| GET  | `/api/progress`       | `Progress[]` |
| POST | `/api/progress`       | upsert `Progress` |
| POST | `/api/srs/review`     | `{conceptId, grade}` → updated `Card` |

Phase-1 Play scope: in-memory store (or a single embedded H2/JSON file), CORS for the Vite dev
server, JSON (de)serialization. No DB migrations, no auth in phase 1.

---

## 9. Storage / Sync

- **IndexedDB** local-first store for `Progress` + `Card[]` — instant, offline-capable.
- **Sync:** `useOptimistic` updates UI immediately; a background flush POSTs to Play; last-write-wins
  per record in phase 1 (no CRDT — YAGNI). Conflict policy documented, not over-engineered.

---

## 10. Testing Strategy

- **Domain core:** unit tests, 100% of `srs`, `expr`, `testkit` (pure → trivial to test). TDD.
- **State machines:** reducer tests — given state + event → expected state. No React needed.
- **Primitives:** component tests (Vitest + Testing Library) for the acceptance criteria above.
- **Visual verification:** run dev server, verify each primitive in-browser (Chrome DevTools MCP),
  screenshot the lesson with all five primitives live. Per CLAUDE.md: visually verified before "done."
- **E2E (phase 1 light):** one happy-path Playwright flow — open lesson → answer quiz → drag graph →
  run code → see mastery update.

---

## 11. Build Order (incremental, each step demoable)

1. **Foundation:** tokens.css + design system primitives (Button/Field/Stack), ThemeProvider,
   UnoCSS config wired to tokens, app shell + View Transitions routing.
2. **Domain core (TDD):** lesson model, FSRS scheduler, expr parser, testkit. Pure, fully tested.
3. **State layer:** event catalog + machines + gateways + in-memory mock. Reducer tests.
4. **Primitives, one at a time:** `<Prose>` → `<Quiz>` → `<Mastery>` → `<Graph>` → `<Playground>`.
   Visually verify each as it lands.
5. **LessonRenderer + seed lesson** wiring all five into one "Rendering Path" lesson.
6. **Scala Play thin API** + IndexedDB + optimistic sync; swap mock → Play.
7. **E2E happy path + polish pass.**

Phase 2 (separate cycle): `<Scrim>`, more curriculum, auth, knowledge-map navigation.

---

## 12. Open Decisions (confirm at review)

1. **Name** "Praxis" — keep or change?
2. **Seed curriculum** "The Rendering Path" (front-end/rendering engineering, dogfooded) — agree?
3. **UnoCSS Tachyons utilities:** use `@unocss/preset-wind` + attributify with Tachyons-style class
   names, generated from tokens — acceptable, or do you want literal upstream Tachyons CSS imported?
4. **Editor:** CodeMirror 6 for `<Playground>` — OK (vs. Monaco, which is heavier — rejected for "no bloat")?
5. **Scrim deferred to phase 2** — agree it's out of phase-1 scope?
```
