# Praxis — Frontend

Essentialist learning platform. The seed course is **"The Rendering Path"** — a
short lesson that teaches the 16 ms frame budget, sampling, and pure render
functions through prose, quizzes, interactive graphs, a live code playground,
and spaced-repetition flashcards (FSRS).

## Architecture

```
Presentation  →  State  →  Domain
   (React)      (machines)  (pure logic + types)
                    ↕
               Gateway seam
               (memoryMock default | Scala Play via VITE_API_BASE)
```

| Layer | Path | Role |
|-------|------|------|
| Presentation | `src/ui/` | React components, styled-components design system |
| State | `src/state/` | Pure reducer machines (`lessonMachine`, `masteryMachine`) |
| Domain | `src/domain/` | Types, SRS (FSRS), testkit runner |
| Data | `src/data/` | Gateway interfaces + adapters (`memoryMock`, `playApi`) |

**Gateway seam**: `useLessonStore` wires the gateway at the React boundary.
By default it uses `createMemoryContentGateway` / `createMemoryProgressGateway`
(in-memory, no server required). Set `VITE_API_BASE=http://localhost:9000` to
switch to the Scala Play backend adapter (`src/data/playApi.ts`).

## Design system primitives

`src/ui/primitives/` — five thin, tested components:

- **Prose** — renders Markdown with callout support (`> [!OK]`, `> [!BAD]`)
- **Quiz** — multiple-choice block with correct/incorrect feedback
- **Graph** — interactive parametric canvas plot
- **Playground** — CodeMirror 6 editor + live test runner (Web Worker sandbox)
- **Mastery** — FSRS due-card panel with Again / Good / Easy grading buttons

## Commands

```bash
npm run dev      # Vite dev server (http://localhost:5173)
npm test         # Vitest unit + component tests
npm run e2e      # Playwright end-to-end tests
npm run build    # Production build → dist/
npm run lint     # ESLint
```
