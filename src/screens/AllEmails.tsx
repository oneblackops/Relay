import { useState } from 'react'
import { useKept } from '../kept'
import { useStore } from '../store'
import { moveTo } from '../data/boxes'
import { person } from '../data/people'
import { waiting } from '../data/waiting'
import { BulkBar, flip, MailList, type Mail } from '../components/MailList'
import { Empty } from '../components/Empty'
import { Button, Check, Icon, Pick, Segments, type Tone } from '../components/ui'

const labels = { Primary: 'blue', Clients: 'violet', Team: 'neutral', Automations: 'amber', Subscriptions: 'green' } as const satisfies Record<string, Tone>
type Label = keyof typeof labels
type Row = Mail & { file?: boolean }

const row = (id: string, from: Mail['from'], subject: string, snippet: string, tag: Label, time: string, more: Partial<Row> = {}): Row => ({ id, from, subject, snippet, tag, tone: labels[tag], time, ...more })

const first: Row[] = [
  row('a1', 'jane', 'Spring campaign timeline', 'Can you confirm the dates by Tuesday, and will the Rive files be ready', 'Clients', '09:12', { unread: true }),
  row('a2', 'efe', 'Payment schedule', 'Second milestone is ready to invoice whenever you are', 'Primary', '08:55', { unread: true }),
  row('a3', 'figma', 'Weekly file activity', '6 files changed in your team this week', 'Automations', '07:30'),
  row('a4', 'deal', 'Last chance for the year-end bundle', '40 templates, one price, ends tonight', 'Subscriptions', '06:02'),
  row('a5', 'samantha', 'Homepage copy, round three', 'I left comments on the hero section and the pricing table', 'Clients', 'Sat', { unread: true }),
  row('a6', 'halima', 'Interview on Thursday', 'Zoom link and the brief are attached for you to read ahead', 'Primary', 'Sat', { file: true }),
  row('a7', 'tolu', 'Studio closed until 4 January', 'No reply needed, enjoy the break', 'Team', 'Sat'),
  row('a8', 'motion', 'Easing that feels like weight', 'Issue 88 looks at why spring curves read as physical', 'Subscriptions', 'Sat'),
  row('a9', 'ada', 'Invoice 2041', 'Could you approve this before Monday so it clears in time', 'Primary', 'Fri', { unread: true, file: true }),
  row('a10', 'priya', 'January demo guest list', 'I need the final names to print the badges', 'Team', 'Fri'),
  row('a11', 'northbank', 'Signed statement of work', 'Countersigned copy attached for your records', 'Clients', 'Tue', { file: true }),
  row('a12', 'calendar', 'Kickoff moved to 6 January', 'Jane Doe changed the time of this event', 'Automations', 'Tue'),
  row('a13', 'studio', 'Re: Design feedback', 'Thanks, passing this on to the team', 'Clients', 'Mon'),
]
const second: Row[] = waiting.filter((w) => !first.some((m) => m.subject === w.subject)).slice(0, 13).map((w) => row(w.id, w.from, w.subject, w.quote, 'Primary', 'Mon', { unread: true }))
const seed = [...first, ...second]

const views = ['All', 'Unread', 'With files', 'From people'] as const
const times = ['This week', 'Today', 'Before today', 'All time'] as const
const labelOptions = ['Any label', ...Object.keys(labels)] as ('Any label' | Label)[]
const labelWords: Record<Label, string> = { Primary: 'in Primary', Clients: 'from clients', Team: 'from your team', Automations: 'from automations', Subscriptions: 'from subscriptions' }
const orders = ['Newest first', 'Oldest first'] as const
const SIZE = 13

export function AllEmails() {
  const { toast, preview } = useStore()
  // The preview pretends that no client email is unread, until you change a filter.
  const start0 = preview === 'empty'
  const [mails, setMails] = useKept('all-emails', seed)
  const [selected, setSelected] = useState<Set<string>>(new Set(['a3', 'a4']))
  const [view, setView] = useState<(typeof views)[number]>(start0 ? 'Unread' : 'All')
  const [time, setTime] = useState<(typeof times)[number]>('This week')
  const [label, setLabel] = useState<(typeof labelOptions)[number]>(start0 ? 'Clients' : 'Any label')
  const [order, setOrder] = useState<(typeof orders)[number]>('Newest first')
  const [page, setPage] = useState(0)
  const [labelling, setLabelling] = useState(false)

  // Any filter change starts again from the first page with nothing selected.
  const refilter = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPage(0); setSelected(new Set()) }

  const found = mails.filter((m) => !(start0 && view === 'Unread' && label === 'Clients')
    && (view === 'All' || (view === 'Unread' && m.unread) || (view === 'With files' && m.file) || (view === 'From people' && person(m.from).portrait))
    && (label === 'Any label' || m.tag === label)
    && (time === 'This week' || time === 'All time' || (time === 'Today') === m.time.includes(':')))
  if (order === 'Oldest first') found.reverse()
  const narrow = Number(view !== 'All') + Number(label !== 'Any label')
  const filtered = narrow > 0 || time !== 'This week'
  const clear = () => { setView('All'); setTime('This week'); setLabel('Any label'); setPage(0) }
  const none = `No ${view === 'Unread' ? 'unread emails' : 'emails'}${view === 'With files' ? ' with files' : view === 'From people' ? ' from people' : ''}${label === 'Any label' ? '' : ` ${labelWords[label]}`}`
  const period = { 'This week': ' this week', Today: ' today', 'Before today': ' before today', 'All time': '' }[time]
  const start = Math.min(page, Math.max(0, Math.ceil(found.length / SIZE) - 1)) * SIZE
  const shown = found.slice(start, start + SIZE)
  const picked = shown.filter((m) => selected.has(m.id)).length
  const total = filtered ? found.length : 1279 - (seed.length - mails.length)

  const change = (text: string, next: Row[], undo?: () => void) => {
    const before = mails
    setMails(next); setSelected(new Set()); setLabelling(false)
    toast(text, () => { undo?.(); setMails(before) })
  }
  const count = `${picked} ${picked === 1 ? 'email' : 'emails'}`
  const rest = mails.filter((m) => !selected.has(m.id))
  const file = (box: Parameters<typeof moveTo>[0]) => moveTo(box, mails.filter((m) => selected.has(m.id)))

  return (
    <div className="content">
      <div className="row wrap">
        <Segments label="Show" options={views} value={view} onChange={refilter(setView)} />
        <span className="grow" />
        <Pick icon="calendar" label="Received" options={times} value={time} onChange={refilter(setTime)} />
        <Pick icon="tag" label="Label" on={label !== 'Any label'} options={labelOptions} value={label} onChange={refilter(setLabel)} />
        <Pick icon="filter" label="Sort" options={orders} value={order} onChange={refilter(setOrder)} />
      </div>
      <section className="panel list fill" aria-label="All mail">
        {picked ? (
          <BulkBar docked count={picked} actions={[
            { label: 'Delete', icon: 'trash', run: () => change(`Moved ${count} to Trash`, rest, file('trash')) },
          ]}>
            <button type="button" className="t-small" onClick={() => change(`Archived ${count}`, rest, file('archive'))}><Icon name="archive" size={14} />Archive</button>
            <button type="button" className="t-small" onClick={() => change(`Snoozed ${count} until tomorrow, 09:00`, rest, file('snoozed'))}><Icon name="alarm-clock" size={14} />Snooze</button>
            <div className="label-pick" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setLabelling(false) }} onKeyDown={(e) => e.key === 'Escape' && setLabelling(false)}>
              <button type="button" className="t-small" aria-expanded={labelling} onClick={() => setLabelling(!labelling)}><Icon name="tag" size={14} />Label</button>
              {labelling && (
                <div className="pop">
                  {(Object.keys(labels) as Label[]).map((l) => (
                    <button key={l} type="button" className="item t-small" onClick={() => change(`Labelled ${count} ${l}`, mails.map((m) => (selected.has(m.id) ? { ...m, tag: l, tone: labels[l] } : m)))}>{l}</button>
                  ))}
                </div>
              )}
            </div>
          </BulkBar>
        ) : shown.length > 0 && (
          <div className="bulk is-idle t-small"><Check checked={false} label="Select all on this page" onChange={() => setSelected(new Set(shown.map((m) => m.id)))} />Select all</div>
        )}
        {shown.length
          ? <MailList mails={shown} selected={selected} onSelect={(id) => setSelected(flip(selected, id))} onOpen={(m) => setMails(mails.map((x) => (x.id === m.id ? { ...x, unread: false } : x)))} />
          : (
            <Empty name="no-match" title={none} actions={<><Button kind="primary" icon="x" onClick={clear}>Clear filters</Button>{time !== 'All time' && <Button onClick={() => setTime('All time')}>Show all time</Button>}</>}>
              {narrow > 1 ? `Nothing${period} matches both filters. Remove one, or clear them all.` : `Nothing${period} matches. Look further back, or clear the filters.`}
            </Empty>
          )}
        {shown.length > 0 && <div className="pager">
          <p className="grow t-small c-faint">{`${start + 1} to ${start + shown.length} of ${total.toLocaleString('en')}${filtered ? ' matches' : ' this week'}`}</p>
          <Button kind="quiet" disabled={!start} onClick={() => { setPage(page - 1); setSelected(new Set()) }}>Previous</Button>
          <Button disabled={start + SIZE >= found.length} onClick={() => { setPage(page + 1); setSelected(new Set()) }}>Next</Button>
        </div>}
      </section>
    </div>
  )
}
