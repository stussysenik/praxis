// frontend/src/ui/primitives/plot.ts
// Pure: expression + params + domain → SVG path. No React, fully testable.
import { compileFn, ExprError } from '../../domain/expr'

export type Box = { w: number; h: number }
export type PlotResult = { path: string; error: string | null }

export function samplePath(
  expr: string,
  params: Record<string, number>,
  domain: [number, number],
  steps: number,
  box: Box,
): PlotResult {
  let fn: (x: number, p?: Record<string, number>) => number
  try {
    fn = compileFn(expr)
  } catch (e) {
    return { path: '', error: e instanceof ExprError ? e.message : 'parse error' }
  }
  const [lo, hi] = domain
  // first pass: collect all samples (finite or not)
  const xs: number[] = []
  const ys: number[] = []
  for (let i = 0; i <= steps; i++) {
    const x = lo + ((hi - lo) * i) / steps
    let y: number
    try { y = fn(x, params) } catch { y = NaN }
    xs.push(x)
    ys.push(y)
  }
  const finite = ys.filter((y) => Number.isFinite(y))
  if (finite.length === 0) return { path: '', error: null }
  const yMin = Math.min(...finite)
  const yMax = Math.max(...finite)
  const yPad = (yMax - yMin) * 0.1 || 1
  const yRange = (yMax + yPad) - (yMin - yPad)
  // Jump threshold: if consecutive finite y values change by more than 50% of the
  // display range, assume a vertical asymptote and break the path.
  const jumpThreshold = yRange * 0.5
  const toX = (x: number) => ((x - lo) / (hi - lo)) * box.w
  const toY = (y: number) => box.h - ((y - (yMin - yPad)) / yRange) * box.h

  let d = ''
  let pen = false // whether we're mid-stroke
  let prevY: number | null = null
  for (let i = 0; i <= steps; i++) {
    const y = ys[i]
    if (!Number.isFinite(y)) {
      pen = false
      prevY = null
      continue
    }
    // Discontinuity detection: large jump between consecutive finite samples
    if (pen && prevY !== null && Math.abs(y - prevY) > jumpThreshold) {
      pen = false
    }
    const cmd = pen ? 'L' : 'M'
    d += `${cmd}${toX(xs[i]).toFixed(2)},${toY(y).toFixed(2)} `
    pen = true
    prevY = y
  }
  return { path: d.trim(), error: null }
}
