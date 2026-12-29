import { useRef, useState } from 'react'
import { useKept } from '../kept'
import { useStore } from '../store'
import { person, type PersonId } from '../data/people'
import { flip, MailList, type Mail } from '../components/MailList'
import { Empty } from '../components/Empty'
import { Avatar, Button, Icon, Toggle } from '../components/ui'
import starFill from '../images/icons/star-fill.svg'

type Rule = 'Deadlines' | 'Money and contracts' | 'Key people' | 'Calendar changes' | 'Shipping updates'

const seed: (Mail & { rule: Rule })[] = [
  { id: '1', section: 'Today', from: 'jane', subject: 'Spring campaign timeline', snippet: 'Confirm the dates by Tuesday', tag: 'Deadline', tone: 'red', time: '09:12', unread: true, rule: 'Deadlines' },
  { id: '2', section: 'Today', from: 'efe', subject: 'Payment schedule', snippet: 'Second milestone is ready to invoice', tag: 'Money', tone: 'green', time: '08:55', unread: true, rule: 'Money and contracts' },
  { id: '3', section: 'Yesterday', from: 'samantha', subject: 'Homepage copy, round three', snippet: 'Comments on the hero section', tag: 'Key person', tone: 'violet', time: 'Sat', unread: true, rule: 'Key people' },
  { id: '4', section: 'Yesterday', from: 'halima', subject: 'Interview on Thursday', snippet: 'Zoom link and the brief', tag: 'Calendar', tone: 'blue', time: 'Sat', rule: 'Calendar changes' },
  { id: '5', section: 'Earlier this week', from: 'ada', subject: 'Invoice 2041', snippet: 'Could you approve this', tag: 'Money', tone: 'green', time: 'Fri', unread: true, rule: 'Money and contracts' },
  { id: '6', section: 'Earlier this week', from: 'priya', subject: 'January demo guest list', snippet: 'Need final names', tag: 'Deadline', tone: 'red', time: 'Fri', rule: 'Deadlines' },
  { id: '7', section: 'Earlier this week', from: 'james', subject: 'Contract redlines', snippet: 'Two clauses need your call', tag: 'Deadline', tone: 'red', time: 'Thu', unread: true, rule: 'Deadlines' },
  { id: '8', section: 'Earlier this week', from: 'sarah', subject: 'Re: Project proposal', snippet: 'Budget is with finance', tag: 'Key person', tone: 'violet', time: 'Wed', rule: 'Key people' },
  { id: '9', section: 'Earlier this week', from: 'northbank', subject: 'Signed statement of work', snippet: 'Countersigned copy attached', tag: 'Contract', tone: 'amber', time: 'Tue', rule: 'Money and contracts' },
  { id: '10', section: 'Earlier this week', from: 'lagos', subject: 'Poster samples shipped', snippet: 'Arriving on Tuesday', tag: 'Shipping', tone: 'neutral', time: 'Tue', rule: 'Shipping updates' },
]

const rules: [Rule, string][] = [
  ['Deadlines', 'A date inside the next 7 days'],
  ['Money and contracts', 'Invoices, quotes, signatures'],
  ['Key people', 'Anyone on your list below'],
  ['Calendar changes', 'Moved or cancelled meetings'],
  ['Shipping updates', 'Parcels and deliveries'],
]

export function Important() {
  const { toast, preview } = useStore()
  const rulesCard = useRef<HTMLElement>(null)
  const [mails, setMails] = useKept('important', seed)
  const [on, setOn] = useKept<Set<string>>('rules', new Set(['Deadlines', 'Money and contracts', 'Key people', 'Calendar changes']))
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [stars, setStars] = useKept<Set<string>>('key-people', new Set(['jane', 'james', 'samantha', 'sarah']))
  const [editing, setEditing] = useState(false)

  const shown = preview === 'empty' ? [] : mails.filter((m) => on.has(m.rule) && (m.rule !== 'Key people' || stars.has(m.from)))
  const candidates: PersonId[] = editing ? ['jane', 'james', 'samantha', 'sarah', 'ada', 'efe', 'halima'] : ([...stars] as PersonId[])
  const targets = selected.size ? selected : new Set(shown.map((m) => m.id))
  const unread = shown.some((m) => m.unread && targets.has(m.id))

  return (
    <div className="content">
      <div className="intro">
        <div className="grow"><h1 className="t-title">Important</h1><p>{shown.length ? `${shown.length} ${shown.length === 1 ? 'email' : 'emails'} this week that Relay thinks you should not miss.` : 'Deadlines, money and key people, picked out for you.'}</p></div>
        {shown.length > 0 && <Button icon="check" disabled={!unread} onClick={() => {
          const before = mails
          setMails(mails.map((m) => (targets.has(m.id) ? { ...m, unread: false } : m)))
          setSelected(new Set())
          toast(selected.size ? `Marked ${selected.size} read` : 'All marked read', () => setMails(before))
        }}>{selected.size ? `Mark ${selected.size} read` : 'Mark all read'}</Button>}
      </div>
      <div className={`columns ${shown.length ? '' : 'fill'}`} style={{ alignItems: shown.length ? 'flex-start' : 'stretch' }}>
        <section className={`panel grow important-list ${shown.length ? '' : 'list'}`} aria-label="Important mail">
          {shown.length
            ? <MailList mails={shown} selected={selected} onSelect={(id) => setSelected(flip(selected, id))} onOpen={(m) => setMails(mails.map((x) => (x.id === m.id ? { ...x, unread: false } : x)))} />
            : (
              <Empty name="important" title="Nothing important this week" actions={<Button icon="settings" onClick={() => {
                // Straight to the first rule that is off, or the first rule.
                const card = rulesCard.current!
                card.scrollIntoView({ block: 'nearest' })
                ;(card.querySelector<HTMLElement>('[aria-checked="false"]') ?? card.querySelector<HTMLElement>('[role="switch"]'))?.focus({ focusVisible: true } as FocusOptions)
              }}>Edit rules</Button>}>
                Relay flags email using the rules on the right. Turn on more rules to catch more.
              </Empty>
            )}
        </section>
        <div className="stack rail" style={{ gap: 16 }}>
          <section ref={rulesCard} className="card" style={{ gap: 12 }}>
            <div className="card-head"><h2 className="t-heading">Why mail lands here</h2></div>
            <ul className="ruled">
              {rules.map(([name, note]) => (
                <li key={name} className="row" style={{ gap: 12 }}><div className="grow stack" style={{ gap: 1 }}><p className="t-small">{name}</p><p className="t-caption c-faint">{note}</p></div><Toggle on={on.has(name)} label={name} onChange={() => setOn(flip(on, name))} /></li>
              ))}
            </ul>
          </section>
          <section className="card" style={{ gap: 12 }}>
            <div className="card-head"><h2 className="t-heading grow">Key people</h2><button type="button" className="link t-small" onClick={() => setEditing(!editing)}>{editing ? 'Done' : 'Edit'}</button></div>
            {candidates.map((id) => (
              <div key={id} className="row t-small" style={{ gap: 10 }}>
                <Avatar id={id} size={28} /><span className="grow">{person(id).name}</span>
                {editing
                  ? <button type="button" className="bare-btn" aria-pressed={stars.has(id)} aria-label={`Key person: ${person(id).name}`} onClick={() => setStars(flip(stars, id))}>{stars.has(id) ? <img src={starFill} alt="" width={14} height={14} /> : <Icon name="star" size={14} className="c-faint" />}</button>
                  : <img src={starFill} alt="" width={14} height={14} />}
              </div>
            ))}
            {!candidates.length && <p className="t-small c-soft">Nobody yet. Choose Edit to add someone.</p>}
          </section>
        </div>
      </div>
    </div>
  )
}
