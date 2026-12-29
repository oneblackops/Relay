import { useState } from 'react'
import { useKept } from '../kept'
import { useStore } from '../store'
import { moveTo } from '../data/boxes'
import { sent } from '../data/sent'
import { BulkBar, flip, MailList } from '../components/MailList'
import { Empty } from '../components/Empty'
import { Button, Segments } from '../components/ui'

const views = ['All', 'No answer', 'Bounced'] as const
const stats: [string, string, string][] = [
  ['759', 'Sent this week', 'var(--ink)'], ['402', 'Answered', 'var(--green)'], ['281', 'Opened, no answer yet', 'var(--violet)'],
  ['71', 'Not opened', 'var(--track)'], ['5', 'Bounced', 'var(--red-text)'],
]

export function Sent() {
  const { toast, compose, preview } = useStore()
  const [mails, setMails] = useKept('sent', sent)
  const [view, setView] = useState<(typeof views)[number]>('All')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const shown = mails.filter((m) => view === 'All' || (view === 'Bounced' ? m.tag === 'Bounced' : m.tag === 'Opened' || m.tag === 'Not opened'))

  const remove = (verb: string, box: 'archive' | 'trash') => {
    const before = mails
    const undo = moveTo(box, mails.filter((m) => selected.has(m.id)))
    setMails(mails.filter((m) => !selected.has(m.id)))
    setSelected(new Set())
    toast(`${verb} ${selected.size} sent`, () => { undo(); setMails(before) })
  }

  if (!mails.length || preview === 'empty') {
    return (
      <div className="content">
        <Empty level="h1" name="sent" title="You haven’t sent anything yet" actions={<Button kind="primary" icon="file-pen" onClick={() => compose()}>Write an email</Button>}>
          Once you do, you’ll see here what was opened and what was answered.
        </Empty>
      </div>
    )
  }

  return (
    <div className="content">
      <div className="intro">
        <div className="grow"><h1 className="t-title">Sent</h1><p>See what landed, what was opened and what came back.</p></div>
        <Segments label="Show" options={views} value={view} onChange={(v) => { setView(v); setSelected(new Set()) }} />
      </div>
      <dl className="panel delivery">
        {stats.map(([n, label, color]) => (
          <div key={label}><i style={{ background: color }} /><span><dd className="t-heading">{n}</dd><dt className="t-caption c-faint">{label}</dt></span></div>
        ))}
      </dl>
      <section className="panel list fill" aria-label="Sent mail">
        {shown.length
          ? <MailList mails={shown} selected={selected} onSelect={(id) => setSelected(flip(selected, id))} />
          : <Empty name="no-match" title={view === 'Bounced' ? 'Nothing bounced' : 'Everyone has answered'} actions={<Button onClick={() => setView('All')}>Show all sent</Button>}>{view === 'Bounced' ? 'Every email you sent this week arrived.' : 'No email you sent this week is still waiting.'}</Empty>}
        {selected.size > 0 && <BulkBar count={selected.size} actions={[{ label: 'Archive', icon: 'archive', run: () => remove('Archived', 'archive') }, { label: 'Delete', icon: 'trash', run: () => remove('Deleted', 'trash') }]} />}
      </section>
    </div>
  )
}
