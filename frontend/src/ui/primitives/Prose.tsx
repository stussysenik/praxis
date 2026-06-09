// frontend/src/ui/primitives/Prose.tsx
import { useEffect, useRef } from 'react'
import styled from 'styled-components'
import { t } from '../system/theme'
import { Callout } from '../system/primitives'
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
          case 'callout': return <Callout key={i} $tone={n.tone}><Inline text={n.text} /></Callout>
        }
      })}
    </Wrap>
  )
}
