import { useRef, useState } from 'react'
import { useStore } from '../store'
import { useSwapFade } from '../motion'
import { person } from '../data/people'
import { waiting, type Waiting } from '../data/waiting'
import { AllDone } from '../components/AllDone'
import { Avatar, Button, Icon, Lane, LaneLegend, MoreMenu, Tag } from '../components/ui'

const styles = ['Shorter', 'Warmer', 'More formal'] as const
type Style = (typeof styles)[number]

/** Rewrites the canned draft in one of three voices. */
function compose(w: Waiting, style: Style | null) {
  const first = person(w.from).name.split(' ')[0]
  if (style === 'Shorter') return [`Hi ${first},`, w.draft[0].split(/(?<=\.) /)[0], 'Joshua']
  if (style === 'Warmer') return [`Hi ${first},`, 'Thanks for your patience on this one.', ...w.draft, 'Have a good rest of the week,', 'Joshua']
  if (style === 'More formal') return [`Dear ${first},`, 'Thank you for your message.', ...w.draft, 'Kind regards,', 'Joshua Egwu']
  return [`Hi ${first},`, ...w.draft, 'Joshua']
}

const PAGE = 7

export function NeedsReply() {
  const { queue, setQueue, toast, openMail } = useStore()
  const [picked, setPicked] = useState(queue[0])
  const [answered, setAnswered] = useState(5)
  const [all, setAll] = useState(false)
  const [style, setStyle] = useState<Style | null>(null)
  const [edit, setEdit] = useState<string | null>(null)

  const items = queue.map((id) => waiting.find((w) => w.id === id)!)
  const now = items.find((w) => w.id === picked) ?? items[0]
  const card = useRef<HTMLElement>(null)
  useSwapFade(card, now?.id)
  if (!now) return <AllDone />

  const from = person(now.from)
  const lines = compose(now, style)
  const words = (edit ?? lines.join(' ')).trim().split(/\s+/).length
  const long = items.filter((w) => w.tone === 'red').length
  const shown = all ? items : items.slice(0, PAGE)

  const pick = (id: string | undefined) => { setPicked(id ?? ''); setStyle(null); setEdit(null) }
  const finish = (note: string, counts: boolean) => {
    const before = queue
    const at = queue.indexOf(now.id)
    setQueue((q) => q.filter((id) => id !== now.id))
    pick(queue[at + 1] ?? queue[at - 1])
    if (counts) setAnswered((n) => n + 1)
    toast(note, () => { setQueue(() => before); pick(now.id); if (counts) setAnswered((n) => n - 1) })
  }

  return (
    <div className="content">
      <div className="intro" style={{ gap: 16 }}>
        <div className="grow">
          <h1 className="t-title">{items.length} {items.length === 1 ? 'person is' : 'people are'} waiting on you</h1>
          <p>{long ? `${['', 'One has', 'Two have', 'Three have'][long]} waited two days or more. Start there.` : 'Nobody has waited two days or more.'}</p>
        </div>
        <div className="row t-small c-soft" style={{ gap: 10 }}>
          {answered} answered today
          <div className="bar" style={{ width: 160 }}><span style={{ width: `${(answered / (answered + items.length)) * 100}%` }} /></div>
        </div>
      </div>

      <div className="columns fill">
        <section className="panel queue" aria-label="Reply queue">
          <div className="queue-head"><p className="grow t-small c-soft">Longest wait first</p><LaneLegend waiting="on-you" /></div>
          <ul>
            {shown.map((w, i) => (
              <li key={w.id}>
                <button type="button" aria-current={w.id === now.id} onClick={() => pick(w.id)}>
                  <span className="row" style={{ gap: 10 }}>
                    <Avatar id={w.from} />
                    <span className="grow"><span className="t-strong" style={{ display: 'block' }}>{person(w.from).name}</span><span className="t-small c-soft cut" style={{ display: 'block' }}>{w.subject}</span></span>
                    <Tag tone={w.tone}>{w.wait}</Tag>
                  </span>
                  <Lane data={w.lane} index={i} />
                </button>
              </li>
            ))}
          </ul>
          {items.length > PAGE && <button type="button" className="link t-small more" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show ${items.length - PAGE} more`}</button>}
        </section>

        <section ref={card} className="card reply-now" aria-label="Reply">
          <div className="row" style={{ gap: 12 }}>
            <Avatar id={now.from} size={40} />
            <div className="grow"><h2 className="t-title cut">{now.subject}</h2><p className="t-small c-soft cut">{from.name}, {from.email}</p></div>
            <MoreMenu items={[
              { label: 'Skip for now', icon: 'right', run: () => pick(queue[(queue.indexOf(now.id) + 1) % queue.length]) },
              { label: 'Open the conversation', icon: 'mail-open', run: () => openMail(now.from, now.subject, now.quote, now.wait) },
            ]} />
          </div>
          <p className="t-reading">“{now.quote}”</p>
          <dl className="context t-small">{now.context.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="voice">
            <div className="row t-small"><Icon name="sparkles" className="c-violet" /><h3 className="grow t-small c-violet">Draft in your voice</h3><span className="c-faint">{words} words</span></div>
            {edit === null
              ? lines.map((l, i) => <p key={i} className="t-reading">{l}</p>)
              : <textarea autoFocus className="t-reading" aria-label="Draft" value={edit} onChange={(e) => setEdit(e.target.value)} />}
            <div className="row push" role="group" aria-label="Change the tone">
              {styles.map((s) => <button key={s} type="button" aria-pressed={s === style} className={`tag ${s === style ? 'tone-violet' : 'tone-neutral'}`} onClick={() => { setStyle(s === style ? null : s); setEdit(null) }}>{s}</button>)}
            </div>
          </div>
          <div className="row" style={{ flexWrap: 'wrap' }}>
            <Button kind="primary" icon="send" onClick={() => finish(`Sent to ${from.name}`, true)}>{items.length > 1 ? 'Send and open next' : 'Send'}</Button>
            <Button onClick={() => setEdit(edit === null ? lines.join('\n\n') : null)}>{edit === null ? 'Edit draft' : 'Discard edits'}</Button>
            <span className="grow" />
            <Button kind="quiet" icon="alarm-clock" onClick={() => finish('Snoozed until tomorrow, 09:00', false)}>Snooze</Button>
            <Button kind="quiet" icon="check" onClick={() => finish('Marked as no reply needed', false)}>No reply needed</Button>
          </div>
        </section>
      </div>
    </div>
  )
}
