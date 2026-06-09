// frontend/src/ui/primitives/markdown.ts
// Tiny safe markdown subset → AST. No raw HTML — text is rendered as React
// children (auto-escaped), so injection is impossible by construction.
export type CalloutTone = 'info' | 'ok' | 'bad'

export type MdNode =
  | { type: 'heading'; level: number; text: string }
  | { type: 'p'; text: string }
  | { type: 'code'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'callout'; tone: CalloutTone; text: string }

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
    // callout — one or more consecutive `> ` blockquote lines.
    // Tone is encoded in a leading `[!NOTE]`, `[!OK]`, or `[!BAD]` marker on
    // the first blockquote line; plain `> text` defaults to 'info'.
    // Examples:
    //   > A plain info callout
    //   > [!OK] Success — all tests passed
    //   > [!BAD] Watch out for this footgun
    if (/^>\s/.test(line) || line === '>') {
      const buf: string[] = []
      while (i < lines.length && (/^>\s/.test(lines[i]) || lines[i] === '>')) {
        buf.push(lines[i].replace(/^>\s?/, ''))
        i++
      }
      const full = buf.join(' ').trim()
      const toneMatch = /^\[!(NOTE|INFO|OK|BAD)\]\s*/i.exec(full)
      let tone: CalloutTone = 'info'
      let text = full
      if (toneMatch) {
        const marker = toneMatch[1].toUpperCase()
        if (marker === 'OK') tone = 'ok'
        else if (marker === 'BAD') tone = 'bad'
        text = full.slice(toneMatch[0].length)
      }
      out.push({ type: 'callout', tone, text })
      continue
    }
    // paragraph (gather until blank)
    const buf: string[] = []
    while (i < lines.length && lines[i].trim() !== '' && !lines[i].startsWith('```') &&
      !/^(#{1,6})\s/.test(lines[i]) && !/^[-*]\s/.test(lines[i]) &&
      !/^>\s/.test(lines[i]) && lines[i] !== '>') {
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
