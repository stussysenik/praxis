// frontend/src/ui/app/App.tsx
import { useEffect, useState } from 'react'
import styled from 'styled-components'
import { t } from '../system/theme'
import { GlobalStyle } from '../system/GlobalStyle'
import { Callout } from '../system/primitives'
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
  const { lesson, mastery, nowMs, error, dispatch, grade } = useLessonStore(lessonId)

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
      {error ? (
        <div style={{ padding: 'var(--space-5)' }}>
          <Callout $tone="bad">
            <strong>Could not load lesson.</strong> {error}
          </Callout>
        </div>
      ) : lesson ? (
        <LessonRenderer lesson={lesson} mastery={mastery} nowMs={nowMs} dispatch={dispatch} grade={grade} />
      ) : (
        <p style={{ padding: 'var(--space-5)' }}>Loading…</p>
      )}
    </>
  )
}
