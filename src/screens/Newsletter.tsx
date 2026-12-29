import { useEffect, useRef, useState } from 'react'
import { read, useKept } from '../kept'
import { useStore } from '../store'
import { person, type PersonId } from '../data/people'
import { Avatar, Button, Icon, Tag } from '../components/ui'
import { flip } from '../components/MailList'
import { Empty } from '../components/Empty'
import covers from '../images/covers.png'

type Issue = { id: string; from: PersonId; day: string; title: string; cover: [left: number, top: number] }

const issues: Issue[] = [
  { id: 'n1', from: 'motion', day: 'Sat', title: 'Easing that feels like weight', cover: [-1.55, -42.97] },
  { id: 'n2', from: 'lagosletter', day: 'Fri', title: 'Nine studios to watch', cover: [-104.64, -42.97] },
  { id: 'n3', from: 'frame', day: 'Thu', title: 'Twelve frames is plenty', cover: [-207.73, -42.97] },
  { id: 'n4', from: 'type', day: 'Wed', title: 'Weight is a verb', cover: [-1.55, -240.06] },
  { id: 'n5', from: 'motion', day: 'Tue', title: 'Ship the state machine first', cover: [-104.64, -228.9] },
  { id: 'n6', from: 'frame', day: 'Mon', title: 'Loops people do not notice', cover: [-207.73, -228.9] },
]

const digest: { title: string; text: string; from: PersonId }[] = [
  { title: 'State machines are moving into design systems', text: 'Three issues covered teams shipping interactive components as one file. Motion Notes has the clearest breakdown.', from: 'motion' },
  { title: 'Variable fonts for motion', text: 'Frame Rate and Type Letter both tested weight animation. Performance was fine on mid-range phones.', from: 'frame' },
  { title: 'Portfolio hiring trends for 2027', text: 'Lagos Design Letter says recruiters open the case study with a working prototype first.', from: 'lagosletter' },
]

type Sub = { id: PersonId; opened: number; weekly: number }
const subs: Sub[] = [
  { id: 'deal', opened: 2, weekly: 14 }, { id: 'growth', opened: 6, weekly: 9 }, { id: 'breakfast', opened: 11, weekly: 5 },
  { id: 'type', opened: 48, weekly: 1 }, { id: 'frame', opened: 74, weekly: 2 }, { id: 'motion', opened: 96, weekly: 1 },
  { id: 'lagosletter', opened: 100, weekly: 1 },
]

export function Newsletter() {
  const { toast, failed, openMail, go, problem, preview } = useStore()
  const [left, setLeft] = useKept('subs', subs)
  const [seen, setSeen] = useKept<Set<string>>('issues-read', new Set())
  const [archived, setArchived] = useKept('news-archived', false)

  const rare = left.filter((s) => s.opened < 20)
  const unread = issues.filter((i) => !seen.has(i.id))

  // Try again can be pressed much later, so it looks at the connection as it is then.
  const trouble = useRef(problem)
  trouble.current = problem
  const [stuck, setStuck] = useState<PersonId[]>([])
  const names = (gone: Sub[]) => (gone.length > 1 ? `${gone.length} newsletters` : person(gone[0].id).name)
  const refuse = (gone: Sub[]) => { setStuck(gone.map((s) => s.id)); failed(`Couldn’t unsubscribe from ${names(gone)}`, () => leave(gone, true)) }
  // The preview starts with one that has already failed.
  useEffect(() => { if (problem === 'backgroundFailed') refuse([subs[0]]) }, [])

  const leave = (gone: Sub[], again?: boolean) => {
    if (trouble.current === 'offline' || (trouble.current === 'backgroundFailed' && !again)) return refuse(gone)
    const before = read<Sub[]>('subs', subs)
    setStuck([])
    setLeft(before.filter((s) => !gone.includes(s)))
    const fewer = gone.reduce((n, s) => n + s.weekly, 0)
    toast(`Unsubscribed from ${names(gone)}. That’s ${fewer} fewer emails a week`, () => setLeft(before), 10_000)
  }

  if (preview === 'empty' || (!left.length && !unread.length)) {
    return (
      <div className="content">
        <Empty level="h1" name="newsletter" title="No newsletters yet" actions={<Button onClick={() => go('help')}>See what counts as a newsletter</Button>}>
          Relay moves newsletters here as they arrive, then gives you one short digest a week.
        </Empty>
      </div>
    )
  }

  return (
    <div className="content">
      <div className="intro">
        <div className="grow"><h1 className="t-title">Newsletters</h1><p>You received 42% more this week. Read the digest, then clear the rest.</p></div>
        <Button icon="archive" disabled={archived} onClick={() => {
          setArchived(true)
          toast(`Archived ${102 - unread.length} read newsletters`, () => setArchived(false))
        }}>Archive all read</Button>
      </div>
      <div className="columns fill">
        <div className="stack grow" style={{ gap: 16 }}>
          <section className="card fill" style={{ gap: 12 }}>
            <div className="row"><Icon name="sparkles" className="c-violet" /><h2 className="t-heading grow">What 102 newsletters said this week</h2><span className="t-small c-faint">4 min read</span></div>
            <ul className="news-digest">
              {digest.map((d) => (
                <li key={d.title}>
                  <button type="button" onClick={() => openMail(d.from, d.title, d.text, 'This week')}>
                    <span className="grow stack" style={{ gap: 2 }}><span className="t-strong">{d.title}</span><span className="t-small c-soft">{d.text}</span></span>
                    <Icon name="right" className="c-soft" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <div className="row"><h2 className="t-heading grow">Unread issues</h2><button type="button" className="link t-small" onClick={() => go('all-emails')}>See all</button></div>
          {unread.length ? (
            <ul className="issues">
              {unread.map((i) => (
                <li key={i.id}>
                  <button type="button" className="card issue" onClick={() => { setSeen(flip(seen, i.id)); openMail(i.from, i.title, `This is the ${i.day} issue of ${person(i.from).name}.`, i.day) }}>
                    <span className="cover"><img src={covers} alt="" style={{ left: `${i.cover[0]}%`, top: `${i.cover[1]}%` }} /></span>
                    <span className="stack" style={{ gap: 2 }}>
                      <span className="row t-caption"><span className="grow c-soft">{person(i.from).name}</span><span className="c-faint">{i.day}</span></span>
                      <span className="t-strong">{i.title}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <div className="empty card"><h3 className="t-heading">You have read every issue</h3><p>New ones appear here as they arrive.</p></div>}
        </div>
        <section className="card subs" style={{ gap: 12 }}>
          <div className="card-head"><h2 className="t-heading grow">Your subscriptions</h2><Tag>{24 - (subs.length - left.length)}</Tag></div>
          <ul>
            {left.map((s) => (
              <li key={s.id}>
                <Avatar id={s.id} size={30} />
                <div className="grow stack" style={{ gap: 5 }}>
                  <div className="row"><span className="grow t-small">{person(s.id).name}</span>{stuck.includes(s.id) ? <span className="t-caption c-red">Still subscribed</span> : <span className="t-caption c-faint">{s.opened}% opened</span>}</div>
                  <div className="row"><span className="open-rate"><i style={{ width: `${Math.max(s.opened, 3.3)}%`, background: s.opened < 20 ? 'var(--red-text)' : s.opened < 60 ? 'var(--yellow)' : 'var(--green)' }} /></span><span className="t-caption c-faint">{s.weekly} a week</span></div>
                </div>
                {s.opened < 20 && <Button aria-label={`Unsubscribe from ${person(s.id).name}`} onClick={() => leave([s])}>Unsubscribe</Button>}
              </li>
            ))}
          </ul>
          {rare.length > 0 && (
            <div className="push stack" style={{ gap: 12, alignItems: 'flex-start' }}>
              <p className="hint tone-amber t-small">You rarely open {rare.length} of these. Leaving {rare.length > 1 ? 'them' : 'it'} removes {rare.reduce((n, s) => n + s.weekly, 0)} emails a week.</p>
              <Button kind="primary" icon="user-minus" onClick={() => leave(rare)}>{rare.length > 1 ? `Unsubscribe from all ${rare.length}` : `Unsubscribe from ${person(rare[0].id).name}`}</Button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
