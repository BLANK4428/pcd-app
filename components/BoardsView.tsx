'use client'
import type { Matrices, PCB } from '@/lib/pcb-logic'
import { MODULE_COLORS } from './GraphViewer'

const CW = 96, CH = 50, GAP = 14, PAD = 16, HEAD = 36, COLS = 3
const PW = COLS * CW + (COLS - 1) * GAP + 2 * PAD // ширина платы
const SPACE = 120, ROWGAP = 90, M = 24

type R = { x: number; y: number; w: number; h: number }
/** Отрезок из центра a в центр b, обрезанный границами прямоугольников */
function clip(a: R, b: R) {
  const ca = { x: a.x + a.w / 2, y: a.y + a.h / 2 }, cb = { x: b.x + b.w / 2, y: b.y + b.h / 2 }
  const dx = cb.x - ca.x, dy = cb.y - ca.y
  const edge = (r: R, c: { x: number; y: number }, sx: number, sy: number) => {
    const t = Math.min(sx ? r.w / 2 / Math.abs(sx) : Infinity, sy ? r.h / 2 / Math.abs(sy) : Infinity)
    return { x: c.x + sx * t, y: c.y + sy * t }
  }
  return { p: edge(a, ca, dx, dy), q: edge(b, cb, -dx, -dy) }
}

/** Компоновка как разнесение схемы по печатным платам */
export default function BoardsView({ d, m, assign }: { d: PCB; m: Matrices; assign: number[] }) {
  const K = Math.max(...assign) + 1
  const mem = Array.from({ length: K }, (_, g) => d.els.map((e, i) => ({ e, i })).filter(x => assign[x.i] === g))
  // расположение плат: 2 в ряд, 3 треугольником, 4 квадратом, дальше по 3 в ряд
  const cells: [number, number][] = K === 2 ? [[0, 0], [1, 0]] : K === 3 ? [[0.5, 0], [0, 1], [1, 1]] : K === 4 ? [[0, 0], [1, 0], [0, 1], [1, 1]]
    : Array.from({ length: K }, (_, g) => [g % 3, Math.floor(g / 3)] as [number, number])
  const rowsN = Math.max(...cells.map(c => c[1])) + 1, maxCol = Math.max(...cells.map(c => c[0])), TOP = K >= 5 ? 70 : 0
  const hOf = mem.map(ms => HEAD + Math.max(1, Math.ceil(ms.length / COLS)) * (CH + GAP) + PAD - GAP)
  const rowH = Array.from({ length: rowsN }, (_, r) => Math.max(...hOf.filter((_, g) => cells[g][1] === r)))
  const rowY = rowH.map((_, r) => M + TOP + rowH.slice(0, r).reduce((s, h) => s + h + ROWGAP, 0))
  const box: R[] = mem.map((_, g) => ({ x: M + cells[g][0] * (PW + SPACE), y: rowY[cells[g][1]], w: PW, h: hOf[g] }))
  const far = (g: number, h: number) => cells[g][1] === cells[h][1] && Math.abs(cells[g][0] - cells[h][0]) > 1
  const pos: Record<number, { x: number; y: number }> = {}
  mem.forEach((ms, g) => ms.forEach((c, k) => {
    pos[c.i] = { x: box[g].x + PAD + (k % COLS) * (CW + GAP), y: box[g].y + HEAD + Math.floor(k / COLS) * (CH + GAP) }
  }))
  const n = d.els.length, W = 2 * M + maxCol * (PW + SPACE) + PW
  const H = 2 * M + TOP + (rowsN > 1 ? TOP : 0) + rowH.reduce((s, h) => s + h, 0) + (rowsN - 1) * ROWGAP
  const between = Array.from({ length: K }, () => Array<number>(K).fill(0))
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (assign[i] !== assign[j]) between[assign[i]][assign[j]] += m.R[i][j]
  const inner = (g: number) => mem[g].reduce((s, a) => s + mem[g].reduce((t, b) => (b.i > a.i ? t + m.R[a.i][b.i] : t), 0), 0)
  const ext = (g: number) => between[g].reduce((s, v) => s + v, 0)
  const pinsOf = (e: string) => d.pins.filter(p => p.e === e).length
  const extOf = (i: number) => m.R[i].reduce((s, w, j) => (assign[j] !== assign[i] ? s + w : s), 0)
  const total = between.reduce((s, r, g) => s + r.reduce((t, v, h) => (h > g ? t + v : t), 0), 0)

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Разнесение компонентов по печатным платам" style={{ background: 'var(--gbg)', border: '1px solid var(--bd)', borderRadius: 10 }}>
        {box.map((b, g) => (
          <g key={g}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={10} fill="#0b3d2e" stroke={MODULE_COLORS[g % 6]} strokeWidth={3} />
            {[[10, 10], [b.w - 10, 10], [10, b.h - 10], [b.w - 10, b.h - 10]].map(([cx, cy], i) => <circle key={i} cx={b.x + cx} cy={b.y + cy} r={4} fill="#d4af37" />)}
            <rect x={b.x + 3} y={b.y + 3} width={b.w - 6} height={HEAD - 8} rx={7} fill={MODULE_COLORS[g % 6]} opacity={0.9} />
            <text x={b.x + b.w / 2} y={b.y + 20} textAnchor="middle" fontSize={15} fontWeight={700} fill="#fff">{`Плата ${g + 1} · ${mem[g].length} эл.`}</text>
          </g>
        ))}
        {/* связи внутри плат (вес = число общих цепей) */}
        {mem.map(ms => ms.flatMap(a => ms.filter(b => b.i > a.i && m.R[a.i][b.i] > 0).map(b => (
          <line key={`${a.i}-${b.i}`} x1={pos[a.i].x + CW / 2} y1={pos[a.i].y + CH / 2} x2={pos[b.i].x + CW / 2} y2={pos[b.i].y + CH / 2}
            stroke="#4ade80" strokeWidth={1 + m.R[a.i][b.i] * 0.8} opacity={0.75} />
        ))))}
        {/* компоненты */}
        {d.els.map((e, i) => (
          <g key={e}>
            <rect x={pos[i].x} y={pos[i].y} width={CW} height={CH} rx={6} fill="#111827" stroke="#94a3b8" strokeWidth={1} />
            <text x={pos[i].x + CW / 2} y={pos[i].y + 22} textAnchor="middle" fontSize={15} fontWeight={700} fill="#fff">{e}</text>
            <text x={pos[i].x + CW / 2} y={pos[i].y + 40} textAnchor="middle" fontSize={10.5} fill="#9ca3af">{`выв. ${pinsOf(e)} · `}<tspan fill={extOf(i) ? '#f87171' : '#9ca3af'} fontWeight={extOf(i) ? 700 : 400}>{`внеш. ${extOf(i)}`}</tspan></text>
          </g>
        ))}
        {/* межплатные связи */}
        {between.flatMap((row, g) => row.map((w, h) => {
          if (h <= g || !w) return null
          const sw = 2 + Math.min(w, 10) * 0.5
          let mx: number, my: number, line
          if (far(g, h)) { // соседняя плата не мешает: дуга над рядом плат
            const x1 = box[g].x + PW / 2, x2 = box[h].x + PW / 2
            const low = rowsN > 1 && cells[g][1] === rowsN - 1 // нижний ряд: дуга под платами, верхний ряд: над платами
            const y = low ? Math.max(box[g].y + box[g].h, box[h].y + box[h].h) : Math.min(box[g].y, box[h].y), dy = low ? 70 : -70
            mx = (x1 + x2) / 2; my = y + dy * 0.75
            line = <path d={`M ${x1} ${y} C ${x1} ${y + dy}, ${x2} ${y + dy}, ${x2} ${y}`} fill="none" stroke="#ef4444" strokeWidth={sw} strokeDasharray="9 6" />
          } else {
            const { p, q } = clip(box[g], box[h]); mx = (p.x + q.x) / 2; my = (p.y + q.y) / 2
            line = <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#ef4444" strokeWidth={sw} strokeDasharray="9 6" />
          }
          return (
            <g key={`${g}-${h}`}>
              {line}
              <rect x={mx - 17} y={my - 12} width={34} height={24} rx={6} fill="var(--card)" stroke="#ef4444" />
              <text x={mx} y={my + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="#ef4444">{w}</text>
            </g>
          )
        }))}
      </svg>
      <p className="mu">Зелёные линии внутри платы показывают связи между компонентами (толщина равна числу общих цепей), красный пунктир между платами показывает межплатные связи с их числом. У каждого компонента указано число выводов и сумма связей с компонентами других плат (внеш.). Всего межплатных связей: <b>{total}</b>.</p>
      <div className="sc" style={{ maxHeight: 'none' }}>
        <table>
          <thead><tr><th>Плата</th><th>Компонентов</th><th>Связей внутри</th><th>Связей наружу</th>{between.map((_, h) => <th key={h}>→ {h + 1}</th>)}</tr></thead>
          <tbody>{between.map((row, g) => (
            <tr key={g}><th>{g + 1}</th><td>{mem[g].length}</td><td className="v">{inner(g)}</td><td className="v">{ext(g)}</td>
              {row.map((w, h) => <td key={h} className={w ? 'v' : 'z'}>{h === g ? '–' : w}</td>)}</tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  )
}
