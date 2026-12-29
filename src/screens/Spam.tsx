import { useState } from 'react'
import { useKept } from '../kept'
import { useStore } from '../store'
import { Empty } from '../components/Empty'
import { Badge, Button, Icon, IconButton } from '../components/ui'

type Item = { id: string; name: string; email: string; subject: string; why: string; risk: 1 | 2 | 3 | 4 | 5; body: string }

const seed: Item[] = [
  { id: 'p1', name: 'Tunde Bakare', email: 'tunde@bakarefilms.co', subject: 'Jane suggested I write to you about a title sequence', why: 'First email from this sender', risk: 1, body: 'Hi Joshua, I am finishing a short film and Jane Doe said you would be the right person for the titles. It runs 40 seconds. Could we talk in January?' },
  { id: 'p2', name: 'Mailbox Support', email: 'help@coolmail-verify.info', subject: 'Your account will be closed in 24 hours', why: 'Pretends to be your email provider. The link goes to a different site', risk: 5, body: 'Dear user, confirm your password in the next 24 hours to keep your mailbox. [link switched off]' },
  { id: 'p3', name: 'Parcel Desk', email: 'no-reply@parcel-hold.top', subject: 'Pay a small fee to release your package', why: 'Asks for card details. You have no open delivery', risk: 5, body: 'Your package is on hold. Pay the release fee with your card today. [link switched off]' },
  { id: 'p4', name: 'Crypto Daily Wins', email: 'gains@dailywins.biz', subject: 'You have been selected for early access', why: 'Sent to more than 10,000 people at once', risk: 4, body: 'You are one of a few people chosen for early access. Join now. [link switched off]' },
  { id: 'p5', name: 'SEO Partners', email: 'rank@seo-partners.agency', subject: 'We found 14 errors on your website', why: 'Same message sent to you 6 times this month', risk: 3, body: 'We checked your website and found 14 errors that hurt your ranking. Reply for a free report.' },
  { id: 'p6', name: 'Prize Office', email: 'claims@prize-office.click', subject: 'Final notice about your reward', why: 'Sender address was created 2 days ago', risk: 5, body: 'This is the last notice about your reward. Claim it before midnight. [link switched off]' },
  { id: 'p7', name: 'Logo Factory', email: 'deals@logofactory.shop', subject: 'Logos from five dollars', why: 'You marked this sender as spam in October', risk: 3, body: 'Any logo, any style, from five dollars. [images switched off]' },
]
const verdict = (risk: number) => (risk === 1 ? 'Might be real' : risk === 5 ? 'Dangerous' : 'Likely spam')

export function Spam() {
  const { toast, preview } = useStore()
  const [items, setItems] = useKept('spam', seed)
  const [open, setOpen] = useState<string | null>(null)
  const maybe = items.find((i) => i.risk === 1)

  const change = (next: Item[], text: string) => {
    const before = items
    setItems(next)
    toast(text, () => setItems(before))
  }

  if (!items.length || preview === 'empty') {
    return (
      <div className="content">
        <Empty level="h1" name="spam" title="No spam" actions={<Button icon="search" onClick={() => document.querySelector<HTMLInputElement>('.topbar .search input')?.focus()}>Search all email</Button>}>
          Missing an email you expected? Search for it, because it may be in another folder.
        </Empty>
      </div>
    )
  }

  return (
    <div className="content">
      <div className="intro">
        <div className="grow"><h1 className="t-title">Spam</h1><p>{items.length} {items.length === 1 ? 'email' : 'emails'} held back this week. Images and links are switched off here.</p></div>
        <Button icon="trash" onClick={() => change([], `Deleted ${items.length} spam ${items.length === 1 ? 'email' : 'emails'}`)}>Delete all spam</Button>
      </div>
      {maybe && (
        <div className="notice">
          <Icon name="shield-check" className="c-blue" />
          <p className="grow">One of these might be real. {maybe.name} has never emailed you before, but Jane Doe has.</p>
          <button type="button" className="link" aria-expanded={open === maybe.id} aria-controls={`body-${maybe.id}`} onClick={() => setOpen(open === maybe.id ? null : maybe.id)}>{open === maybe.id ? 'Close' : 'Check it'}</button>
        </div>
      )}
      <section className="panel list fill" aria-label="Spam">
        <ul>
          {items.map((i) => {
            const red = i.risk > 3
            return (
              <li key={i.id} className="spam-row">
                <div className="line">
                  <Badge tone={red ? 'red' : 'amber'} icon="shield-alert" />
                  <div className="sender"><p className="t-strong cut">{i.name}</p><p className="t-caption c-faint cut">{i.email}</p></div>
                  <button type="button" className="grow about" aria-expanded={open === i.id} aria-controls={`body-${i.id}`} onClick={() => setOpen(open === i.id ? null : i.id)}>
                    <span className="cut">{i.subject}</span><span className="t-small c-soft cut">{i.why}</span>
                  </button>
                  <div className="risk"><span className="t-caption c-soft">{verdict(i.risk)}</span>
                    <span role="img" aria-label={`Risk ${i.risk} of 5`}>{[1, 2, 3, 4, 5].map((n) => <i key={n} style={{ background: n > i.risk ? 'var(--line)' : red ? 'var(--red-text)' : 'var(--yellow)' }} />)}</span>
                  </div>
                  <Button aria-label={`Not spam: ${i.name}`} onClick={() => change(items.filter((x) => x.id !== i.id), `${i.name} can reach your inbox now`)}>Not spam</Button>
                  <IconButton icon="trash" label={`Delete: ${i.name}`} onClick={() => change(items.filter((x) => x.id !== i.id), 'Deleted for good')} />
                </div>
                {open === i.id && <p id={`body-${i.id}`} className="t-reading c-soft plain">{i.body}</p>}
              </li>
            )
          })}
        </ul>
        <p className="t-small c-faint foot">Relay deletes spam after 30 days.</p>
      </section>
    </div>
  )
}
