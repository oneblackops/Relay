import { useState } from 'react'
import { useKept } from '../kept'
import { useStore } from '../store'
import { person } from '../data/people'
import { columns, snoozed, type Column, type Snooze } from '../data/boxes'
import { MailList, BulkBar, flip, type Mail } from '../components/MailList'
import { Avatar, Button, Icon, MoreMenu, Segments } from '../components/ui'

/** When a mail returns if it is dropped in a column. */
const returns: Record<Column, string> = { 'Later today': 'Back at 17:00', Tomorrow: 'Back Mon, 09:00', 'This week': 'Back Wed, 09:00', 'Next week': 'Back 4 Jan, 09:00' }

const hints: Record<Column, string> = { 'Later today': 'Comes back today at 17:00', Tomorrow: 'Comes back at 09:00', 'This week': 'Pick a day this week', 'Next week': 'Comes back Monday at 09:00' }

export function Snoozed() {
  const { toast, openMail, addThreads, preview } = useStore()
  const [kept, setItems] = useKept('snoozed', snoozed)
  const items = preview === 'empty' ? [] : kept
  const [view, setView] = useState<'Board' | 'List'>('Board')
  const [dragging, setDragging] = useState<string | null>(null)
  const [over, setOver] = useState<Column | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const change = (next: Snooze[], text: string, undo?: () => void) => {
    const before = items
    setItems(next)
    setSelected(new Set())
    toast(text, () => { undo?.(); setItems(before) })
  }
  const move = (id: string, column: Column) => {
    const item = items.find((i) => i.id === id)
    if (!item || item.column === column) return
    const moved = { ...item, column, back: returns[column] }
    change([...items.filter((i) => i.id !== id), moved], `${person(item.from).name}: ${moved.back.toLowerCase().replace('jan', 'Jan').replace('mon', 'Mon').replace('wed', 'Wed')}`)
  }
  const wake = (ids: Set<string>) => {
    const undo = addThreads(items.filter((i) => ids.has(i.id)))
    change(items.filter((i) => !ids.has(i.id)), `${ids.size} ${ids.size === 1 ? 'email is' : 'emails are'} back in your inbox`, undo)
  }
  const open = (i: Snooze) => { setItems(items.filter((x) => x.id !== i.id)); openMail(i.from, i.subject, `This email was snoozed. ${i.back}.`, 'Now') }

  const mails: Mail[] = columns.flatMap((c) => items.filter((i) => i.column === c).map((i) => ({ id: i.id, section: c, from: i.from, subject: i.subject, snippet: '', tag: i.back, tone: 'violet' as const, time: '' })))

  return (
    <div className="content">
      <div className="intro">
        <div className="grow"><h1 className="t-title">Snoozed</h1><p>{items.length ? `${items.length} ${items.length === 1 ? 'email is' : 'emails are'} out of your way until you need ${items.length === 1 ? 'it' : 'them'}.` : 'Nothing is snoozed. Drag an email to a column, or press S while reading one.'}</p></div>
        <Segments label="View" options={['Board', 'List']} value={view} onChange={setView} />
        {items.length > 0 && <Button icon="bell" onClick={() => wake(new Set(items.map((i) => i.id)))}>Wake all</Button>}
      </div>
      {view === 'Board' ? (
        <div className="board fill">
          {columns.map((c) => {
            const here = items.filter((i) => i.column === c)
            return (
              <section
                key={c} aria-label={c} className={over === c && dragging ? 'is-over' : ''}
                onDragOver={(e) => { if (dragging) { e.preventDefault(); setOver(c) } }}
                onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null) }}
                onDrop={(e) => { e.preventDefault(); if (dragging) move(dragging, c); setDragging(null); setOver(null) }}
              >
                <div className="board-head"><h2 className="t-heading grow">{c}</h2><span className="t-small c-faint">{here.length}</span></div>
                {here.map((i) => (
                  <article key={i.id} className={`card ${dragging === i.id ? 'is-dragging' : ''}`} draggable
                    onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', i.subject); setDragging(i.id) }}
                    onDragEnd={() => { setDragging(null); setOver(null) }}>
                    <div className="row" style={{ gap: 10 }}>
                      <Avatar id={i.from} size={28} /><h3 className="t-strong grow cut">{person(i.from).name}</h3>
                      <MoreMenu bare items={[
                        ...columns.filter((x) => x !== c).map((x) => ({ label: `Move to ${x.toLowerCase()}`, icon: 'alarm-clock' as const, run: () => move(i.id, x) })),
                        { label: 'Wake now', icon: 'bell' as const, run: () => wake(new Set([i.id])) },
                      ]} />
                    </div>
                    <p className="c-soft">{i.subject}</p>
                    <div className="row t-small" style={{ gap: 6 }}><Icon name="alarm-clock" size={14} className="c-violet" /><span className="grow c-violet cut">{i.back}</span><button type="button" className="link" onClick={() => open(i)}>Open now</button></div>
                  </article>
                ))}
                {here.length
                  ? <p className="drop t-small"><Icon name="plus" size={14} />Drop an email here</p>
                  : <div className="drop is-tall"><Icon name="alarm-clock" size={22} /><strong className="t-strong">Drop an email here</strong><span className="t-small">{hints[c]}</span></div>}
              </section>
            )
          })}
        </div>
      ) : (
        <section className="panel list fill" aria-label="Snoozed mail">
          {mails.length
            ? <MailList mails={mails} selected={selected} onSelect={(id) => setSelected(flip(selected, id))} onOpen={(m) => setItems(items.filter((x) => x.id !== m.id))} />
            : <div className="empty"><h2 className="t-title">Nothing is snoozed</h2><p>Press S while reading an email and it waits here.</p></div>}
          {selected.size > 0 && <BulkBar count={selected.size} actions={[{ label: 'Wake now', icon: 'bell', run: () => wake(selected) }]} />}
        </section>
      )}
    </div>
  )
}
