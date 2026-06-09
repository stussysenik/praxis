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
