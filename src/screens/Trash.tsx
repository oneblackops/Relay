import { useState } from 'react'
import { useKept } from '../kept'
import { useStore } from '../store'
import { person } from '../data/people'
import { trash, type Trashed } from '../data/boxes'
import { BulkBar, flip } from '../components/MailList'
import { Empty } from '../components/Empty'
import { Avatar, Button, Check, Segments } from '../components/ui'

const orders = ['Expiring first', 'Newest first'] as const

export function Trash() {
  const { toast, addThreads, preview } = useStore()
  const [items, setItems] = useKept('trash', trash)
  const [order, setOrder] = useState<(typeof orders)[number]>('Expiring first')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const shown = [...items].sort((a, b) => (order === 'Expiring first' ? a.days - b.days : b.days - a.days))
  const picked = items.filter((i) => selected.has(i.id))
  const say = (n: number) => `${n} ${n === 1 ? 'email' : 'emails'}`

  const remove = (gone: Trashed[], restore: boolean) => {
    const before = items
    const undo = restore ? addThreads(gone) : undefined
    setItems(items.filter((i) => !gone.includes(i)))
    setSelected(new Set())
    toast(restore ? `Restored ${gone.length === 1 ? `“${gone[0].subject}”` : say(gone.length)}` : `Deleted ${say(gone.length)} for good`, () => { undo?.(); setItems(before) })
  }

  if (!items.length || preview === 'empty') {
    return (
      <div className="content">
        <Empty level="h1" name="trash" title="Trash is empty">Emails you delete wait here for 30 days, in case you change your mind.</Empty>
      </div>
    )
  }

  return (
    <div className="content">
      <div className="intro">
        <div className="grow"><h1 className="t-title">Trash</h1><p>Emails stay here for 30 days, then they are gone for good.</p></div>
        <Segments label="Sort" options={orders} value={order} onChange={setOrder} />
        <Button icon="trash" onClick={() => remove(items, false)}>Empty trash</Button>
      </div>
      <section className="panel list fill" aria-label="Deleted mail">
        <ul>
          {shown.map((i) => (
            <li key={i.id} className={`trash-row ${selected.has(i.id) ? 'is-selected' : ''}`}>
              <Check checked={selected.has(i.id)} label={`Select ${i.subject}`} onChange={() => setSelected(flip(selected, i.id))} />
              <Avatar id={i.from} size={28} />
              <p className="who cut">{person(i.from).name}</p>
              <div className="grow about"><p className="cut">{i.subject}</p><p className="t-caption c-faint cut">{i.note}</p></div>
              <div className="days">
                <p className={`t-caption ${i.days <= 3 ? 'c-red' : 'c-soft'}`}>{i.days === 1 ? 'Gone tomorrow' : `${i.days} days left`}</p>
                <span><i style={{ width: `${(i.days / 30) * 100}%`, background: i.days <= 3 ? 'var(--red-text)' : 'var(--track)' }} /></span>
              </div>
              <Button icon="undo" aria-label={`Restore ${i.subject}`} onClick={() => remove([i], true)}>Restore</Button>
            </li>
          ))}
        </ul>
        {picked.length > 0 && <BulkBar count={picked.length} actions={[{ label: 'Restore', icon: 'undo', run: () => remove(picked, true) }, { label: 'Delete for good', icon: 'trash', run: () => remove(picked, false) }]} />}
        <p className="t-small c-faint foot">{say(items.length)}, {items.reduce((n, i) => n + i.mb, 0)} MB</p>
      </section>
    </div>
  )
}
