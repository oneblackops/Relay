import type { PersonId } from '../data/people'
import { person } from '../data/people'
import { useStore } from '../store'
import type { ReactNode } from 'react'
import { Avatar, Check, Icon, Tag, type IconName, type Tone } from './ui'

export type Mail = {
  id: string
  from: PersonId
  /** Overrides the sender name, for example "To Jane Doe" */
  who?: string
  subject: string
  snippet: string
  tag: string
  tone: Tone
  time: string
  unread?: boolean
  section?: string
  avatarTone?: Tone
}

type Props = { mails: Mail[]; selected: Set<string>; onSelect: (id: string) => void; onOpen?: (m: Mail) => void }

export function MailList({ mails, selected, onSelect, onOpen }: Props) {
  const { openMail, rowHeight } = useStore()
  let section: string | undefined
  return (
    <ul className={rowHeight === 'Compact' ? 'compact' : ''}>
      {mails.map((m) => {
        const head = m.section !== section ? (section = m.section) : undefined
        const who = m.who ?? person(m.from).name
        return (
          <li key={m.id}>
            {head && <h2 className="mail-group">{head}</h2>}
            <div className={`mail ${m.unread ? 'is-unread' : ''} ${selected.has(m.id) ? 'is-selected' : ''}`}>
              <span className="unread" />
              <Check checked={selected.has(m.id)} onChange={() => onSelect(m.id)} label={`Select ${m.subject}`} />
              <Avatar id={m.from} size={28} tone={m.avatarTone} />
              <button type="button" className="open" onClick={() => { onOpen?.(m); openMail(m.from, m.subject, m.snippet, m.time) }}>
                <span className="who cut">{who}{m.unread && <span className="sr">, unread</span>}</span>
                <span className="subject cut">{m.subject}</span>
                <span className="snippet cut grow">{m.snippet}</span>
              </button>
              <Tag tone={m.tone}>{m.tag}</Tag>
              <span className="time">{m.time}</span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

type Action = { label: string; icon: IconName; run: () => void }

/** Actions for the selected mail. It floats over the end of a list unless `docked`. */
export function BulkBar({ count, actions, docked, children }: { count: number; actions: Action[]; docked?: boolean; children?: ReactNode }) {
  return (
    <div className={`bulk ${docked ? '' : 'is-floating'}`} role="toolbar" aria-label="Actions for selected mail">
      <span className="grow" role="status">{count} selected</span>
      {children}
      {actions.map((a) => <button key={a.label} type="button" className="t-small" onClick={a.run}><Icon name={a.icon} size={14} />{a.label}</button>)}
    </div>
  )
}

/** Adds or removes one id without mutating the set. */
export const flip = (set: Set<string>, id: string) => {
  const next = new Set(set)
  if (!next.delete(id)) next.add(id)
  return next
}
