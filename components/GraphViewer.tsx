'use client'
import { useEffect, useRef, useState } from 'react'
import type { GEdge, GNode } from '@/lib/pcb-logic'

export const MODULE_COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#a855f7', '#ec4899', '#14b8a6']
type P = { nodes: GNode[]; edges: GEdge[]; groups?: Record<string, number> }
type N = GNode & { x: number; y: number; vx: number; vy: number }

/** Силовая раскладка: расстояния масштабируются от числа вершин, чтобы схема не слипалась */
function force(n: N[], edges: GEdge[]) {
  const k = 70 + Math.sqrt(n.length) * 14
  n.forEach((v, i) => {
    const a = (i / n.length) * Math.PI * 2, r = k * Math.sqrt(n.length) * 0.5
    v.x = Math.cos(a) * r; v.y = Math.sin(a) * r
  })
  for (let it = 0; it < 500; it++) {
    const t = 1 - it / 500
    n.forEach(v => { v.vx = 0; v.vy = 0 })
    for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) {
      const a = n[i], b = n[j]
      let dx = a.x - b.x, dy = a.y - b.y
      const d = Math.hypot(dx, dy) || 0.1, f = (k * k) / d
      dx /= d; dy /= d
      a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f
    }
    for (const e of edges) {
      const a = n[e.a], b = n[e.b]
      let dx = a.x - b.x, dy = a.y - b.y
      const d = Math.hypot(dx, dy) || 0.1, f = (d * d) / k
      dx /= d; dy /= d
      a.vx -= dx * f; a.vy -= dy * f; b.vx += dx * f; b.vy += dy * f
    }
    for (const v of n) {
      v.vx -= v.x * 0.04; v.vy -= v.y * 0.04
      const d = Math.hypot(v.vx, v.vy) || 1, m = Math.min(d, 25 * t + 1)
      v.x += (v.vx / d) * m; v.y += (v.vy / d) * m
    }
  }
}

export default function GraphViewer({ nodes, edges, groups }: P) {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null)
  const S = useRef({ n: [] as N[], e: [] as GEdge[], x: 0, y: 0, k: 1, hover: -1, drag: -1, pan: false, lx: 0, ly: 0 })
  const props = useRef({ edges, groups })
  props.current = { edges, groups }
  const [hint, setHint] = useState(true)

  const draw = () => {
    const c = cv.current!, s = S.current, ctx = c.getContext('2d')!, dpr = devicePixelRatio || 1
    const W = c.clientWidth, H = c.clientHeight, { groups } = props.current, edges = s.e
    c.width = W * dpr; c.height = H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const st = getComputedStyle(c), txt = st.color, bg = st.backgroundColor
    ctx.setTransform(dpr * s.k, 0, 0, dpr * s.k, dpr * s.x, dpr * s.y)
    const nb = new Set<number>()
    if (s.hover >= 0) { nb.add(s.hover); edges.forEach(e => { if (e.a === s.hover) nb.add(e.b); if (e.b === s.hover) nb.add(e.a) }) }
    const dim = (i: number) => s.hover >= 0 && !nb.has(i)
    const grp = (i: number) => groups?.[s.n[i].label]
    const px = 1 / s.k
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
    const label = (t: string, x: number, y: number, size: number, bold = false, col = txt) => {
      ctx.font = `${bold ? '700 ' : ''}${size * px}px system-ui,sans-serif`
      ctx.lineWidth = 3.5 * px; ctx.strokeStyle = bg; ctx.strokeText(t, x, y)
      ctx.fillStyle = col; ctx.fillText(t, x, y)
    }
    for (const e of edges) {
      const a = s.n[e.a], b = s.n[e.b], act = s.hover >= 0 && (e.a === s.hover || e.b === s.hover)
      let col = 'rgba(148,163,184,.55)', dash: number[] = []
      if (a.type === 'E' && b.type === 'E' && groups) {
        if (grp(e.a) === grp(e.b)) col = '#22c55e'; else { col = '#ef4444'; dash = [7 * px, 5 * px] }
      }
      ctx.globalAlpha = dim(e.a) || dim(e.b) ? 0.07 : act ? 1 : 0.85
      ctx.strokeStyle = act ? '#fbbf24' : col; ctx.setLineDash(dash)
      ctx.lineWidth = (e.w ? Math.min(1.2 + e.w * 0.7, 6) : 1.2) * px * (act ? 1.6 : 1)
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([])
      if (e.w && (s.k > 0.7 || act)) label(String(e.w), (a.x + b.x) / 2, (a.y + b.y) / 2, 11, true, '#fbbf24')
    }
    ctx.globalAlpha = 1
    s.n.forEach((v, i) => {
      ctx.globalAlpha = dim(i) ? 0.12 : 1
      const r = (v.type === 'E' ? 17 : v.type === 'V' ? 10 : 5)
      const g = v.type === 'E' ? groups?.[v.label] : undefined
      ctx.fillStyle = v.type === 'E' ? (g !== undefined ? MODULE_COLORS[g % 6] : '#3b82f6') : v.type === 'V' ? '#10b981' : '#94a3b8'
      ctx.strokeStyle = i === s.hover ? '#fbbf24' : bg; ctx.lineWidth = (i === s.hover ? 3 : 1.5) * px
      ctx.beginPath()
      if (v.type === 'V') ctx.roundRect(v.x - r * 1.6, v.y - r * 0.75, r * 3.2, r * 1.5, 4)
      else ctx.arc(v.x, v.y, r, 0, 7)
      ctx.fill(); ctx.stroke()
      const showC = v.type !== 'C' || s.k > 1.8 || nb.has(i)
      if (showC) label(v.label, v.x, v.type === 'E' ? v.y : v.type === 'V' ? v.y - r - 8 * px : v.y - 9 * px, v.type === 'E' ? 12 : 11, v.type === 'E', v.type === 'E' ? '#fff' : txt)
    })
    ctx.globalAlpha = 1
  }

  const fit = () => {
    const c = cv.current!, s = S.current
    if (!s.n.length) return
    const xs = s.n.map(v => v.x), ys = s.n.map(v => v.y)
    const x0 = Math.min(...xs) - 50, x1 = Math.max(...xs) + 50, y0 = Math.min(...ys) - 50, y1 = Math.max(...ys) + 50
    s.k = Math.min(c.clientWidth / (x1 - x0), c.clientHeight / (y1 - y0), 2.5)
    s.x = c.clientWidth / 2 - ((x0 + x1) / 2) * s.k; s.y = c.clientHeight / 2 - ((y0 + y1) / 2) * s.k
    draw()
  }

  useEffect(() => { // новая раскладка при смене графа
    const n: N[] = nodes.map(v => ({ ...v, x: 0, y: 0, vx: 0, vy: 0 }))
    force(n, edges); S.current.n = n; S.current.e = edges; S.current.hover = -1; fit()
  }, [nodes, edges]) // eslint-disable-line
  useEffect(draw, [groups])
  useEffect(() => {
    const c = cv.current!, ro = new ResizeObserver(fit); ro.observe(c)
    const wheel = (e: WheelEvent) => {
      e.preventDefault(); const s = S.current, r = c.getBoundingClientRect()
      const mx = e.clientX - r.left, my = e.clientY - r.top, f = Math.exp(-e.deltaY * 0.0015)
      const k = Math.min(Math.max(s.k * f, 0.1), 8)
      s.x = mx - ((mx - s.x) / s.k) * k; s.y = my - ((my - s.y) / s.k) * k; s.k = k; setHint(false); draw()
    }
    c.addEventListener('wheel', wheel, { passive: false })
    return () => { ro.disconnect(); c.removeEventListener('wheel', wheel) }
  }, []) // eslint-disable-line

  const world = (e: React.PointerEvent) => {
    const r = cv.current!.getBoundingClientRect(), s = S.current
    return [(e.clientX - r.left - s.x) / s.k, (e.clientY - r.top - s.y) / s.k]
  }
  const pick = (e: React.PointerEvent) => {
    const [wx, wy] = world(e), s = S.current; let best = -1, bd = 24 / s.k
    s.n.forEach((v, i) => { const d = Math.hypot(v.x - wx, v.y - wy); if (d < bd) { bd = d; best = i } })
    return best
  }
  const down = (e: React.PointerEvent) => {
    const s = S.current, i = pick(e); s.lx = e.clientX; s.ly = e.clientY
    if (i >= 0) s.drag = i; else s.pan = true
    cv.current!.setPointerCapture(e.pointerId); setHint(false)
  }
  const move = (e: React.PointerEvent) => {
    const s = S.current
    if (s.drag >= 0) { const [wx, wy] = world(e); s.n[s.drag].x = wx; s.n[s.drag].y = wy }
    else if (s.pan) { s.x += e.clientX - s.lx; s.y += e.clientY - s.ly; s.lx = e.clientX; s.ly = e.clientY }
    else s.hover = pick(e)
    draw()
  }
  const up = () => { S.current.drag = -1; S.current.pan = false }
  const zoom = (f: number) => { const s = S.current, c = cv.current!, cx = c.clientWidth / 2, cy = c.clientHeight / 2, k = Math.min(Math.max(s.k * f, 0.1), 8); s.x = cx - ((cx - s.x) / s.k) * k; s.y = cy - ((cy - s.y) / s.k) * k; s.k = k; draw() }

  return (
    <div ref={box} className="gv">
      <canvas ref={cv} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={() => { S.current.hover = -1; draw() }} />
      <div className="gv-tools">
        <button onClick={() => zoom(1.3)}>＋</button><button onClick={() => zoom(1 / 1.3)}>−</button>
        <button onClick={fit}>По размеру</button>
        <button onClick={() => (document.fullscreenElement ? document.exitFullscreen() : box.current!.requestFullscreen())}>⛶</button>
      </div>
      {hint && <div className="gv-hint">колесо мыши: масштаб · перетаскивание фона: сдвиг · наведите на вершину, чтобы подсветить связи</div>}
    </div>
  )
}
