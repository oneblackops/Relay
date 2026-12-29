import { useState } from 'react'
import { useStore } from '../store'
import { useKept } from '../kept'
import { person } from '../data/people'
import { clock, hours, reports, spans, weekdays, type Bar, type Span } from '../data/insights'
import type { Category } from '../data/overview'
import { Empty } from '../components/Empty'
import { Avatar, Badge, Button, Segments, Tag } from '../components/ui'

const LONGEST = 480

export function Insights() {
  const { go, toast, queue, preview } = useStore()
  const [span, setSpan] = useState<Span>('Week')
  const [booked, setBooked] = useKept('friday-booked', false)
  const r = reports[span]

  const save = () => {
    const rows = [
      [r.title, r.now, r.before],
      ...r.bars.map((b) => [b.name, clock(b.now * 60), clock(b.before * 60)]),
      [], ['Category', 'Emails', 'Share'], ...r.categories.map((c) => [c.name, c.count, `${c.share}%`]),
      [], ['Person', 'Your reply time'], ...r.people.map(([id, m]) => [person(id).name, clock(m)]),
    ]
    const url = URL.createObjectURL(new Blob([rows.map((x) => x.join(',')).join('\r\n')], { type: 'text/csv' }))
    Object.assign(document.createElement('a'), { href: url, download: `relay-insights-${span.toLowerCase()}.csv` }).click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast(`${span} exported as a CSV file`)
  }

  const advice = [
    { tone: 'violet', icon: 'reply', text: queue.length ? '6 conversations are waiting for a response' : 'Nobody is waiting for a response', act: 'Reply', run: () => go('needs-reply') },
    { tone: 'amber', icon: 'mail-open', text: '3 emails have waited more than 2 days', act: 'Open', run: () => go('needs-reply') },
    { tone: 'green', icon: 'newspaper', text: '42% more newsletters than last week', act: 'Tidy', run: () => go('newsletter') },
    {
      tone: 'blue', icon: 'clock', text: booked ? 'Friday 9:00 to 11:00 is blocked for email' : 'Block Friday 9:00 to 11:00 for email', act: booked ? 'Undo' : 'Book',
      run: () => { setBooked(!booked); toast(booked ? 'Friday morning is free again' : 'Friday 9:00 to 11:00 booked') },
    },
  ] as const

  if (preview === 'empty') {
    return (
      <div className="content">
        <Empty level="h1" name="insights" title="Insights start after 7 days" actions={<Button kind="primary" icon="clock" onClick={() => go('settings')}>Set a reply goal</Button>}>
          Relay has 3 days of email so far. It needs a full week to spot your habits.
        </Empty>
      </div>
    )
  }

  return (
    <div className="content">
      <div className="intro">
        <div className="grow"><h1 className="t-title">Insights</h1><p>{r.about}</p></div>
        <Segments label="Period" options={spans} value={span} onChange={setSpan} />
        <Button icon="download" onClick={save}>Export</Button>
      </div>

      <div className="in-top">
        <section className="card" style={{ gap: 10 }}>
          <div className="card-head">
            <h2 className="t-heading grow">{r.title}</h2>
            <ul className="legend"><li><i className="square" style={{ background: 'var(--blue)' }} />{r.now}</li><li><i className="square" style={{ background: 'var(--line)' }} />{r.before}</li></ul>
          </div>
          <Bars bars={r.bars} average={r.average} faster={r.faster} note={r.note} before={r.before} key={span} />
        </section>
        <section className="card" style={{ gap: 10 }}>
          <div className="card-head"><h2 className="t-heading grow">When mail arrives</h2><span className="t-caption c-faint">Darker means more email</span></div>
          <Heat rows={r.heat} peak={r.peak} busiest={r.busiest} key={span} />
        </section>
      </div>

      <div className="in-low fill">
        <section className="card donut-card" style={{ gap: 14 }}>
          <div className="card-head"><h2 className="t-heading">Email categories</h2></div>
          <Donut parts={r.categories} />
        </section>
        <section className="card" style={{ gap: 14 }}>
          <div className="card-head"><h2 className="t-heading">Your reply speed by person</h2></div>
          {r.people.map(([id, m]) => (
            <div key={id} className="row t-small" style={{ gap: 10 }}>
              <Avatar id={id} size={28} />
              <div className="grow stack" style={{ gap: 5 }}>
                <p className="row"><span className="grow">{person(id).name}</span><span className="c-soft">{clock(m)}</span></p>
                <div className="speed"><span style={{ width: `${(m / LONGEST) * 100}%`, background: m > r.mean ? 'var(--yellow)' : 'var(--blue)' }} /></div>
              </div>
            </div>
          ))}
          <p className="t-caption c-faint push">Your average is {r.average}. Yellow bars are slower than that.</p>
        </section>
        <section className="card" style={{ gap: 10 }}>
          <div className="card-head"><h2 className="t-heading">AI insights</h2><Tag tone="blue">Beta</Tag></div>
          <ul className="advice t-small">
            {advice.map((a) => (
              <li key={a.icon}><Badge tone={a.tone} icon={a.icon} /><span className="grow">{a.text}</span><button type="button" className="link" aria-label={`${a.act}: ${a.text}`} onClick={a.run}>{a.act}</button></li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

function Bars({ bars, average, faster, note, before }: { bars: Bar[]; average: string; faster: string; note: string; before: string }) {
  const [at, setAt] = useState<number | null>(null)
  const slowest = bars.reduce((a, b) => (b.now > a.now ? b : a))
  const on = at === null ? null : bars[at]
  return (
    <>
      <div className="row figure-row" style={{ gap: 10 }}>
        <span className="t-figure">{on ? clock(on.now * 60) : average}</span>
        {!on && <Tag tone="green">{faster}</Tag>}
        <span className="t-small c-soft">{on ? `${on.name}. ${before} it was ${clock(on.before * 60)}` : note}</span>
      </div>
      <div className="bars" onPointerLeave={() => setAt(null)}>
        {[0, 2, 4, 6].map((h) => <span key={h} aria-hidden className="grid-line t-caption" style={{ bottom: `${39 + h * 30}px` }}><span>{h}h</span></span>)}
        <ul>
          {bars.map((b, i) => (
            <li key={b.name} aria-label={`${b.name}: ${clock(b.now * 60)}, ${before.toLowerCase()} ${clock(b.before * 60)}`} className={at !== null && at !== i ? 'is-dim' : ''} onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)}>
              <span className="pair" style={{ '--i': i } as React.CSSProperties}><b style={{ height: b.before * 30, background: 'var(--line)' }} /><b style={{ height: b.now * 30, background: b === slowest ? 'var(--yellow)' : 'var(--blue)' }} /></span>
              <span className={`t-caption ${b === slowest ? '' : 'c-faint'}`}>{b.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

function Heat({ rows, peak, busiest }: { rows: string[]; peak: string; busiest: number }) {
  const [at, setAt] = useState<[number, number] | null>(null)
  const count = at && Math.max(1, Math.round((Number(rows[at[0]][at[1]]) / 8) * busiest))
  return (
    <>
      <div className="row figure-row" style={{ gap: 10 }}>
        <span className="t-figure">{at ? `${weekdays[at[0]]}, ${hours[at[1]]}` : peak}</span>
        {at && <span className="t-small c-soft">about {count} {count === 1 ? 'email' : 'emails'}</span>}
      </div>
      <div className="heat t-caption c-faint" role="img" aria-label={`Most mail arrives ${peak}`} onPointerLeave={() => setAt(null)}>
        {rows.map((row, d) => (
          <div key={d}>
            <span>{weekdays[d].slice(0, 3)}</span>
            {[...row].map((n, h) => <i key={h} style={{ opacity: 0.16 + Number(n) * 0.105 }} onPointerEnter={() => setAt([d, h])} onPointerDown={() => setAt([d, h])} />)}
          </div>
        ))}
        <div className="heat-hours"><span />{hours.map((h) => <span key={h}>{h}</span>)}</div>
      </div>
    </>
  )
}

const MID = 83.3
const LENGTH = 2 * Math.PI * MID

function Donut({ parts }: { parts: Category[] }) {
  const [on, setOn] = useState<string | null>(null)
  const total = parts.reduce((n, p) => n + p.count, 0)
  const shown = parts.find((p) => p.name === on)
  let from = 0
  return (
    <div className="donut" onPointerLeave={() => setOn(null)}>
      <div className="ring" role="img" aria-label={`${total.toLocaleString('en')} emails: ${parts.map((p) => `${p.name} ${p.share}%`).join(', ')}`}>
        <svg viewBox="0 0 197.8 197.8" aria-hidden>
          {parts.map((p) => {
            const start = from
            const size = (p.count / total) * LENGTH
            from += size
            return (
              <circle key={p.name} cx={98.9} cy={98.9} r={MID} fill="none" stroke={p.color} strokeWidth={31.2} strokeDasharray={`${size - 2.4} ${LENGTH}`} strokeDashoffset={-start - 1.2}
                transform="rotate(-90 98.9 98.9)" opacity={on && on !== p.name ? 0.25 : 1} onPointerEnter={() => setOn(p.name)} />
            )
          })}
        </svg>
        <strong>{(shown?.count ?? total).toLocaleString('en')}</strong>
        <span className="c-faint">{shown ? `${shown.share}%` : 'emails'}</span>
      </div>
      <ul className="t-small">
        {parts.map((p) => (
          <li key={p.name} onPointerEnter={() => setOn(p.name)}><i className="dot8" style={{ background: p.color }} /><span className="grow c-soft">{p.name}</span><span>{p.count.toLocaleString('en')}</span><span className="c-faint pc">{p.share}%</span></li>
        ))}
      </ul>
    </div>
  )
}
