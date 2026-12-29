import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useKept } from '../kept'
import { useStore } from '../store'
import { person, type PersonId } from '../data/people'
import { Empty } from '../components/Empty'
import { Avatar, Button, Segments, type Tone } from '../components/ui'

const TODAY = 27
const FIRST = 17
const LAST = 31

type FollowUp = { from: PersonId; subject: string; sent: number; due: number }

const seed: FollowUp[] = [
  { from: 'studio', subject: 'Design feedback', sent: 17, due: 20 },
  { from: 'james', subject: 'Partnership discussion', sent: 18, due: 23 },
  { from: 'sarah', subject: 'Re: Project proposal', sent: 21, due: 25 },
  { from: 'kemi', subject: 'Brand shoot quote', sent: 23, due: 27 },
  { from: 'marco', subject: 'Rive licence terms', sent: 24, due: 29 },
  { from: 'efe', subject: 'Payment schedule', sent: 26, due: 30 },
  { from: 'lagos', subject: 'Poster proofs', sent: 25, due: 31 },
]

const nudgeText: Partial<Record<PersonId, string>> = {
  studio: 'Hi team, checking in on the design feedback I sent on the 17th. Is there anything you need from me to move round four along?',
  james: 'Hi James, did you get a chance to look at the partnership outline? A 15 minute call this week would settle it.',
  sarah: 'Hi Sarah, has finance come back on the revised budget? I can hold the January slot until Wednesday.',
  kemi: 'Hi Kemi, is the brand shoot quote ready? I would like to book the studio before the new year.',
}

const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`
function status(f: FollowUp): { text: string; tone: Tone; cls: string } {
  if (f.due < TODAY) return { text: `${days(TODAY - f.due)} late`, tone: 'red', cls: 'c-red' }
  if (f.due === TODAY) return { text: 'Due today', tone: 'amber', cls: 'c-amber' }
  return { text: `In ${days(f.due - TODAY)}`, tone: 'neutral', cls: 'c-faint' }
}

export function FollowUps() {
  const { setDueFollowUps, toast, failed, problem, preview } = useStore()
  const [kept, setList] = useKept('follow-ups', seed)
  const list = preview === 'empty' ? [] : kept
  const [view, setView] = useState<'Timeline' | 'List'>('Timeline')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<PersonId | null>(null)
  const [texts, setTexts] = useState(nudgeText)

  const save = (next: FollowUp[]) => { setList(next); setDueFollowUps(next.filter((f) => f.due <= TODAY).length) }
  const due = list.filter((f) => f.due <= TODAY)

  // Try again can be pressed much later, so it looks at the connection as it is then.
  const offline = useRef(false)
  offline.current = problem === 'offline'
  const nudge = (f: FollowUp) => {
    if (offline.current) { failed(`Couldn’t send the nudge to ${person(f.from).name}`, () => nudge(f)); return }
    const before = list
    save([...list.filter((x) => x !== f), { ...f, sent: TODAY, due: TODAY + 3 }].sort((a, b) => a.due - b.due))
    setEditing(null)
    toast(`Nudge sent to ${person(f.from).name}. Next check in 3 days`, () => save(before))
  }

  return (
    <div className="content followups">
      <div className="intro">
        <div className="grow"><h1 className="t-title">{!list.length ? 'Follow ups' : due.length ? `${due.length} ${due.length === 1 ? 'follow-up is' : 'follow-ups are'} due` : 'No follow-ups are due'}</h1><p>Relay tracks every email where you are waiting for an answer.</p></div>
        <Segments label="View" options={['Timeline', 'List'] as const} value={view} onChange={setView} />
        <Button icon="plus" aria-expanded={adding} onClick={() => setAdding(!adding)}>Add follow-up</Button>
      </div>

      {adding && <AddForm onCancel={() => setAdding(false)} onAdd={(f) => { save([...list, f].sort((a, b) => a.due - b.due)); setAdding(false); toast(`Tracking ${person(f.from).name}`) }} />}

      {!list.length ? (
        <Blank><Empty name="follow-ups" title="Nobody owes you a reply" actions={<Button kind="primary" icon="plus" onClick={() => setAdding(true)}>Add follow-up</Button>}>
          When you send something that needs an answer, add a follow-up. It shows here until they reply.
        </Empty></Blank>
      ) : view === 'Timeline' ? <Timeline list={list} /> : (
        <ul className="panel fu-list">
          {list.map((f) => {
            const s = status(f)
            return <li key={f.from + f.subject} className="row" style={{ gap: 10 }}><Avatar id={f.from} /><div className="grow"><p className="t-strong">{person(f.from).name}</p><p className="t-caption c-soft">{f.subject}</p></div><span className="t-small c-faint">Sent {f.sent} December</span><span className={`t-small ${s.cls}`} style={{ width: 84, textAlign: 'right' }}>{s.text}</span></li>
          })}
        </ul>
      )}

      {list.length > 0 && <div className="row nudge-head">
        <h2 className="t-heading">Nudges ready to send</h2>
        <ul className="legend" style={{ gap: 16 }}>
          <li><i className="dot" style={{ background: 'var(--blue)' }} />You sent</li>
          <li><i style={{ background: 'var(--violet)' }} />Waiting on them</li>
          <li><i style={{ background: 'var(--yellow)' }} />Overdue, your move</li>
        </ul>
      </div>}

      {!list.length ? null : due.length ? (
        <div className="columns fill nudges">
          {due.slice(0, 3).map((f, i) => {
            const name = person(f.from).name
            const text = texts[f.from] ?? `Hi ${name.split(' ')[0]}, checking in on “${f.subject}”. Is there anything you need from me?`
            return (
              <section key={f.from} className="card grow" style={{ gap: 12 }}>
                <div className="row" style={{ gap: 10 }}><Avatar id={f.from} /><div><h3 className="t-strong">{name}</h3><p className="t-caption c-faint">Sent {days(TODAY - f.sent)} ago</p></div></div>
                {editing === f.from
                  ? <textarea autoFocus className="t-reading nudge-text" aria-label={`Nudge to ${name}`} value={text} onChange={(e) => setTexts({ ...texts, [f.from]: e.target.value })} />
                  : <p className="t-reading nudge-text">{text}</p>}
                <div className="row"><Button kind={i ? 'secondary' : 'primary'} icon="send" onClick={() => nudge(f)}>Send nudge</Button><Button kind="quiet" onClick={() => setEditing(editing === f.from ? null : f.from)}>{editing === f.from ? 'Done' : 'Edit'}</Button></div>
              </section>
            )
          })}
        </div>
      ) : <div className="card empty"><h3 className="t-heading">Every nudge is out</h3><p>Relay will write the next one when an answer is late.</p></div>}
    </div>
  )
}

const SPAN = LAST - FIRST + 1
const DayRow = () => (
  <div className="tl-row tl-head t-caption c-faint" role="row">
    <span role="columnheader">December</span>
    <span className="tl-plot" role="columnheader">
      {Array.from({ length: SPAN }, (_, i) => FIRST + i).map((d) => <span key={d} className={d === TODAY ? 'c-blue' : ''}>{d === TODAY ? 'Today' : d}</span>)}
    </span>
    <span role="columnheader"><span className="sr">Status</span></span>
  </div>
)

/** The timeline before there is anything on it. */
const Blank = ({ children }: { children: ReactNode }) => (
  <div className="panel timeline is-empty">
    <div aria-hidden><DayRow /></div>
    <div className="tl-blank"><div className="tl-row" aria-hidden><span /><span className="tl-plot" /><span /></div>{children}</div>
  </div>
)

function Timeline({ list }: { list: FollowUp[] }) {
  // Position of a day's centre as a percentage of the plot; each of the 15 days is one equal column.
  const mid = (d: number) => ((Math.min(d, LAST) - FIRST + 0.5) / SPAN) * 100
  // On narrow screens the plot scrolls, so start with today in view.
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = box.current
    const today = el?.querySelector<HTMLElement>('.tl-head .c-blue')
    if (el && today) el.scrollLeft += today.getBoundingClientRect().right - el.getBoundingClientRect().right + 72
  }, [])
  return (
    <div ref={box} className="panel timeline" role="table" aria-label="Follow-ups in December">
      <DayRow />
      {list.map((f, i) => {
        const s = status(f)
        const late = f.due < TODAY
        const bar = (from: number, to: number, color: string, faded?: boolean): CSSProperties => ({ left: `calc(${mid(from)}% ${faded || from !== f.sent ? '+ 2px' : '+ 0px'})`, width: `calc(${mid(to) - mid(from)}% - ${from === f.sent ? 0 : 2}px)`, background: color, opacity: faded ? 0.25 : 1 })
        return (
          <div className="tl-row" role="row" key={f.from + f.subject}>
            <div className="row" role="cell" style={{ gap: 10 }}><Avatar id={f.from} /><div className="grow"><p className="t-strong">{person(f.from).name}</p><p className="t-caption c-soft cut">{f.subject}</p></div></div>
            <div className="tl-plot" role="cell" style={{ '--i': i } as CSSProperties}>
              <span className="sr">Sent {f.sent} December, due {f.due} December</span>
              <b style={bar(f.sent, late ? f.due : TODAY, 'var(--violet)')} />
              {late && <b style={bar(f.due, TODAY, 'var(--yellow)')} />}
              {f.due > TODAY && <b style={bar(TODAY, f.due, 'var(--violet)', true)} />}
              <i className="tl-sent" style={{ left: `${mid(f.sent)}%` }} />
              <i className="tl-due" style={{ left: `${mid(f.due)}%`, borderColor: f.due > TODAY ? 'var(--violet)' : 'var(--amber-text)' }} />
            </div>
            <span className={`t-small ${s.cls}`} role="cell">{s.text}</span>
          </div>
        )
      })}
    </div>
  )
}

function AddForm({ onAdd, onCancel }: { onAdd: (f: FollowUp) => void; onCancel: () => void }) {
  const [from, setFrom] = useState<PersonId>('ada')
  const [subject, setSubject] = useState('')
  const [due, setDue] = useState(30)
  return (
    <form className="card fu-form" onSubmit={(e) => { e.preventDefault(); onAdd({ from, subject: subject.trim(), sent: TODAY, due }) }}>
      <label className="field"><span>Waiting on</span><select value={from} onChange={(e) => setFrom(e.target.value as PersonId)}>{(['ada', 'dayo', 'halima', 'priya', 'tolu', 'northbank'] as PersonId[]).map((id) => <option key={id} value={id}>{person(id).name}</option>)}</select></label>
      <label className="field grow"><span>About</span><input autoFocus required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject of the email" /></label>
      <label className="field"><span>Answer due</span><select value={due} onChange={(e) => setDue(Number(e.target.value))}>{[28, 29, 30, 31].map((d) => <option key={d} value={d}>{d} December</option>)}</select></label>
      <Button kind="primary" type="submit">Track it</Button>
      <Button kind="quiet" onClick={onCancel}>Cancel</Button>
    </form>
  )
}
