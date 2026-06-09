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
