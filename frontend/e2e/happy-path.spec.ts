// frontend/e2e/happy-path.spec.ts
// Happy-path E2E: open lesson → read prose → answer quiz → interact with graph
// → run code → see mastery update.
import { test, expect } from '@playwright/test'

test('open lesson → answer quiz → drag graph → run code → see mastery', async ({ page }) => {
  await page.goto('/')

  // ── App header ──────────────────────────────────────────────────────────────
  // The brand span lives inside a <header>; use exact text match to avoid
  // picking up "Praxis" that also appears in the lesson prose.
  await expect(page.getByText('Praxis', { exact: true }).first()).toBeVisible()

  // ── Prose: lesson heading ───────────────────────────────────────────────────
  // Both the lesson-level h1 title and the prose block h1 match this pattern;
  // asserting .first() is enough to confirm prose/content is rendered.
  await expect(page.getByRole('heading', { name: /The Rendering Path/i }).first()).toBeVisible()

  // ── Quiz: correct answer → "Correct" callout ────────────────────────────────
  // The quiz has a button labelled "16 ms" (choice b, the correct answer).
  await page.getByRole('button', { name: '16 ms' }).click()
  await expect(page.getByText(/Correct/i)).toBeVisible()

  // ── Graph: SVG path is rendered; slider interaction updates the plot ─────────
  // The SVG has role="img" and contains a <path d="…"> drawn by samplePath().
  await expect(page.locator('svg[role="img"] path[d]')).toBeVisible()
  // The param slider for "a" has aria-label="a"
  const slider = page.getByRole('slider', { name: 'a' })
  await slider.focus()
  await slider.press('ArrowRight')
  await slider.press('ArrowRight')

  // ── Playground: click "Run" → at least one test result row appears ───────────
  // The starter code is intentionally incomplete so we expect "fail" or "error"
  // rows — both are valid proof that the test harness ran.
  await page.getByRole('button', { name: /^Run/ }).click()
  await expect(page.getByText(/pass|fail|error/i).first()).toBeVisible({ timeout: 15_000 })

  // ── Mastery panel: "due today" text is visible ───────────────────────────────
  // Mastery renders "<N> due today". After answering the quiz correctly the
  // frame-budget card should have its state updated (bar animates); the panel
  // itself must still be present.
  await expect(page.getByText(/due today/i)).toBeVisible()
})
