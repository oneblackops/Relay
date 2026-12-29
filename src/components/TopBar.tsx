import { useEffect, useRef, useState } from 'react'
import { useStore, type Route } from '../store'
import { person, type PersonId } from '../data/people'
import { waiting } from '../data/waiting'
import { keep, useKept } from '../kept'
import { Art } from './Empty'
import { Avatar, Badge, Button, Icon, IconButton, type IconName, type Tone } from './ui'

type Hit = { key: string; from: PersonId; title: string; note: string; open: () => void }

function Search() {
  const { threads, setThreadId, go, openMail } = useStore()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(0)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest('input, textarea, select')
      if ((e.key === '/' && !typing) || (e.key === 'k' && (e.metaKey || e.ctrlKey))) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  const words = q.trim().toLowerCase()
  const match = (...parts: string[]) => parts.join(' ').toLowerCase().includes(words)
  const hits: Hit[] = !words ? [] : [
    ...threads.filter((t) => match(person(t.from).name, t.subject, t.snippet)).map((t) => ({
      key: t.id, from: t.from, title: t.subject, note: person(t.from).name, open: () => { setThreadId(t.id); go('smart-inbox') },
    })),
    ...waiting.filter((w) => !threads.some((t) => t.id === w.id) && match(person(w.from).name, w.subject)).map((w) => ({
      key: w.id, from: w.from, title: w.subject, note: person(w.from).name, open: () => openMail(w.from, w.subject, w.quote, w.wait),
    })),
  ].slice(0, 6)

  const choose = (h: Hit) => { h.open(); setQ(''); setOpen(false); input.current?.blur() }

  return (
    <div className="search" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <label>
        <Icon name="search" className="c-soft" />
        <input
          ref={input} type="search" value={q} placeholder="Search email, contacts or anything" aria-label="Search"
          onFocus={() => setOpen(true)}
          onChange={(e) => { setQ(e.target.value); setAt(0); setOpen(true) }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') { setQ(''); e.currentTarget.blur() }
            if (e.key === 'ArrowDown') { e.preventDefault(); setAt((i) => Math.min(i + 1, hits.length - 1)) }
            if (e.key === 'ArrowUp') { e.preventDefault(); setAt((i) => Math.max(i - 1, 0)) }
            if (e.key === 'Enter' && hits[at]) choose(hits[at])
          }}
        />
      </label>
      {open && words && (
        <div className="pop">
          {hits.map((h, i) => (
            <button key={h.key} type="button" className={`item ${i === at ? 'is-active' : ''}`} onClick={() => choose(h)}>
              <Avatar id={h.from} size={28} />
              <span className="grow"><span className="cut" style={{ display: 'block' }}>{h.title}</span><span className="t-caption c-faint">{h.note}</span></span>
            </button>
          ))}
          {!hits.length && <p className="none t-small c-soft">Nothing matches “{q.trim()}”. Try a name or a word from the subject.</p>}
        </div>
      )}
    </div>
  )
}

const news: { tone: Tone; icon: IconName; text: string; to: Route }[] = [
  { tone: 'amber', icon: 'clock', text: 'Kemi Bello’s quote is due today', to: 'follow-ups' },
  { tone: 'violet', icon: 'reply', text: 'James Greer has waited 3 days', to: 'needs-reply' },
  { tone: 'blue', icon: 'alarm-clock', text: 'Milestone two receipt is back at 17:00', to: 'snoozed' },
]

function Bell() {
  const { go, preview } = useStore()
  const [open, setOpen] = useState(preview === 'no-notifications')
  // Opening a notification deals with it, so the list can run out.
  const [read, setRead] = useKept<string[]>('news-read', [])
  const left = preview === 'no-notifications' ? [] : news.filter((n) => !read.includes(n.text))
  useEffect(() => { if (preview === 'no-notifications') setOpen(true) }, [preview])
  return (
    <div className="bell" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <IconButton icon="bell" label="Notifications" aria-expanded={open} onClick={() => setOpen(!open)} />
      {open && (
        <div className={`pop ${left.length ? '' : 'is-empty'}`}>
          {!left.length && (
            <>
              <h2 className="t-heading">Notifications</h2>
              <Art name="notifications" />
              <p className="t-heading">Nothing new</p>
              <p className="t-small c-soft">Relay only tells you when it’s your turn, or when a follow-up is due.</p>
              <Button onClick={() => { keep('settings-section', 'Notifications'); go('settings'); setOpen(false) }}>Choose what you hear about</Button>
            </>
          )}
          {left.map((n) => (
            <button key={n.text} type="button" className="item t-small" onClick={() => { setRead([...read, n.text]); go(n.to); setOpen(false) }}>
              <Badge tone={n.tone} icon={n.icon} /><span className="grow">{n.text}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function TopBar({ title, onMenu }: { title: string; onMenu: () => void }) {
  const { route, compose, go } = useStore()
  const menu = <button type="button" className="icon-btn menu-btn" aria-label="Open menu" onClick={onMenu}><Icon name="panel" /></button>
  if (route === 'new-email') {
    return (
      <header className="topbar">
        {menu}
        <h1 className="t-heading grow">{title}</h1>
        <IconButton icon="undo" label="Back" onClick={() => history.back()} />
        <IconButton icon="x" label="Close" onClick={() => go('smart-inbox')} />
      </header>
    )
  }
  return (
    <header className="topbar">
      {menu}
      <h1 className="t-heading grow">{title}</h1>
      <Search />
      <Bell />
      <Button kind="primary" icon="file-pen" aria-label="New email" onClick={() => compose()}>New email</Button>
    </header>
  )
}
