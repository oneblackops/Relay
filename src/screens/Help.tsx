import { useRef, useState } from 'react'
import { useStore } from '../store'
import { useKept } from '../kept'
import { shortcuts, topics, type Guide, type Topic } from '../data/guides'
import { Badge, Button, Icon } from '../components/ui'

const popular = ['Connect Gmail', 'Change reply tone', 'Recover a deleted email']

/** Short words like "a" and "to" would match every guide. */
const find = (q: string) => {
  const words = q.toLowerCase().split(/\W+/).filter((w) => w.length > 2)
  if (!words.length) return []
  return topics.flatMap((t) => t.guides).map((g) => {
    const ask = g.ask.toLowerCase()
    const all = `${ask} ${g.answer.toLowerCase()}`
    return { g, score: words.reduce((n, w) => n + (ask.includes(w) ? 3 : all.includes(w) ? 1 : 0), 0) }
  }).filter((x) => x.score >= Math.min(3, words.length)).sort((a, b) => b.score - a.score).slice(0, 6).map((x) => x.g)
}

export function Help() {
  const { compose, toast } = useStore()
  const [q, setQ] = useState('')
  const [topic, setTopic] = useState<Topic | null>(null)
  const [all, setAll] = useState(false)
  const [waiting, setWaiting] = useKept('help-chat', false)
  const search = useRef<HTMLInputElement>(null)
  const hits = find(q)
  const clear = () => { setQ(''); setTopic(null) }

  return (
    <div className="content">
      <section className="hero">
        <h1>What do you need help with?</h1>
        <label className="hero-search">
          <Icon name="search" className="c-soft" />
          <input ref={search} type="search" className="grow" aria-label="Search help" placeholder="Try “stop newsletters” or “undo send”" value={q} onChange={(e) => { setQ(e.target.value); setTopic(null) }} onKeyDown={(e) => e.key === 'Escape' && clear()} />
        </label>
        <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
          <span className="t-small c-faint">Popular</span>
          {popular.map((p) => <button key={p} type="button" className="tag on-fill" onClick={() => { setQ(p); setTopic(null) }}>{p}</button>)}
        </div>
      </section>

      <div className="columns fill help">
        {q.trim() || topic ? (
          <Results key={topic?.name ?? q} title={topic ? topic.name : hits.length ? `Guides about “${q.trim()}”` : `No guide matches “${q.trim()}”`} guides={topic ? topic.guides : hits}
            note={topic ? `The ${topic.guides.length} most read of ${topic.count} guides` : hits.length ? undefined : 'Try fewer words, or write to support and we will answer within one working day.'} openFirst={!topic} onBack={() => { clear(); search.current?.focus() }} />
        ) : (
          <div className="topics grow">
            {topics.map((t) => (
              <button key={t.name} type="button" className="card" onClick={() => setTopic(t)}>
                <Badge tone={t.tone} icon={t.icon} />
                <span className="t-heading push">{t.name}</span>
                <span className="t-small c-soft">{t.about}</span>
                <span className="t-caption c-faint">{t.count} guides</span>
              </button>
            ))}
          </div>
        )}

        <div className="help-side">
          <section className="card" style={{ gap: 10 }}>
            <div className="card-head"><h2 className="t-heading">Talk to a person</h2></div>
            <ul className="contact">
              <li>
                <Icon name="reply" className="c-soft" />
                <div className="grow"><p className="t-small">Chat</p><p className="t-caption c-faint">{waiting ? 'You are first in line' : 'Usually answers in 5 minutes'}</p></div>
                {waiting
                  ? <Button onClick={() => setWaiting(false)}>Leave chat</Button>
                  : <Button kind="primary" onClick={() => { setWaiting(true); toast('You are in line. Someone will join in about 5 minutes') }}>Start chat</Button>}
              </li>
              <li>
                <Icon name="send" className="c-soft" />
                <div className="grow"><p className="t-small">Email support</p><p className="t-caption c-faint">Answers within one working day</p></div>
                <Button onClick={() => compose({ to: ['support'], subject: 'Help with Relay' })}>Write</Button>
              </li>
            </ul>
            <div className="status t-small"><i className="dot8" style={{ background: 'var(--green)', borderRadius: 4 }} /><span className="grow">All systems working</span><button type="button" onClick={() => toast('Mail, search and drafts are all running. No problems in the last 30 days')}>Status</button></div>
          </section>
          <section className="card grow" style={{ gap: 10 }}>
            <div className="card-head"><h2 className="t-heading grow">Keyboard shortcuts</h2><button type="button" className="link t-small" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'See fewer' : 'See all'}</button></div>
            <ul className="keys t-small c-soft">
              {(all ? shortcuts : shortcuts.slice(0, 6)).map(([what, keys]) => <li key={what}><span className="grow">{what}</span>{keys.map((k) => <kbd key={k}>{k}</kbd>)}</li>)}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}

function Results({ title, note, guides, openFirst, onBack }: { title: string; note?: string; guides: Guide[]; openFirst: boolean; onBack: () => void }) {
  return (
    <section className="card grow guides">
      <div className="row"><h2 className="t-title grow">{title}</h2><Button onClick={onBack}>All topics</Button></div>
      {note && <p className="t-small c-soft">{note}</p>}
      <div>
        {guides.map((g, i) => <details key={g.ask} open={openFirst && i === 0}><summary className="t-strong"><span className="grow">{g.ask}</span><Icon name="down" className="c-faint" /></summary><p className="t-reading c-soft">{g.answer}</p></details>)}
      </div>
    </section>
  )
}
