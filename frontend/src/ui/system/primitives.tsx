// frontend/src/ui/system/primitives.tsx
import styled, { css } from 'styled-components'
import { t } from './theme'

export const Stack = styled.div<{ $gap?: 1 | 2 | 3 | 4 | 5 | 6; $row?: boolean }>`
  display: flex;
  flex-direction: ${(p) => (p.$row ? 'row' : 'column')};
  gap: ${(p) => t.space(p.$gap ?? 3)};
`

export const Card = styled.section`
  background: ${t.color.bg};
  border: 1px solid ${t.color.line};
  border-radius: ${t.radius};
  padding: ${t.space(5)};
`

export const Button = styled.button<{ $variant?: 'solid' | 'ghost' }>`
  appearance: none;
  font: inherit;
  font-size: ${t.type(1)};
  border-radius: ${t.radiusSm};
  padding: ${t.space(2)} ${t.space(4)};
  cursor: pointer;
  transition: background ${t.durFast} ${t.ease}, opacity ${t.durFast} ${t.ease};
  ${(p) =>
    p.$variant === 'ghost'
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

export const Callout = styled.div<{ $tone?: 'info' | 'ok' | 'bad' }>`
  border-left: 3px solid
    ${(p) => (p.$tone === 'ok' ? t.color.ok : p.$tone === 'bad' ? t.color.bad : t.color.accent)};
  background: ${t.color.surface};
  padding: ${t.space(3)} ${t.space(4)};
  border-radius: ${t.radiusSm};
  color: ${t.color.ink};
`
