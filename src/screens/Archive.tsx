import { useState } from 'react'
import { useKept } from '../kept'
import { useStore } from '../store'
import { person } from '../data/people'
import { archive, categories, months, moveTo, type Archived, type Category, type Month } from '../data/boxes'
import { BulkBar, flip, MailList } from '../components/MailList'
import { Button, Icon } from '../components/ui'

const monthTotals: Record<Month | 'All time', string> = { 'All time': '18,402', 'December 2026': '1,204', 'November 2026': '1,377', 'October 2026': '1,190', Earlier: '14,631' }
const categoryTotals: Record<Category, string> = { Primary: '7,730', 'Clients and projects': '3,312', 'Internal team': '2,760', 'Everything else': '4,600' }
const filler = new Set('a an and about after at before by did for from in me my of on or sent that the to was we with you'.split(' '))

/** Keeps the mail that answers most of the question, so a whole sentence works as a search. */
function search(mails: Archived[], q: string) {
  const words = q.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w && !filler.has(w))
  if (!words.length) return mails
  const scored = mails.map((m) => {
    const text = `${person(m.from).name} ${m.subject} ${m.snippet} ${m.tag}`.toLowerCase()
    return { m, score: words.filter((w) => text.includes(w)).length }
  })
  const best = Math.max(...scored.map((s) => s.score))
  return best ? scored.filter((s) => s.score === best).map((s) => s.m) : []
}

export function Archive() {
  const { toast, addThreads } = useStore()
  const [mails, setMails] = useKept('archive', archive)
  const [when, setWhen] = useState<Month | 'All time'>('December 2026')
  const [category, setCategory] = useState<Category | null>(null)
  const [hasFile, setHasFile] = useState(false)
  const [large, setLarge] = useState(false)
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())

  // A question looks through everything, not only the open month.
  const pool = mails.filter((m) => (q.trim() || when === 'All time' || m.month === when) && (!category || m.category === category) && (!hasFile || m.tag) && (!large || (m.mb ?? 0) >= 10))
  const shown = search(pool, q)
  const picked = mails.filter((m) => selected.has(m.id))

  const move = (text: string, file: () => () => void) => {
    const before = mails
    const undo = file()
    setMails(mails.filter((m) => !selected.has(m.id)))
    setSelected(new Set())
    toast(text, () => { undo(); setMails(before) })
  }
  const n = `${picked.length} ${picked.length === 1 ? 'email' : 'emails'}`
  const clear = () => { setQ(''); setCategory(null); setHasFile(false); setLarge(false); setWhen('All time') }

  return (
    <div className="content">
      <div className="columns fill archive">
        <aside className="facets" aria-label="Filter the archive">
          <div role="group" aria-label="When">
            <h2 className="t-small c-faint">When</h2>
            {(['All time', ...months] as const).map((m) => (
              <button key={m} type="button" aria-pressed={when === m} onClick={() => { setWhen(m); setLarge(false) }}><span className="grow t-small">{m}</span><span className="t-caption c-faint">{monthTotals[m]}</span></button>
            ))}
          </div>
          <div role="group" aria-label="Category">
            <h2 className="t-small c-faint">Category</h2>
            {categories.map((c) => (
              <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(category === c ? null : c)}><span className="grow t-small">{c}</span><span className="t-caption c-faint">{categoryTotals[c]}</span></button>
            ))}
          </div>
          <section className="card push storage">
            <div className="row"><h2 className="t-small grow">Storage</h2><span className="t-caption c-faint">11.4 of 50 GB</span></div>
            <div className="bar"><span style={{ width: '22.8%' }} /></div>
            <p className="t-caption c-soft">Attachments over 10 MB take up 6.2 GB.</p>
            <div><Button onClick={() => { clear(); setLarge(true) }}>Review large files</Button></div>
          </section>
        </aside>
        <section className="panel list grow" aria-label="Archived mail">
          <div className="archive-search">
            <label className="row grow" style={{ gap: 10 }}>
              <Icon name="search" className="c-soft" />
              <input className="grow" type="search" aria-label="Search the archive" placeholder="Try “the PDF Jane sent before the kickoff”" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            {q.trim()
              ? <button type="button" className="tag tone-neutral" onClick={() => setQ('')}>Clear search</button>
              : <button type="button" className="tag tone-neutral" title={when === 'All time' ? undefined : 'Show all time'} onClick={() => setWhen('All time')}>{when}</button>}
            {large && <button type="button" className="tag tone-blue" aria-pressed onClick={() => setLarge(false)}>Over 10 MB</button>}
            <button type="button" className={`tag tone-${hasFile ? 'blue' : 'neutral'}`} aria-pressed={hasFile} onClick={() => setHasFile(!hasFile)}>Has file</button>
          </div>
          {shown.length
            ? <MailList mails={shown} selected={selected} onSelect={(id) => setSelected(flip(selected, id))} />
            : <div className="empty"><h2 className="t-heading">Nothing in the archive matches</h2><p>Try a name, a subject or a type of file.</p><Button onClick={clear}>Clear filters</Button></div>}
          {picked.length > 0 && <BulkBar count={picked.length} actions={[
            { label: 'Move to inbox', icon: 'inbox', run: () => move(`Moved ${n} to your inbox`, () => addThreads(picked)) },
            { label: 'Delete', icon: 'trash', run: () => move(`Moved ${n} to Trash`, () => moveTo('trash', picked)) },
          ]} />}
        </section>
      </div>
    </div>
  )
}
