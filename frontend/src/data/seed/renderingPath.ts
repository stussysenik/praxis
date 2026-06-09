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
