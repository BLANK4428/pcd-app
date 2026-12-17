// Чтение списка соединений (EDIF / Calay / Allegro), матрицы A,B,Q,R, графы ГКС/ГЭК/ВГС, компоновка.
export type Pin = { id: string; e: string; p: string }
export type Net = { name: string; pins: { e: string; p: string }[] }
export type PCB = { els: string[]; nets: Net[]; pins: Pin[] }
export type Matrices = { A: number[][]; B: number[][]; Q: number[][]; R: number[][] }
export type GraphKind = 'gks' | 'gek' | 'vgs'
export type GNode = { id: string; label: string; type: 'E' | 'C' | 'V' }
export type GEdge = { a: number; b: number; w: number }
export type Layout = { assign: number[]; cut: number; count: number | null; ms: number; method: string }

/** Разбор файла: EDIF, Calay ("/107 DD1(7) ...;") и Allegro ("$PACKAGES", "$NETS", "107; DD1.7 ...") */
export function parsePcad(text: string): PCB {
  if (/^\s*\(\s*edif/i.test(text)) return parseEdif(text)
  const recs: { sec: string; s: string }[] = []
  let sec = '', cur: string | null = null
  const flush = () => { if (cur !== null) recs.push({ sec, s: cur }); cur = null }
  for (const l of text.replace(/\r/g, '').split('\n')) {
    if (!l.trim()) continue
    if (/^\s*\$/.test(l)) { flush(); sec = l.trim().toUpperCase(); continue }
    if (cur !== null && (/^\s/.test(l) || /,\s*$/.test(cur))) cur += ' ' + l.trim()
    else { flush(); cur = l.trim() }
  }
  flush()
  const els: string[] = [], nets: Net[] = []
  const add = (e: string) => { if (!els.includes(e)) els.push(e) }
  for (const r of recs) {
    if (r.sec === '$PACKAGES') { const e = r.s.split(';').pop()!.trim(); if (e) add(e); continue }
    if (r.sec === '$END') continue
    const m = r.s.match(/^\/?([^\s;]+)\s*;?/)
    if (!m) continue
    const pins = [...r.s.slice(m[0].length).matchAll(/([A-Za-z_]\w*)(?:\.(\w+)|\(\s*'?(\w+)\s*\))/g)]
      .map(x => ({ e: x[1], p: x[2] ?? x[3] }))
    if (pins.length) nets.push({ name: m[1], pins })
  }
  return build(els, nets)
}

function build(els: string[], nets: Net[]): PCB {
  if (!nets.length) throw new Error('Не найдено ни одной цепи: проверьте формат файла (EDIF, Calay или Allegro).')
  nets.forEach(n => n.pins.forEach(p => { if (!els.includes(p.e)) els.push(p.e) }))
  els.sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  const seen = new Set<string>(), pins: Pin[] = []
  nets.forEach(n => n.pins.forEach(p => {
    const id = `${p.e}.${p.p}`
    if (!seen.has(id)) { seen.add(id); pins.push({ id, e: p.e, p: p.p }) }
  }))
  return { els, nets, pins }
}

/** Минимальный разбор S-выражений EDIF */
function sexp(t: string): any[] {
  const tok = t.match(/"[^"]*"|\(|\)|[^\s()"]+/g) ?? []
  let i = 0
  const rd = (): any[] => {
    const l: any[] = []
    while (i < tok.length) { const x = tok[i++]; if (x === '(') l.push(rd()); else if (x === ')') return l; else l.push(x) }
    return l
  }
  return rd()
}

/** Список соединений в формате EDIF: (instance ...) и (net ... (joined (portRef P (instanceRef I)) ...)) */
function parseEdif(text: string): PCB {
  const tree = sexp(text), ren = new Map<string, string>()
  const isL = (n: any, h: string) => Array.isArray(n) && String(n[0]).toLowerCase() === h
  const collect = (n: any) => { if (!Array.isArray(n)) return; if (isL(n, 'rename')) ren.set(n[1], String(n[2]).replace(/^"|"$/g, '')); n.forEach(collect) }
  collect(tree)
  const nm = (x: any): string => (Array.isArray(x) ? nm(x[1]) : ren.get(x) ?? String(x).replace(/^&/, ''))
  const els: string[] = [], nets: Net[] = []
  const walk = (n: any) => {
    if (!Array.isArray(n)) return
    if (isL(n, 'instance')) { const e = nm(n[1]); if (!els.includes(e)) els.push(e); return }
    if (isL(n, 'net')) {
      const pins: { e: string; p: string }[] = []
      const f = (m: any) => {
        if (!Array.isArray(m)) return
        if (isL(m, 'portref')) {
          const r = m.find((x: any) => isL(x, 'instanceref'))
          if (r) pins.push({ e: nm(r[1]), p: nm(m[1]) })
        } else m.forEach(f)
      }
      f(n)
      if (pins.length) nets.push({ name: nm(n[1]), pins })
      return
    }
    n.forEach(walk)
  }
  walk(tree)
  return build(els, nets)
}


/** A: выводы×цепи, B: выводы×элементы, Q: элементы×цепи (бинарная: 1, если элемент входит в цепь; ГЭК), R: элементы×элементы (ВГС, число общих цепей) */
export function calcMatrices(d: PCB): Matrices {
  const zero = (r: number, c: number) => Array.from({ length: r }, () => Array<number>(c).fill(0))
  const ei = new Map(d.els.map((e, i) => [e, i])), ci = new Map(d.pins.map((p, i) => [p.id, i]))
  const A = zero(d.pins.length, d.nets.length), B = zero(d.pins.length, d.els.length)
  const Q = zero(d.els.length, d.nets.length), R = zero(d.els.length, d.els.length)
  d.nets.forEach((n, j) => n.pins.forEach(p => { A[ci.get(`${p.e}.${p.p}`)!][j] = 1 }))
  d.pins.forEach((p, i) => { B[i][ei.get(p.e)!] = 1 })
  d.pins.forEach((p, i) => { for (let j = 0; j < d.nets.length; j++) if (A[i][j]) Q[ei.get(p.e)!][j] = 1 })
  for (let j = 0; j < d.nets.length; j++) {
    const m = d.els.map((_, i) => i).filter(i => Q[i][j] > 0)
    for (const a of m) for (const b of m) if (a !== b) R[a][b]++
  }
  return { A, B, Q, R }
}

export function buildGraph(d: PCB, m: Matrices, kind: GraphKind): { nodes: GNode[]; edges: GEdge[] } {
  const nodes: GNode[] = d.els.map(e => ({ id: 'E' + e, label: e, type: 'E' as const }))
  const edges: GEdge[] = [], idx = new Map<string, number>()
  const add = (n: GNode) => { idx.set(n.id, nodes.length); nodes.push(n) }
  if (kind === 'gks') {
    d.pins.forEach(p => add({ id: 'C' + p.id, label: p.p, type: 'C' }))
    d.nets.forEach(n => add({ id: 'V' + n.name, label: n.name, type: 'V' }))
    d.pins.forEach(p => edges.push({ a: d.els.indexOf(p.e), b: idx.get('C' + p.id)!, w: 0 }))
    d.nets.forEach(n => n.pins.forEach(p => edges.push({ a: idx.get(`C${p.e}.${p.p}`)!, b: idx.get('V' + n.name)!, w: 0 })))
  } else if (kind === 'gek') {
    d.nets.forEach(n => add({ id: 'V' + n.name, label: n.name, type: 'V' }))
    m.Q.forEach((r, i) => r.forEach((q, j) => { if (q) edges.push({ a: i, b: idx.get('V' + d.nets[j].name)!, w: q > 1 ? q : 0 }) }))
  } else {
    m.R.forEach((r, i) => r.forEach((w, j) => { if (j > i && w) edges.push({ a: i, b: j, w }) }))
  }
  return { nodes, edges }
}

/* ---------------- Компоновка ---------------- */
export const cutOf = (a: number[], R: number[][]) => {
  let s = 0
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] !== a[j]) s += R[i][j]
  return s
}

/** Полный перебор разбиений на ровно k непустых узлов, не более cap элементов в узле */
export function exhaustive(n: number, k: number, cap: number, R: number[][]) {
  let best = Infinity, bestA: number[] = [], count = 0
  const a = Array<number>(n).fill(0), sz = Array<number>(k).fill(0)
  const rec = (i: number, used: number, cost: number) => {
    if (i === n) { if (used < k) return; count++; if (cost < best) { best = cost; bestA = a.slice() } return }
    for (let g = 0; g <= Math.min(used, k - 1); g++) {
      if (sz[g] >= cap) continue
      const nu = g === used ? used + 1 : used
      if (n - i - 1 < k - nu) continue
      let c = 0
      for (let j = 0; j < i; j++) if (a[j] !== g) c += R[i][j]
      a[i] = g; sz[g]++
      rec(i + 1, nu, cost + c)
      sz[g]--
    }
  }
  rec(0, 0, 0)
  return { assign: bestA, cut: best, count }
}

/** Последовательный (жадный) алгоритм: для больших схем */
export function greedy(n: number, k: number, cap: number, R: number[][]) {
  const a = Array<number>(n).fill(-1)
  for (let m = 0; m < k; m++) {
    const free = a.map((_, i) => i).filter(i => a[i] < 0)
    if (!free.length) break
    const lim = Math.min(cap, Math.ceil(free.length / (k - m)))
    const deg = (i: number) => free.reduce((s, j) => s + R[i][j], 0)
    a[free.reduce((b, i) => (deg(i) > deg(b) ? i : b))] = m
    for (let size = 1; size < lim; size++) {
      const f = a.map((_, i) => i).filter(i => a[i] < 0)
      const con = (i: number) => a.reduce((t, g, j) => (g === m ? t + R[i][j] : t), 0)
      a[f.reduce((x, i) => (con(i) > con(x) ? i : x))] = m
    }
  }
  return { assign: a, cut: cutOf(a, R), count: null }
}

export const EXHAUSTIVE_LIMIT = 12
export function optimize(d: PCB, m: Matrices, k: number, cap: number): Layout {
  const n = d.els.length
  if (k < 2 || k > n) throw new Error(`Число узлов должно быть от 2 до ${n}`)
  if (k * cap < n) throw new Error(`Не хватает вместимости: ${k}·${cap} < ${n}`)
  const t = performance.now(), ex = n <= EXHAUSTIVE_LIMIT
  const r = ex ? exhaustive(n, k, cap, m.R) : greedy(n, k, cap, m.R)
  return { ...r, ms: performance.now() - t, method: ex ? 'Полный перебор' : `Жадный (n > ${EXHAUSTIVE_LIMIT})` }
}
