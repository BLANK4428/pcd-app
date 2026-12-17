'use client'
import { useEffect, useMemo, useState } from 'react'
import GraphViewer, { MODULE_COLORS } from '@/components/GraphViewer'
import BoardsView from '@/components/BoardsView'
import { buildGraph, calcMatrices, optimize, parsePcad, type GraphKind, type Layout } from '@/lib/pcb-logic'
import { ALLEGRO_1, CALAY, EDIF_1 } from '@/lib/samples'

type MK = 'A' | 'B' | 'Q' | 'R'
const GDESC: Record<GraphKind, string> = {
  gks: 'ГКС: E (элементы), C (выводы), V (цепи); рёбра F (E–C) и W (C–V)',
  gek: 'ГЭК: элементы и цепи; ребро означает, что элемент входит в цепь',
  vgs: 'ВГС: элементы; число на ребре равно весу r(i,j), то есть числу общих цепей',
}
const GNAME: Record<GraphKind, string> = { gks: 'ГКС', gek: 'ГЭК', vgs: 'ВГС' }

function Matrix({ rows, cols, m, sym }: { rows: string[]; cols: string[]; m: number[][]; sym?: boolean }) {
  return (
    <div className="sc"><table><thead><tr><th />{cols.map(c => <th key={c}>{c}</th>)}</tr></thead>
      <tbody>{m.map((r, i) => <tr key={i}><th>{rows[i]}</th>{r.map((v, j) => <td key={j} className={v ? 'v' : 'z'}>{sym && i === j ? '–' : v}</td>)}</tr>)}</tbody></table></div>
  )
}

/** Стартовый экран: сначала нужно загрузить файл списка соединений */
function Landing({ onOpen, error }: { onOpen: (text: string, name: string) => void; error: string }) {
  const [over, setOver] = useState(false)
  const read = async (f?: File) => { if (f) onOpen(await f.text(), f.name) }
  return (
    <main className="land">
      <h1>Компоновка печатных плат</h1>
      <p className="lead">Загрузите список соединений, чтобы построить графы, матрицы и разнести компоненты по платам</p>
      <label className={over ? 'drop over' : 'drop'}
        onDragOver={e => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
        onDrop={e => { e.preventDefault(); setOver(false); read(e.dataTransfer.files[0]) }}>
        <input type="file" accept=".net,.edif,.edf,.txt,.cal" hidden onChange={e => read(e.target.files?.[0])} />
        <span className="up">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
          </svg>
        </span>
        <b>Перетащите файл сюда</b>
        <span>или нажмите для выбора</span>
        <small>Поддерживаемые форматы: NET (Allegro), EDIF, TXT (Calay)</small>
      </label>
      {error && <p className="err">{error}</p>}
      <p className="mu try">Нет файла? Откройте пример:
        <button onClick={() => onOpen(ALLEGRO_1, 'allegro_1.NET')}>Allegro</button>
        <button onClick={() => onOpen(EDIF_1, 'allegro_1.edif')}>EDIF</button>
        <button onClick={() => onOpen(CALAY, 'calay_example.txt')}>Calay</button>
      </p>
      <div className="feat">
        <div><b>Графы</b><span>ГКС, ГЭК и ВГС с масштабированием, сдвигом и подсветкой связей</span></div>
        <div><b>Матрицы</b><span>Матрицы A, B, Q и R, построенные по загруженному файлу</span></div>
        <div><b>Компоновка</b><span>Разнесение компонентов по печатным платам методом полного перебора</span></div>
      </div>
    </main>
  )
}

export default function Page() {
  const [src, setSrc] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [tab, setTab] = useState<'graph' | 'matrix' | 'layout'>('graph')
  const [gk, setGk] = useState<GraphKind>('gks')
  const [mk, setMk] = useState<MK>('R')
  const [k, setK] = useState(3), [cap, setCap] = useState(5)
  const [lay, setLay] = useState<Layout | null>(null), [err, setErr] = useState('')

  const parsed = useMemo(() => {
    if (src === null) return { d: null, m: null, e: '' }
    try { const d = parsePcad(src); return { d, m: calcMatrices(d), e: '' } }
    catch (e) { return { d: null, m: null, e: (e as Error).message } }
  }, [src])
  const { d, m } = parsed
  // при загрузке файла подбираем параметры компоновки: вместимость платы = ceil(n / γ)
  useEffect(() => {
    if (!d) return
    const kk = Math.min(Math.max(k, 2), d.els.length)
    setK(kk); setCap(Math.ceil(d.els.length / kk))
  }, [d]) // eslint-disable-line react-hooks/exhaustive-deps
  const g = useMemo(() => (d && m ? buildGraph(d, m, gk) : null), [d, m, gk])
  const groups = useMemo(() => (d && lay ? Object.fromEntries(d.els.map((e, i) => [e, lay.assign[i]])) : undefined), [d, lay])

  const open = (text: string, n: string) => { setSrc(text); setName(n); setLay(null); setErr(''); setTab('graph') }
  const reset = () => { setSrc(null); setLay(null); setErr('') }
  const run = () => { try { setLay(optimize(d!, m!, k, cap)); setErr('') } catch (e) { setErr((e as Error).message) } }

  if (!d || !m || !g) return <Landing onOpen={open} error={parsed.e} />
  const K = lay ? Math.max(...lay.assign) + 1 : 0

  return (
    <main>
      <header className="top">
        <div><h1>Компоновка печатных плат</h1><span className="mu">Файл: {name}</span></div>
        <button onClick={reset}>Загрузить другой файл</button>
      </header>
      <section className="card stats">
        {[[d.els.length, 'элементов'], [d.pins.length, 'выводов'], [d.nets.length, 'цепей'], [m.R.flat().reduce((a, b) => a + b, 0) / 2, 'суммарный вес R']].map(([v, l]) =>
          <div key={l as string}><b>{v}</b><span>{l}</span></div>)}
      </section>
      <section className="card">
        <div className="row seg">{(['graph', 'matrix', 'layout'] as const).map(t =>
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{{ graph: 'Графы', matrix: 'Матрицы', layout: 'Компоновка' }[t]}</button>)}</div>

        {tab === 'graph' && <>
          <div className="row seg">{(['gks', 'gek', 'vgs'] as GraphKind[]).map(x =>
            <button key={x} className={gk === x ? 'on' : ''} onClick={() => setGk(x)}>{GNAME[x]}</button>)}</div>
          <p className="mu">{GDESC[gk]}{groups && gk !== 'gks' ? '. Зелёные линии: связи внутри платы, красный пунктир: межплатные связи' : ''}</p>
          <GraphViewer nodes={g.nodes} edges={g.edges} groups={groups} />
        </>}

        {tab === 'matrix' && <>
          <div className="row seg">{(['A', 'B', 'Q', 'R'] as MK[]).map(x => <button key={x} className={mk === x ? 'on' : ''} onClick={() => setMk(x)}>{x}</button>)}</div>
          {(() => {
            const pins = d.pins.map(p => p.id), nets = d.nets.map(n => n.name)
            const cfg = { A: [pins, nets, m.A], B: [pins, d.els, m.B], Q: [d.els, nets, m.Q], R: [d.els, d.els, m.R] }[mk] as [string[], string[], number[][]]
            return <Matrix rows={cfg[0]} cols={cfg[1]} m={cfg[2]} sym={mk === 'R'} />
          })()}
        </>}

        {tab === 'layout' && <>
          <div className="row">Плат (узлов) γ: <input type="number" min={2} value={k} onChange={e => setK(+e.target.value)} />
            Макс. элементов на плате: <input type="number" min={1} value={cap} onChange={e => setCap(+e.target.value)} />
            <button className="p" onClick={run}>Скомпоновать</button></div>
          {err && <p className="err">{err}</p>}
          {lay && <>
            <div className="stats" style={{ margin: '10px 0' }}>
              <div><b>{lay.cut}</b><span>межплатных связей</span></div>
              <div><b>{lay.count?.toLocaleString('ru') ?? 'н/д'}</b><span>вариантов перебрано</span></div>
              <div><b>{lay.ms.toFixed(1)} мс</b><span>{lay.method}</span></div>
            </div>
            {Array.from({ length: K }, (_, i) => <div key={i} className="mod" style={{ borderLeftColor: MODULE_COLORS[i % 6] }}>
              <b>Плата {i + 1}</b> {d.els.filter((_, j) => lay.assign[j] === i).map(e => <span key={e} className="chip">{e}</span>)}</div>)}
            <BoardsView d={d} m={m} assign={lay.assign} />
            <p className="mu">Те же платы отражены цветом элементов на графах: вкладка «Графы», ВГС.</p>
          </>}
        </>}
      </section>
    </main>
  )
}
