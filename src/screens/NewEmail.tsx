import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { keep, read } from '../kept'
import { addressProblem, byAddress, people, person, type PersonId } from '../data/people'
import { InlineError } from '../components/Errors'
import type { Draft } from '../data/drafts'
import { sent, sentMail } from '../data/sent'
import { checks, isRoundFour, mentionsFile, rewrite, words, type Check, type Version } from '../data/rewrites'
import { useSettings } from '../settings'
import { Avatar, Button, Icon, IconButton, Tag } from '../components/ui'

type Field = 'to' | 'cc' | 'bcc'
type Attached = { name: string; mb: number; link?: boolean }
type Turn = { ask: string; versions: Version[] | null }

const times = ['Today, 17:00', 'Tomorrow, 09:00', 'Monday, 09:00']
const LIMIT = 25
const isMac = navigator.platform.startsWith('Mac')

export function NewEmail() {
  const { composeStart: start, compose, drafts, setDrafts, toast, failed, go, problem } = useStore()
  const broken = problem === 'fieldError'
  const mine = useSettings()
  const [who, setWho] = useState<Record<Field, PersonId[]>>({ to: broken ? ['studio', byAddress('jane@sendmail')] : start?.to ?? [], cc: [], bcc: [] })
  const [shown, setShown] = useState<Field[]>(['to'])
  const [subject, setSubject] = useState(start?.subject ?? '')
  const [body, setBody] = useState(start?.body ?? (mine.sign ? `\n\n${mine.sign}` : ''))
  const [files, setFiles] = useState<Attached[]>(broken ? [{ name: 'Round four.pdf', mb: 31 }] : [])
  const [remind, setRemind] = useState(false)
  const [fromOpen, setFromOpen] = useState(false)
  const [status, setStatus] = useState<'' | 'Saving' | 'Draft saved'>(start?.draftId ? 'Draft saved' : '')
  const [planning, setPlanning] = useState(false)
  const [turns, setTurns] = useState<Turn[]>(() => (start?.body && isRoundFour(start.body) ? [{ ask: 'Make this friendlier', versions: rewrite('friendlier', start.body) }] : []))
  const draftId = useRef(start?.draftId)
  const picker = useRef<HTMLInputElement>(null)
  const toInput = useRef<HTMLInputElement>(null)
  const latest = useRef({ drafts, setDrafts })
  latest.current = { drafts, setDrafts }
  const touched = useRef(false)

  const alias = String(mine.email).replace('@', '+work@')
  const [from, setFrom] = useState<string | null>(null)
  const sender = from ?? String(mine.email)
  const missing = files.length ? undefined : mentionsFile(body)
  const wrong = Object.values(who).flat().filter((id) => addressProblem(person(id).email))
  const big = files.filter((f) => f.mb > LIMIT && !f.link)
  const toFix = wrong.length + big.length
  const review = checks(who.to.length, subject, body, files.length, wrong.length, big.length)
  const edit = <T,>(fn: (v: T) => void) => (v: T) => { touched.current = true; fn(v) }

  // Save as you type, once there is something worth keeping.
  useEffect(() => {
    if (!touched.current) return
    setStatus('Saving')
    const t = setTimeout(() => { persist(); setStatus('Draft saved') }, 600)
    return () => clearTimeout(t)
  }, [who, subject, body, files])

  const asDraft = (): Draft => {
    const ready = who.to.length > 0 && !!subject.trim() && !missing && !toFix
    return {
      id: draftId.current ?? '', to: who.to[0], others: who.to.slice(1), when: 'Just now', subject: subject.trim() || 'No subject', body,
      needs: ready ? 'Ready to send' : wrong.length ? 'Fix an address' : big.length ? 'A file is too big' : missing ? 'Mentions a file, none attached' : who.to.length ? 'Add a subject' : 'Add a recipient',
      tone: ready ? 'green' : missing || toFix ? 'red' : 'amber', action: ready ? 'Send' : missing ? 'Add file' : 'Finish',
    }
  }
  const persist = () => {
    draftId.current ??= `d${Date.now()}`
    const next = asDraft()
    const { drafts: all, setDrafts: put } = latest.current
    put(all.some((d) => d.id === next.id) ? all.map((d) => (d.id === next.id ? next : d)) : [next, ...all])
  }

  const reopen = (d: Draft | null) => compose({ to: who.to, subject, body, draftId: d?.id })
  const finish = (text: string, snippet: string, time: string) => {
    if (!who.to.length) { toInput.current?.focus(); toast('Add someone in To first'); return }
    if (toFix) {
      if (wrong.length) document.querySelector<HTMLElement>('.who-chip.is-wrong button')?.focus()
      else document.querySelector<HTMLElement>('.composer .inline-error')?.focus()
      return
    }
    if (problem === 'offline') {
      persist()
      failed('You’re offline. This email is saved in Drafts', () => go('drafts'))
      return
    }
    const before = read('sent', sent)
    const old = drafts
    const draft = asDraft()
    keep('sent', [sentMail(`sent-${Date.now()}`, 'Today', who.to[0], subject.trim() || 'No subject', snippet, 'Not opened', time), ...before])
    setDrafts(drafts.filter((d) => d.id !== draftId.current))
    touched.current = false
    toast(text, () => {
      keep('sent', before)
      setDrafts(draft.id ? old : [{ ...draft, id: 'undone' }, ...old])
      reopen({ ...draft, id: draft.id || 'undone' })
    })
    go('sent')
  }
  const names = who.to.length > 1 ? `${who.to.length} people` : who.to.length ? person(who.to[0]).name : ''
  const flat = body.replace(/\s+/g, ' ').trim()
  const send = () => finish(remind ? `Sent to ${names}. Relay will remind you in 3 days` : `Sent to ${names}`, flat, 'Now')
  const plan = (t: string) => { setPlanning(false); finish(`Scheduled for ${t}`, `Goes out ${t}. ${flat}`, 'Later') }

  const discard = () => {
    const old = drafts
    const draft = asDraft()
    setDrafts(drafts.filter((d) => d.id !== draftId.current))
    touched.current = false
    if (draftId.current) toast('Draft deleted', () => { setDrafts(old); reopen(draft) })
    go('drafts')
  }

  const replace = (text: string) => {
    const before = body
    edit(setBody)(text)
    toast('Text replaced', () => edit(setBody)(before))
  }

  return (
    <div className="content compose" onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send() } }}>
      <section className="panel composer grow" aria-label="Email">
        <div className="line">
          <span className="name">From</span>
          <span className="who-chip"><Avatar id="joshua" size={24} /><span className="cut">{sender}</span>
            <button type="button" aria-label="Use another address" aria-expanded={fromOpen} onClick={() => setFromOpen(!fromOpen)}><Icon name="x" size={14} /></button>
          </span>
          {fromOpen && [String(mine.email), alias].filter((a) => a !== sender).map((a) => <button key={a} type="button" className="link t-small" onClick={() => { setFrom(a); setFromOpen(false) }}>Send from {a}</button>)}
        </div>
        {shown.map((f) => (
          <People key={f} field={f} ids={who[f]} taken={Object.values(who).flat()} input={f === 'to' ? toInput : undefined} autoFocus={f !== 'to' || (!start?.to.length && !start?.draftId)} onChange={(ids) => edit(setWho)({ ...who, [f]: ids })}>
            {f === 'to' && (['cc', 'bcc'] as const).filter((x) => !shown.includes(x)).map((x) => <button key={x} type="button" className="c-faint quiet-link" onClick={() => setShown((['to', 'cc', 'bcc'] as const).filter((y) => shown.includes(y) || y === x))}>{x === 'cc' ? 'Cc' : 'Bcc'}</button>)}
          </People>
        ))}
        <label className="line"><span className="name">Subject</span><input className="grow t-strong" value={subject} onChange={(e) => edit(setSubject)(e.target.value)} /></label>

        <div className="write">
          <Editor value={body} onChange={edit(setBody)} />
          {big.map((f) => (
            <InlineError key={f.name} icon="clip" focus={false} title={`${f.name} is too big to attach`} actions={<><Button kind="primary" onClick={() => edit(setFiles)(files.map((x) => (x === f ? { ...x, link: true } : x)))}>Send as a link</Button><Button onClick={() => edit(setFiles)(files.filter((x) => x !== f))}>Remove</Button></>}>
              It is {f.mb} MB. The limit is {LIMIT} MB.
            </InlineError>
          ))}
          {files.length > big.length && <ul className="files t-small">{files.filter((f) => !big.includes(f)).map((f) => <li key={f.name}><Icon name="clip" className="c-soft" /><span className="cut">{f.name}{f.link && ', as a link'}</span><button type="button" className="bare-btn" aria-label={`Remove ${f.name}`} onClick={() => edit(setFiles)(files.filter((x) => x !== f))}><Icon name="x" size={14} /></button></li>)}</ul>}
          {missing && (
            <div className="missing" role="status"><Icon name="clip" /><span className="grow">You wrote “{missing}” but there is no file here.</span><Button icon="clip" onClick={() => picker.current?.click()}>Add file</Button></div>
          )}
        </div>

        <div className="send-row">
          <Button kind="primary" icon="send" title={isMac ? '⌘ Enter' : 'Ctrl Enter'} onClick={send}>Send</Button>
          <div className="more-menu" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setPlanning(false) }} onKeyDown={(e) => e.key === 'Escape' && setPlanning(false)}>
            <Button icon="calendar" aria-expanded={planning} onClick={() => setPlanning(!planning)}>Schedule</Button>
            {planning && <div className="pop up">{times.map((t) => <button key={t} type="button" className="item t-small" onClick={() => plan(t)}>{t}</button>)}</div>}
          </div>
          <span className={`row t-small ${toFix ? 'c-red' : 'c-faint saved'}`} role="status" style={{ gap: 6 }}>{toFix ? <><Icon name="alert" size={14} />Fix {toFix === 1 ? '1 thing' : `${toFix} things`}, then send</> : <>{status === 'Draft saved' && <Icon name="check" size={14} />}{status}</>}</span>
          <span className="grow" />
          <input ref={picker} type="file" multiple hidden onChange={(e) => {
            const added = [...(e.target.files ?? [])].map((f): Attached => ({ name: f.name, mb: Math.ceil(f.size / 1_000_000) }))
            edit(setFiles)([...files.filter((f) => !added.some((a) => a.name === f.name)), ...added])
            e.target.value = ''
          }} />
          <IconButton icon="clip" label="Attach a file" onClick={() => picker.current?.click()} />
          <IconButton icon="alarm-clock" label="Remind me if nobody replies in 3 days" aria-pressed={remind} onClick={() => setRemind(!remind)} />
          <IconButton icon="trash" label="Delete draft" onClick={discard} />
        </div>
      </section>

      <Assistant turns={turns} setTurns={setTurns} body={body} onReplace={replace} review={review} focus={!!start?.assistant} />
    </div>
  )
}

function People({ field, ids, taken, onChange, input, autoFocus, children }: { field: Field; ids: PersonId[]; taken: PersonId[]; onChange: (ids: PersonId[]) => void; input?: React.RefObject<HTMLInputElement | null>; autoFocus: boolean; children?: React.ReactNode }) {
  const [q, setQ] = useState('')
  const [at, setAt] = useState(0)
  const label = { to: 'To', cc: 'Cc', bcc: 'Bcc' }[field]
  const found = !q.trim() ? [] : (Object.keys(people) as PersonId[]).filter((id) => !['joshua', 'lucia', 'samuel', 'theo'].includes(id) && !taken.includes(id) && `${person(id).name} ${person(id).email}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 5)
  const add = (id: PersonId) => { if (!taken.includes(id)) onChange([...ids, id]); setQ(''); setAt(0) }
  const address = q.trim().replace(/[,;]$/, '')
  const wrong = ids.filter((id) => addressProblem(person(id).email))
  const keepTyped = () => (address.includes('@') ? add(byAddress(address)) : setQ(''))
  return (
    <>
    <div className={`line ${wrong.length ? 'has-error' : ''}`} onBlur={(e) => { if (q && !e.currentTarget.contains(e.relatedTarget)) keepTyped() }}>
      <span className="name">{label}</span>
      <div className="chips grow">
        {ids.map((id) => <span key={id} className={`who-chip ${wrong.includes(id) ? 'is-wrong' : ''}`}>{wrong.includes(id) ? <Icon name="alert" /> : <Avatar id={id} size={24} />}<span className="cut">{person(id).name}</span><button type="button" aria-label={`Remove ${person(id).name}`} onClick={() => onChange(ids.filter((x) => x !== id))}><Icon name="x" size={14} /></button></span>)}
        <input ref={input} autoFocus={autoFocus} aria-label={`Add someone to ${label}`} placeholder={ids.length ? '' : 'Type a name or address'} value={q} onChange={(e) => { setQ(e.target.value); setAt(0) }}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !q && ids.length) onChange(ids.slice(0, -1))
            if (e.key === 'ArrowDown') { e.preventDefault(); setAt(Math.min(at + 1, found.length - 1)) }
            if (e.key === 'ArrowUp') { e.preventDefault(); setAt(Math.max(at - 1, 0)) }
            if (e.key === 'Escape') setQ('')
            if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && found[at]) { e.preventDefault(); add(found[at]) }
            else if ((e.key === 'Enter' || e.key === ',' || e.key === ';') && address.includes('@')) { e.preventDefault(); keepTyped() }
          }} />
        {q.trim() && (
          <div className="pop">
            {found.map((id, i) => <button key={id} type="button" className={`item ${i === at ? 'is-active' : ''}`} onClick={() => add(id)}><Avatar id={id} size={28} /><span className="grow"><span className="t-small" style={{ display: 'block' }}>{person(id).name}</span><span className="t-caption c-faint">{person(id).email}</span></span></button>)}
            {!found.length && <p className="none t-small c-soft">{address.includes('@') ? `Press Enter to add ${address}` : `Nobody in your contacts matches “${q.trim()}”.`}</p>}
          </div>
        )}
      </div>
      {children}
    </div>
    {wrong.length > 0 && <div className="line-error t-small c-red" role="alert">{wrong.map((id) => <p key={id}>{addressProblem(person(id).email) === 'ending' ? `${id} is missing its ending, such as .com` : `${id} is not a full address. Use one like name@example.com`}</p>)}</div>}
    </>
  )
}

/** Plain text with real paragraph spacing. The page owns the text only while it changes from outside. */
function Editor({ value, onChange }: { value: string; onChange: (s: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const own = useRef<string | null>(null)
  useEffect(() => {
    if (!box.current || own.current === value) return
    own.current = value
    box.current.replaceChildren(...value.split(/\n{2,}/).map((text) => {
      const p = document.createElement('p')
      p.append(...text.split('\n').flatMap((s, i) => (i ? [document.createElement('br'), s] : [s])))
      if (!text) p.replaceChildren(document.createElement('br'))
      return p
    }))
  }, [value])
  const readBox = () => {
    const el = box.current!
    if (!el.firstElementChild) {
      const p = document.createElement('p')
      p.append(el.textContent || document.createElement('br'))
      el.replaceChildren(p)
      getSelection()?.collapse(p, p.childNodes.length && el.textContent ? 1 : 0)
    }
    own.current = [...el.children].map((c) => (c as HTMLElement).innerText.replace(/\n$/, '')).join('\n\n')
    onChange(own.current)
  }
  return (
    <div
      ref={box} className="editor t-reading" contentEditable suppressContentEditableWarning role="textbox" aria-multiline aria-label="Message" spellCheck
      onFocus={() => document.execCommand('defaultParagraphSeparator', false, 'p')} onInput={readBox}
      onPaste={(e) => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')) }}
    />
  )
}

function Assistant({ turns, setTurns, body, onReplace, review, focus }: { turns: Turn[]; setTurns: (t: Turn[]) => void; body: string; onReplace: (s: string) => void; review: Check[]; focus: boolean }) {
  const [ask, setAsk] = useState('')
  const [seen, setSeen] = useState<Record<string, number>>({})
  const end = useRef<HTMLDivElement>(null)
  const request = (text: string) => {
    if (!text.trim()) return
    setTurns([...turns, { ask: text.trim(), versions: rewrite(text, body) }])
    setAsk('')
  }
  useEffect(() => { if (turns.length > 1) end.current?.scrollTo({ top: end.current.scrollHeight }) }, [turns])
  return (
    <aside className="panel helper" aria-label="Assistant">
      <div className="row"><Icon name="sparkles" className="c-violet" /><h2 className="t-heading grow">Assistant</h2><Tag tone="blue">Beta</Tag></div>
      <div className="talk" ref={end}>
        {!turns.length && (
          <>
            <p className="t-small c-soft">Write a first version, then ask for a change. Relay shows you the result before it touches your email.</p>
            <div className="row" style={{ flexWrap: 'wrap' }}>{['Make this friendlier', 'Make this shorter', 'Make this more formal'].map((s) => <button key={s} type="button" className="tag tone-neutral" disabled={!body.trim()} onClick={() => request(s)}>{s}</button>)}</div>
          </>
        )}
        {turns.map((t, i) => (
          <div key={i} className="stack" style={{ gap: 14 }}>
            <p className="ask-bubble t-small">{t.ask}</p>
            {t.versions?.map((v, k) => {
              const id = `${i}-${k}`
              const text = v.texts[(seen[id] ?? 0) % v.texts.length]
              return (
                <section key={id} className="draft">
                  <div className="row t-small"><h3 className="grow t-small">{v.name}</h3><span className="c-faint">{words(text)} words</span></div>
                  <p className="t-small c-soft" style={{ whiteSpace: 'pre-line' }}>{text}</p>
                  <div className="row"><Button kind={k ? 'secondary' : 'primary'} onClick={() => onReplace(text)}>Replace</Button>{v.texts.length > 1 && <Button onClick={() => setSeen({ ...seen, [id]: (seen[id] ?? 0) + 1 })}>Retry</Button>}</div>
                </section>
              )
            }) ?? <p className="t-small c-soft">{body.trim() ? 'This preview can make an email friendlier, shorter or more formal. Anything else needs a connected AI model.' : 'There is no text to work on yet. Write a line or two first.'}</p>}
          </div>
        ))}
      </div>
      <div className="before push t-small">
        <h3 className="t-small">Before you send</h3>
        {review.map((c, i) => <p key={i} className={`row ${c.ok ? 'c-soft' : c.stop ? 'c-red' : 'c-amber'}`}><Icon name={c.ok ? 'check' : 'x'} size={14} className={c.ok ? 'c-green' : ''} /><span className="grow">{c.text}</span></p>)}
      </div>
      <form className="ask" onSubmit={(e) => { e.preventDefault(); request(ask) }}>
        <input className="grow t-small" autoFocus={focus} aria-label="Tell AI what to change" placeholder="Tell AI what to change" value={ask} onChange={(e) => setAsk(e.target.value)} />
        <IconButton icon="arrow-up" label="Send to assistant" type="submit" />
      </form>
    </aside>
  )
}
