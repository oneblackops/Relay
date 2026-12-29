import { useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react'
import { person } from '../data/people'
import { Gauge } from '../components/charts'
import { Avatar, Button, Icon, Lane, Tag, type IconName } from '../components/ui'
import { waits } from './content'
import { useCount, useLean, useLive, useSeen } from './spring'
import covers from '../images/covers.png'

/** One card. The picture is a small working piece of Relay, always centred in the space under the words. */
function Feature({ title, text, className, children }: { title: string; text: string; className: string; children: (seen: boolean) => ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const seen = useSeen(ref)
  useLean(ref)
  useLive(ref)
  return (
    <article ref={ref} className={`feature ${className} ${seen ? 'is-seen' : ''}`}>
      <h3 className="web-h3">{title}</h3>
      <p className="c-soft">{text}</p>
      <div className="feature-art"><div className="scene">{children(seen)}</div></div>
    </article>
  )
}

/** The dark key on the corner of a card. It is the card's main action. */
const Key = ({ icon, label, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string }) => (
  <span className={`web-key ${className}`} data-depth={9}><button type="button" aria-label={label} title={label} {...rest}><Icon key={icon} name={icon} /></button></span>
)

/** Every version holds its place, so the card keeps its size when the words change. */
const Versions = ({ all, at }: { all: string[]; at: number }) => (
  <div className="versions" aria-live="polite">
    {all.map((text, i) => (
      <p key={text} className={i === at ? 'is-on' : ''} aria-hidden={i !== at}>
        {text.split(' ').map((word, n) => <span key={n} style={{ '--n': n } as CSSProperties}>{word} </span>)}
      </p>
    ))}
  </div>
)

function Waiting() {
  const [done, setDone] = useState(0)
  const clear = done === waits.length
  const next = waits[done]
  return (
    <>
      <div className="web-card" data-depth={3}>
        <ul>
          {waits.map((w, i) => (
            <li key={w.from} className={`f-row ${i < done ? 'is-done' : ''}`} aria-hidden={i < done} style={{ transform: i < done ? 'translate(56px, 0)' : `translate(0, ${(i - done) * 100}%)` }}>
              <div className="row"><Avatar id={w.from} size={28} /><span className="t-strong grow">{person(w.from).name}</span><Tag tone="red">{w.wait}</Tag></div>
              <Lane data={w.lane} index={i} />
            </li>
          ))}
        </ul>
        <p className={`f-clear ${clear ? 'is-on' : ''}`} role="status">{clear && <><span className="t-strong">Nobody is waiting on you</span><span className="t-small c-soft">Three replies sent</span></>}</p>
      </div>
      <Key icon={clear ? 'undo' : 'reply'} label={next ? `Reply to ${person(next.from).name}` : 'Start again'} onClick={() => setDone(clear ? 0 : done + 1)} />
    </>
  )
}

const nudges = [
  'Hi Sarah, has finance come back on the budget? I can hold the slot until Wednesday.',
  'Hi Sarah, the slot is yours until Wednesday. Is there any news from finance on the budget?',
]

function Nudge() {
  const [sent, setSent] = useState(false)
  const [at, setAt] = useState(0)
  return (
    <div className={`f-stack ${sent ? 'is-sent' : ''}`}>
      <s className="is-top">Just circling back</s>
      <div className="web-card" data-depth={3}>
        <div className="row"><Avatar id="sarah" /><div className="grow"><p className="t-strong">Sarah Wu</p><p className="t-small c-soft" role="status">{sent ? 'Nudge sent just now' : 'Sent 6 days ago'}</p></div><Tag key={String(sent)} tone={sent ? 'green' : 'red'}>{sent ? 'Their turn' : '2 days late'}</Tag></div>
        <Versions all={nudges} at={at} />
        <div className="row">
          <Button kind={sent ? 'secondary' : 'primary'} icon={sent ? 'undo' : 'send'} onClick={() => setSent(!sent)}>{sent ? 'Undo' : 'Send nudge'}</Button>
          <Button className="f-reword" disabled={sent} onClick={() => setAt((at + 1) % nudges.length)}>Reword</Button>
        </div>
        <span className="f-plane" aria-hidden><Icon name="send" /></span>
      </div>
      <s className="is-bottom">Any update on this?</s>
    </div>
  )
}

const drafts: [string, string][] = [
  ['As written', 'Hi Jane, the dates work for me. The Rive files will be with your web team in the same week.'],
  ['Shorter', 'Hi Jane, those dates work. The Rive files will follow that week.'],
  ['Warmer', 'Hi Jane, so good to hear from you. The dates are perfect, and your web team gets the Rive files that week.'],
  ['More formal', 'Dear Jane, I confirm the dates. Your web team will receive the Rive files within the same week.'],
]

function Draft() {
  const [at, setAt] = useState(0)
  const words = useCount(drafts[at][1].split(' ').length)
  return (
    <>
      <div className="web-card" data-depth={3}>
        <div className="row t-small"><Icon name="sparkles" className="c-violet" /><span className="grow c-violet">In your voice</span><span className="c-soft">{words} words</span></div>
        <Versions all={drafts.map(([, text]) => text)} at={at} />
        <div className="row" role="group" aria-label="Tone">
          {drafts.slice(1).map(([tone], i) => <button key={tone} type="button" className="f-tone" aria-pressed={at === i + 1} onClick={() => setAt(at === i + 1 ? 0 : i + 1)}>{tone}</button>)}
        </div>
      </div>
      <Key icon="sparkles" label="Try another tone" onClick={() => setAt((at + 1) % drafts.length)} />
    </>
  )
}

function News() {
  const [left, setLeft] = useState(false)
  return (
    <div className={`f-fan ${left ? 'is-left' : ''}`}>
      <span className="photo is-blue" data-depth={8}><img src={covers} alt="" loading="lazy" /></span>
      <span className="photo is-pink" data-depth={8}><img src={covers} alt="" loading="lazy" /></span>
      <div className="web-card" data-depth={3}>
        <p className="t-strong">This week in 4 minutes</p>
        {['State machines in design systems', 'Variable fonts for motion', 'Portfolio hiring in 2027'].map((t) => <p key={t} className="row t-small c-soft"><Icon name="check" size={14} className="c-green" /><span className="grow">{t}</span></p>)}
        <Button icon={left ? 'undo' : 'user-minus'} onClick={() => setLeft(!left)}>{left ? 'Undo unsubscribe' : 'Unsubscribe from 3'}</Button>
      </div>
    </div>
  )
}

/** Average reply time over seven days, as a share of the tallest bar. */
const week = [100, 88, 92, 74, 68, 60, 54]

function Score({ seen }: { seen: boolean }) {
  const [clear, setClear] = useState(false)
  const score = useCount(seen ? (clear ? 84 : 67) : 0)
  return (
    <>
      <div className="web-card" data-depth={3}>
        <Gauge score={score} />
        <p className="row t-small"><span className="grow c-soft">Response time</span><span className="c-green">Strong</span></p>
        <p className="row t-small"><span className="grow c-soft">Reply backlog</span><span key={String(clear)} className={`f-pop ${clear ? 'c-green' : 'c-amber'}`} role="status">{clear ? 'Clear' : 'Needs work'}</span></p>
        <Button icon={clear ? 'undo' : 'check'} onClick={() => setClear(!clear)}>{clear ? 'Put the backlog back' : 'Clear the backlog'}</Button>
      </div>
      <div className="web-card is-reply-time" data-depth={6}>
        <p className="t-small c-soft">Average reply</p><p className="t-figure">4h 32m</p><Tag tone="green">16.8% faster</Tag>
        <div className="f-week" aria-hidden>{week.map((h, i) => <i key={i} style={{ height: `${h}%`, '--i': i } as CSSProperties} />)}</div>
      </div>
    </>
  )
}

export const Features = () => (
  <div className="features">
    <Feature className="f-wait" title="Longest wait first" text="The person who has waited longest is always at the top.">{() => <Waiting />}</Feature>
    <Feature className="f-nudge" title="Nudges, already written" text="When someone goes quiet, the follow-up is ready to send.">{() => <Nudge />}</Feature>
    <Feature className="f-draft" title="Drafts that sound like you" text="Relay learns from emails you have sent. You always press send.">{() => <Draft />}</Feature>
    <Feature className="f-news is-wide" title="102 newsletters, one page" text="Read the short version, then leave the ones you never open.">{() => <News />}</Feature>
    <Feature className="f-score is-wide" title="See if it is working" text="One score for your inbox, and the habits behind it.">{(seen) => <Score seen={seen} />}</Feature>
  </div>
)
