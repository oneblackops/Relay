import { useEffect, useRef, useState } from 'react'
import { moveTo } from '../data/boxes'
import { useStore } from '../store'
import { useKeys } from '../keys'
import { Empty } from '../components/Empty'
import { CardError, InlineError } from '../components/Errors'
import { person } from '../data/people'
import { replied, type Group, type Thread } from '../data/threads'
import { Avatar, Button, Check, Icon, IconButton, Lane, LaneLegend, MoreMenu, Tag } from '../components/ui'

const groups: { name: Group; color: string; total: number; none: string }[] = [
  { name: 'Your turn', color: 'var(--yellow)', total: 18, none: 'No one is waiting on you' },
  { name: 'Waiting on them', color: 'var(--violet)', total: 4, none: 'You’re not waiting on anyone' },
  { name: 'Good to know', color: 'var(--track)', total: 14, none: 'Updates and receipts land here' },
]
const seeded: Record<Group, number> = { 'Your turn': 4, 'Waiting on them': 2, 'Good to know': 2 }
const groupTone = { 'Your turn': 'paper', 'Waiting on them': 'violet', 'Good to know': 'neutral' } as const
const countWords = (s: string) => s.trim().split(/\s+/).length

export function SmartInbox() {
  const { threads: all, setThreads, threadId, setThreadId, toast, setQueue, compose, preview, problem, unsent, setUnsent, retry, retrying, go } = useStore()
  const threads = preview === 'empty' ? [] : all
  const [reading, setReading] = useState(false)
  const [reply, setReply] = useState<Record<string, string>>({})
  const [files, setFiles] = useState<Record<string, string>>({})
  /** The conversation you just replied to, until you open another. */
  const [passed, setPassed] = useState('')
  useEffect(() => setPassed(''), [threadId])
  const box = useRef<HTMLTextAreaElement>(null)
  const picker = useRef<HTMLInputElement>(null)

  // The order on screen, which is what "next" means.
  const shown = groups.flatMap((g) => threads.filter((t) => t.group === g.name))
  const thread = threads.find((t) => t.id === threadId) ?? shown[0]

  const step = (by: number) => { const next = shown[shown.findIndex((t) => t.id === thread?.id) + by]; if (next) setThreadId(next.id) }
  useKeys({
    j: () => step(1), k: () => step(-1), r: () => { setReading(true); requestAnimationFrame(() => box.current?.focus()) },
    s: () => thread && remove('Snoozed until tomorrow, 09:00', 'snoozed'), e: () => thread && remove('Archived', 'archive'),
  })

  if (!thread) {
    return (
      <div className="content flush inbox is-clear">
        <div className="inbox-list">
          {groups.map((g) => (
            <section key={g.name}>
              <h2 className="row t-small"><i className="dot8" style={{ background: g.color }} /><span className="grow">{g.name}</span><span className="c-faint">0</span></h2>
              <p className="group-note t-small c-faint">{g.none}</p>
            </section>
          ))}
        </div>
        <Empty name="caught-up" title="You’re all caught up" actions={<><Button icon="newspaper" onClick={() => go('newsletter')}>Clear newsletters</Button><Button icon="file-pen" onClick={() => compose()}>Write an email</Button></>}>
          New email shows up here, sorted by whose turn it is.
        </Empty>
      </div>
    )
  }

  const first = person(thread.from).name.split(' ')[0]
  const text = reply[thread.id] ?? unsent[thread.id] ?? ''
  const stuck = thread.id in unsent
  const write = (s: string) => { setReply({ ...reply, [thread.id]: s }); box.current?.focus() }

  const remove = (done: string, box?: 'archive' | 'trash' | 'snoozed') => {
    const unfile = box && moveTo(box, [thread])
    const before = threads
    const at = shown.indexOf(thread)
    setThreads((all) => all.filter((t) => t.id !== thread.id))
    setThreadId((shown[at + 1] ?? shown[at - 1])?.id ?? '')
    setReading(false)
    toast(done, () => { unfile?.(); setThreads(() => before); setThreadId(thread.id) })
  }

  const send = (snooze: boolean) => {
    if (!text.trim()) { box.current?.focus(); return }
    if (problem === 'offline') { setUnsent((u) => ({ ...u, [thread.id]: text })); if (stuck) retry(); return }
    const before = threads
    setThreads((now) => replied(now, thread.id, text))
    setUnsent(({ [thread.id]: _, ...rest }) => rest)
    setPassed(thread.id)
    setQueue((q) => q.filter((id) => id !== thread.id))
    setReply({ ...reply, [thread.id]: '' })
    setFiles({ ...files, [thread.id]: '' })
    toast(snooze ? `Sent. Back tomorrow if ${first} is quiet` : `Sent to ${first}`, () => {
      setPassed('')
      setThreads(() => before)
      setReply((r) => ({ ...r, [thread.id]: text }))
      setQueue((q) => (thread.group === 'Your turn' ? [thread.id, ...q] : q))
    })
  }

  return (
    <div className={`content flush inbox ${reading ? 'is-reading' : ''}`}>
      <div className="inbox-list">
        {groups.map((g) => {
          const inGroup = threads.filter((t) => t.group === g.name)
          return (
            <section key={g.name}>
              <h2 className="row t-small"><i className="dot8" style={{ background: g.color }} /><span className="grow">{g.name}</span><span className="c-faint">{inGroup.length && g.total + inGroup.length - seeded[g.name]}</span></h2>
              {!inGroup.length && <p className="group-note t-small c-faint">{g.none}</p>}
              <ul>
                {inGroup.map((t) => (
                  <li key={t.id}>
                    <button type="button" className={`thread ${t.group === 'Your turn' ? 'is-mine' : ''}`} aria-current={t.id === thread.id} onClick={() => { setThreadId(t.id); setReading(true) }}>
                      <Avatar id={t.from} />
                      <span className="grow">
                        <span className="row" style={{ gap: 6 }}><span className="name grow cut">{person(t.from).name}</span><span className="t-caption c-faint">{t.time}</span></span>
                        <span className="t-small cut">{t.subject}</span>
                        <span className="t-small c-faint cut">{t.snippet}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>

      <article className="inbox-read" key={thread.id}>
        <header className="row">
          <button type="button" className="icon-btn back" aria-label="Back to the list" onClick={() => setReading(false)}><Icon name="undo" /></button>
          <div className="grow stack" style={{ gap: 6 }}>
            <h2 className="t-title">{thread.subject}</h2>
            <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
              <Tag tone={groupTone[thread.group]}>{thread.group}</Tag>
              <Tag tone="violet">{thread.category}</Tag>
              <span className="t-small c-faint">{thread.total} {thread.total === 1 ? 'message' : 'messages'}</span>
            </div>
          </div>
          <IconButton icon="alarm-clock" label="Snooze until tomorrow" onClick={() => remove('Snoozed until tomorrow, 09:00', 'snoozed')} />
          <IconButton icon="archive" label="Archive" onClick={() => remove('Archived', 'archive')} />
          <MoreMenu items={[
            { label: 'Forward', icon: 'forward', run: () => compose({ subject: `Fwd: ${thread.subject}`, body: thread.messages.at(-1)!.body.join('\n\n') }) },
            { label: 'Report spam', icon: 'shield-alert', run: () => remove('Reported as spam') },
            { label: 'Delete', icon: 'trash', run: () => remove('Moved to Trash', 'trash') },
          ]} />
        </header>

        {thread.lane && (
          <div className="inbox-lane">
            <div className="row" style={{ flexWrap: 'wrap' }}><p className="t-small grow">{thread.state}</p><LaneLegend waiting={thread.group === 'Your turn' ? 'on-you' : 'on-them'} /></div>
            <Lane data={thread.lane} key={thread.lane.length} passing={passed === thread.id} />
          </div>
        )}

        {thread.messages.map((m, i) => (
          <section key={i} className="message">
            <Avatar id={m.from === 'you' ? 'joshua' : m.from} />
            <div className="grow stack" style={{ gap: 6 }}>
              <div className="row"><h3 className="t-strong grow">{m.from === 'you' ? 'You' : person(m.from).name}</h3><span className="t-caption c-faint">{m.at}</span></div>
              {m.body.map((p, k) => <p key={k} className="t-reading">{p}</p>)}
            </div>
          </section>
        ))}

        {thread.file && (
          <button type="button" className="attachment t-small" onClick={() => toast('This is sample mail, so there is no file to download')}>
            <Icon name="clip" className="c-soft" /><span className="grow cut">{thread.file.name}</span><span className="c-faint">{thread.file.size}</span><Icon name="download" className="c-soft" />
          </button>
        )}

        {stuck && <InlineError title="Not sent. The connection dropped.">Your reply is saved. Relay will send it when you’re back online.</InlineError>}
        <form className={`reply ${stuck ? '' : 'push'}`} onSubmit={(e) => { e.preventDefault(); send(false) }}>
          <textarea ref={box} rows={1} aria-label={`Reply to ${first}`} placeholder={`Reply to ${first}`} value={text} onChange={(e) => { setReply({ ...reply, [thread.id]: e.target.value }); if (stuck) setUnsent((u) => ({ ...u, [thread.id]: e.target.value })) }}
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send(false) } }} />
          {files[thread.id] && <p className="row t-small c-soft"><Icon name="clip" />{files[thread.id]}<button type="button" className="bare-btn" aria-label="Remove file" onClick={() => setFiles({ ...files, [thread.id]: '' })}><Icon name="x" size={14} /></button></p>}
          <div className="row">
            <Button kind="primary" icon={stuck ? 'refresh' : 'send'} type="submit" disabled={retrying}>{stuck ? retrying ? 'Trying…' : 'Try again' : 'Send'}</Button>
            <Button onClick={() => send(true)}>Send and snooze</Button>
            <span className="grow" />
            <input ref={picker} type="file" hidden onChange={(e) => setFiles({ ...files, [thread.id]: e.target.files?.[0]?.name ?? '' })} />
            <IconButton icon="clip" label="Attach a file" onClick={() => picker.current?.click()} />
            {thread.drafts && <IconButton icon="sparkles" label="Use the suggested draft" onClick={() => write(thread.drafts![0].versions[0])} />}
          </div>
        </form>
      </article>

      <Assistant key={`a-${thread.id}`} thread={thread} first={first} onUse={write} />
    </div>
  )
}

function Assistant({ thread, first, onUse }: { thread: Thread; first: string; onUse: (s: string) => void }) {
  const { setThreads, toast, problem } = useStore()
  const [down, setDown] = useState(problem === 'cardFailed')
  const [trying, setTrying] = useState(false)
  const offline = problem === 'offline'
  const again = () => { setTrying(true); setTimeout(() => { setTrying(false); setDown(!navigator.onLine) }, 700) }
  const [version, setVersion] = useState<Record<number, number>>({})
  const [ask, setAsk] = useState('')
  const toggle = (i: number) => setThreads((all) => all.map((t) => t.id !== thread.id ? t : { ...t, tasks: t.tasks?.map((k, n) => (n === i ? { ...k, done: !k.done } : k)) }))

  return (
    <aside className="assistant" aria-label="Assistant">
      <div className="row"><Icon name="sparkles" className="c-violet" /><h2 className="t-heading grow">Assistant</h2><Tag tone="blue">Beta</Tag></div>
      {down || offline ? (
        offline
          ? <CardError icon="wifi-off" title="The assistant needs a connection">It’ll be back when you are online. You can still reply yourself.</CardError>
          : <CardError title="Couldn’t write a draft" retrying={trying} onRetry={again}>The assistant isn’t answering. You can still reply yourself.</CardError>
      ) : <>
      {thread.tasks && (
        <>
          <div className="stack" style={{ gap: 10 }}>
            <h3 className="t-small c-faint">What {first} needs from you</h3>
            {thread.tasks.map((k, i) => (
              <div key={k.text} className="row t-small" style={{ gap: 10, alignItems: 'flex-start' }}><Check checked={k.done} label={k.text} onChange={() => toggle(i)} /><span className={k.done ? 'c-faint' : ''}>{k.text}</span></div>
            ))}
          </div>
          <hr />
        </>
      )}
      {thread.drafts ? <h3 className="t-small c-faint">Draft replies</h3> : <p className="t-small c-soft">Nothing to answer here. Archive it when you are done.</p>}
      {thread.drafts?.map((d, i) => {
        const body = d.versions[(version[i] ?? 0) % d.versions.length]
        return (
          <section key={d.title} className="draft">
            <div className="row t-small"><h4 className="grow t-small">{d.title}</h4><span className="c-faint">{countWords(body)} words</span></div>
            <p className="t-small c-soft">{body}</p>
            <div className="row">
              <Button kind={i === 0 ? 'primary' : 'secondary'} onClick={() => onUse(body)}>Use draft</Button>
              {d.versions.length > 1 && <Button onClick={() => setVersion({ ...version, [i]: (version[i] ?? 0) + 1 })}>Retry</Button>}
            </div>
          </section>
        )
      })}
      </>}
      <form className="ask push" onSubmit={(e) => { e.preventDefault(); if (ask.trim()) { toast('The assistant is not connected to an AI model yet'); setAsk('') } }}>
        <input className="grow t-small" disabled={down || offline} aria-label="Tell AI what to change" placeholder={down || offline ? 'Assistant is unavailable' : 'Tell AI what to change'} value={ask} onChange={(e) => setAsk(e.target.value)} />
        <IconButton icon="arrow-up" label="Send to assistant" type="submit" disabled={down || offline} />
      </form>
    </aside>
  )
}
