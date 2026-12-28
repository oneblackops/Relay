import { useEffect, useRef, useState, type CSSProperties } from 'react'

export type Series = { name: string; color: string; text: string; values: readonly number[]; area?: boolean }

/** Width of an element, tracked as it resizes. */
function useWidth(initial: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(initial)
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, width] as const
}

const TOP = 10
const BASE = 176

export function LineChart({ series, labels, names, max, start }: { series: Series[]; labels: readonly string[]; names: readonly string[]; max: number; start: number }) {
  const [ref, w] = useWidth(752)
  const [at, setAt] = useState(start)
  // Lines may move between two periods, but must not trail behind while the window is resized.
  const drawn = useRef(0)
  useEffect(() => { drawn.current = w }, [w])
  const narrow = w < 520
  const left = 48
  const right = narrow ? w - 14 : w - 88
  const x = (i: number) => left + (i * (right - left)) / (labels.length - 1)
  const y = (v: number) => BASE - (v / max) * (BASE - TOP)
  const line = (s: Series) => s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join('')

  // End labels sit beside the last point, pushed apart when they would overlap.
  const ends = series.map((s) => ({ s, y: y(s.values.at(-1)!) })).sort((a, b) => a.y - b.y)
  ends.forEach((e, i) => { if (i) e.y = Math.max(e.y, ends[i - 1].y + 15) })

  const tipLeft = x(at) - 162 < 0 ? x(at) + 26 : x(at) - 162
  const summary = series.map((s) => `${s.name} ${s.values[at]}`).join(', ')

  return (
    <div
      ref={ref} className={`chart ${drawn.current === w ? 'can-morph' : ''}`} role="slider" tabIndex={0} aria-label="Day" aria-valuemin={0} aria-valuemax={labels.length - 1} aria-valuenow={at} aria-valuetext={`${names[at]}: ${summary}`}
      onPointerMove={(e) => {
        const px = e.clientX - e.currentTarget.getBoundingClientRect().left
        setAt(Math.max(0, Math.min(labels.length - 1, Math.round(((px - left) / (right - left)) * (labels.length - 1)))))
      }}
      onPointerLeave={() => setAt(start)}
      onKeyDown={(e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
        if (step) { e.preventDefault(); setAt((i) => Math.max(0, Math.min(labels.length - 1, i + step))) }
      }}
    >
      <svg width={w} height={206} aria-hidden>
        {[0, 1, 2, 3].map((n) => {
          const v = (max / 3) * n
          return (
            <g key={n}>
              <rect x={34} y={y(v)} width={right - 34} height={1} fill="var(--line)" />
              <text x={0} y={y(v) + 4} className="axis">{v}</text>
            </g>
          )
        })}
        <rect className="band" x={0} y={2} width={44} height={176} rx={8} fill="var(--fill)" style={{ transform: `translateX(${x(at) - 22}px)` }} />
        <g className="plot">
        {series.filter((s) => s.area).map((s) => (
          <path key={s.name} d={`${line(s)}V${BASE}H${left}Z`} fill={s.color} opacity={0.08} />
        ))}
        {series.map((s) => <path key={s.name} d={line(s)} fill="none" stroke={s.color} strokeWidth={s.area ? 2.5 : 1.75} strokeLinecap="round" strokeLinejoin="round" />)}
        {series.map((s) => <circle key={s.name} cx={x(at)} cy={y(s.values[at])} r={5.5} fill={s.color} stroke="var(--sheet)" strokeWidth={2} />)}
        </g>
        {labels.map((l, i) => <text key={l} x={x(i)} y={198} textAnchor="middle" className={`axis ${i === at ? 'on' : ''}`}>{l}</text>)}
        {!narrow && ends.map((e) => <text key={e.s.name} x={right + 10} y={e.y + 4} className="axis" style={{ fill: e.s.text }}>{e.s.name}</text>)}
      </svg>
      <div className="tip" aria-hidden style={{ transform: `translateX(${tipLeft}px)` }}>
        <p>{names[at]}</p>
        {series.map((s) => <p key={s.name} className="row"><i className="dot8" style={{ background: s.color }} /><span className="grow">{s.name}</span>{s.values[at]}</p>)}
      </div>
    </div>
  )
}

/** 37 ticks over a half circle, filled up to the score. */
export function Gauge({ score }: { score: number }) {
  const ticks = Array.from({ length: 37 }, (_, i) => {
    const a = Math.PI - (i * Math.PI) / 36
    const at = (r: number) => `${134 + r * Math.cos(a)} ${122 - r * Math.sin(a)}`
    return { d: `M${at(100)}L${at(120)}`, on: i < Math.round((score / 100) * 37) }
  })
  return (
    <div className="gauge" role="img" aria-label={`Inbox health: ${score} out of 100`}>
      <svg width={268} height={132} aria-hidden>
        {ticks.map((t, i) => <path key={i} className={t.on ? 'is-on' : ''} style={{ '--i': i } as CSSProperties} d={t.d} stroke={t.on ? 'var(--blue)' : 'var(--line)'} strokeWidth={4} strokeLinecap="round" />)}
      </svg>
      <strong>{score}</strong>
      <span className="t-caption c-faint">out of 100</span>
    </div>
  )
}
