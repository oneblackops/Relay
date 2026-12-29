import { useEffect, useState, type ReactNode } from 'react'
import { useStore } from '../store'
import { person } from '../data/people'
import { Gauge } from '../components/charts'
import { Avatar, Button, Icon, Lane, Mark, Tag, type IconName } from '../components/ui'
import { Hero, START } from './Hero'
import { plans, providers, questions, quotes, steps, waits } from './content'
import './landing.css'
import covers from '../images/covers.png'
import dots from '../images/landing/dots-1440.svg'
import dotsTablet from '../images/landing/dots-768.svg'
import dotsPhone from '../images/landing/dots-390.svg'

const Head = ({ title, children }: { title: ReactNode; children: ReactNode }) => (
  <div className="web-head"><h2 className="web-h2">{title}</h2><p className="web-lead">{children}</p></div>
)

/** A picture of the product. It looks like the app but does nothing, so keyboards and screen readers pass over it. */
const Feature = ({ title, text, className, children }: { title: string; text: string; className: string; children: ReactNode }) => (
  <article className={`feature ${className}`}>
    <h3 className="web-h3">{title}</h3>
    <p className="c-soft">{text}</p>
    <div className="feature-art" aria-hidden inert><div>{children}</div></div>
  </article>
)
const Tile = ({ icon, className }: { icon: IconName; className: string }) => <span className={`web-tile ${className}`}><Icon name={icon} /></span>

function Pricing() {
  const [yearly, setYearly] = useState(false)
  return (
    <section id="pricing" className="web-section">
      <Head title={<>Start free. <br className="not-phone" />Upgrade when it gets busy.</>}>Cancel any time. Your email stays in your own account.</Head>
      <div className="billing" role="group" aria-label="Billing">
        <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>Monthly</button>
        <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>Yearly, 2 months free</button>
      </div>
      <div className="plans">
        {plans.map((p) => (
          <article key={p.name} className={`plan ${p.best ? 'is-best' : ''}`}>
            <div className="plan-top">
              <div>
                <div className="row"><h3 className="web-h3 grow">{p.name}</h3>{p.best && <Tag tone="paper">Most useful</Tag>}</div>
                <p className="t-small c-soft">{p.about}</p>
              </div>
              <p className="price" aria-live="polite"><strong className="web-h2">${yearly ? p.yearly : p.monthly}</strong> <span className="t-small c-soft">{p.unit}{yearly && p.monthly > 0 && ', billed yearly'}</span></p>
              <a href={START} className={`web-btn ${p.best ? 'is-primary' : ''}`}>{p.act}</a>
            </div>
            <ul>{p.has.map((h) => <li key={h}><Icon name="check" className="c-green" />{h}</li>)}</ul>
          </article>
        ))}
      </div>
    </section>
  )
}

function Questions() {
  const [open, setOpen] = useState<number[]>([0])
  return (
    <section id="questions" className="web-section web-ask">
      <Head title="Questions people ask">Not here? Write to us and a person will answer.</Head>
      <div className="faq">
        {questions.map(([q, a], i) => {
          const on = open.includes(i)
          return (
            <div key={q}>
              <h3><button type="button" aria-expanded={on} aria-controls={`answer-${i}`} onClick={() => setOpen(on ? open.filter((n) => n !== i) : [...open, i])}><span className="grow">{q}</span><Icon name={on ? 'x' : 'plus'} /></button></h3>
              <p id={`answer-${i}`} hidden={!on}>{a}</p>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Footer() {
  const { toast } = useStore()
  const nowhere = (what: string) => () => toast(`Relay is a concept, so there is no ${what} page`)
  const groups: [string, [string, string | (() => void)][]][] = [
    ['Product', [['How it works', '#/welcome/how'], ['Pricing', '#/welcome/pricing'], ['What’s new', nowhere('news')]]],
    ['Help', [['Questions', '#/welcome/questions'], ['Contact', '#/help'], ['Status', nowhere('status')]]],
    ['Legal', [['Privacy', nowhere('privacy')], ['Terms', nowhere('terms')]]],
  ]
  return (
    <footer className="web-foot">
      <div className="web-foot-top">
        <div className="grow"><p className="web-brand"><Mark width={30} />Relay</p><p className="c-soft">Email that knows whose turn it is.</p></div>
        <nav aria-label="Footer">
          {groups.map(([name, items]) => (
            <div key={name}>
              <h2 className="t-strong">{name}</h2>
              <ul>{items.map(([label, to]) => <li key={label}>{typeof to === 'string' ? <a href={to}>{label}</a> : <button type="button" onClick={to}>{label}</button>}</li>)}</ul>
            </div>
          ))}
        </nav>
      </div>
      <p className="t-small c-soft">Relay is a portfolio concept by Joshua Egwu. It is not a live product.</p>
    </footer>
  )
}

export function Landing() {
  useEffect(() => {
    document.title = 'Relay, email that knows whose turn it is'
    // Addresses such as #/welcome/pricing open the page at that section.
    const jump = (smooth: boolean) => {
      const id = location.hash.split('/')[2]
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
      const behavior = smooth && !calm ? 'smooth' : 'instant'
      if (id) document.getElementById(id)?.scrollIntoView({ behavior })
      else if (location.hash.startsWith('#/welcome')) scrollTo({ top: 0, behavior })
    }
    // A second click on the same link changes no address, so clicks are watched as well.
    const onClick = (e: MouseEvent) => { if ((e.target as Element).closest?.(`a[href="${location.hash}"]`)) jump(true) }
    const onHash = () => jump(true)
    jump(false)
    addEventListener('hashchange', onHash)
    addEventListener('click', onClick)
    return () => { removeEventListener('hashchange', onHash); removeEventListener('click', onClick); scrollTo(0, 0) }
  }, [])

  return (
    // The design is light only, so the page keeps the light colours when the app is dark.
    <div className="landing" data-theme="light">
      <button type="button" className="skip web-btn is-primary" onClick={() => document.getElementById('main')?.focus()}>Skip to main content</button>
      <main>
        <Hero />

        <section className="works-with" aria-label="Works with">
          <p className="c-soft">Works with the email you already have</p>
          <ul>{providers.map((p) => <li key={p}>{p}</li>)}</ul>
        </section>

        <section id="how" className="web-section">
          <Head title="Every thread is a relay">Relay reads the back and forth, then shows you who is holding things up.</Head>
          <ol className="legs">
            {steps.map((s) => (
              <li key={s.title} className={s.low ? 'is-low' : ''}>
                <span className="leg"><i style={{ background: s.color }} /></span>
                <div><Tag tone={s.tone}>{s.by}</Tag><h3 className="web-h3">{s.title}</h3><p className="c-soft">{s.text}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <section className="web-section">
          <Head title={<>1,279 emails in a week.<br />18 need you.</>}>That is the sample inbox inside Relay. The other 1,261 can wait.</Head>
          <picture className="dots">
            <source media="(max-width: 599px)" srcSet={dotsPhone} width={350} height={370} />
            <source media="(max-width: 1199px)" srcSet={dotsTablet} width={688} height={480} />
            <img src={dots} width={1203} height={370} alt="" loading="lazy" />
          </picture>
        </section>

        <section id="features" className="web-section">
          <Head title="Less chasing, fewer apologies">Five things Relay does while you do the work.</Head>
          <div className="features">
            <Feature className="f-wait" title="Longest wait first" text="The person who has waited longest is always at the top.">
              <div className="web-card">
                {waits.map((w) => <div key={w.from} className="f-row"><div className="row"><Avatar id={w.from} size={28} /><span className="t-strong grow">{person(w.from).name}</span><Tag tone="red">{w.wait}</Tag></div><Lane data={w.lane} /></div>)}
              </div>
              <Tile icon="reply" className="is-reply" />
            </Feature>
            <Feature className="f-nudge" title="Nudges, already written" text="When someone goes quiet, the follow-up is ready to send.">
              <s className="is-top">Just circling back</s><s className="is-bottom">Any update on this?</s>
              <div className="web-card">
                <div className="row"><Avatar id="sarah" /><div className="grow"><p className="t-strong">Sarah Wu</p><p className="t-small c-soft">Sent 6 days ago</p></div><Tag tone="red">2 days late</Tag></div>
                <p>Hi Sarah, has finance come back on the budget? I can hold the slot until Wednesday.</p>
                <div className="row"><Button kind="primary" icon="send">Send nudge</Button><Button>Edit</Button></div>
              </div>
            </Feature>
            <Feature className="f-draft" title="Drafts that sound like you" text="Relay learns from emails you have sent. You always press send.">
              <div className="web-card">
                <div className="row t-small"><Icon name="sparkles" className="c-violet" /><span className="grow c-violet">In your voice</span><span className="c-soft">19 words</span></div>
                <p>Hi Jane, the dates work for me. The Rive files will be with your web team in the same week.</p>
                <div className="row"><Tag>Shorter</Tag><Tag>Warmer</Tag><Tag>More formal</Tag></div>
              </div>
              <Tile icon="sparkles" className="is-spark" /><Tile icon="check" className="is-check" />
            </Feature>
            <Feature className="f-news is-wide" title="102 newsletters, one page" text="Read the short version, then leave the ones you never open.">
              <span className="photo is-blue"><img src={covers} alt="" loading="lazy" /></span><span className="photo is-pink"><img src={covers} alt="" loading="lazy" /></span>
              <div className="web-card">
                <p className="t-strong">This week in 4 minutes</p>
                {['State machines in design systems', 'Variable fonts for motion', 'Portfolio hiring in 2027'].map((t) => <p key={t} className="row t-small c-soft"><span className="grow">{t}</span><Icon name="right" size={14} /></p>)}
                <Button icon="user-minus">Unsubscribe from 3</Button>
              </div>
            </Feature>
            <Feature className="f-score is-wide" title="See if it is working" text="One score for your inbox, and the habits behind it.">
              <div className="web-card">
                <Gauge score={67} />
                <p className="row t-small"><span className="grow c-soft">Response time</span><span className="c-green">Strong</span></p>
                <p className="row t-small"><span className="grow c-soft">Reply backlog</span><span className="c-amber">Needs work</span></p>
              </div>
              <div className="web-card is-reply-time"><p className="t-small c-soft">Average reply</p><p className="t-figure">4h 32m</p><Tag tone="green">16.8% faster</Tag></div>
            </Feature>
          </div>
        </section>

        <section className="web-section">
          <Head title="What a calmer inbox sounds like">Sample quotes, written for this concept. <br className="only-wide" />Real ones will come from user testing.</Head>
          <div className="quotes">
            {quotes.map((q) => (
              <figure key={q.from}>
                <Tag>{q.about}</Tag>
                <blockquote className="web-quote">“{q.text}”</blockquote>
                <figcaption className="row"><Avatar id={q.from} size={48} /><div><p className="t-strong">{person(q.from).name}</p><p className="t-small c-soft">{q.role}</p></div></figcaption>
              </figure>
            ))}
          </div>
        </section>

        <Pricing />
        <Questions />

        <section className="last-call">
          <Mark width={150} />
          <h2 className="web-h1">Your move.</h2>
          <p className="web-lead">Connect your inbox and see who is waiting on you.</p>
          <a href={START} className="web-btn is-primary">Start free</a>
        </section>
      </main>
      <Footer />
    </div>
  )
}
