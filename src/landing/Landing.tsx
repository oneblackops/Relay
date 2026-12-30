import { useEffect, useState, type ReactNode } from 'react'
import { useStore } from '../store'
import { person } from '../data/people'
import { Avatar, Icon, Mark, Tag } from '../components/ui'
import { Features } from './Features'
import { Hero, START } from './Hero'
import { plans, providers, questions, quotes, steps } from './content'
import './landing.css'
import dots from '../images/landing/dots-1440.svg'
import dotsTablet from '../images/landing/dots-768.svg'
import dotsPhone from '../images/landing/dots-390.svg'
import dotsDark from '../images/landing/dots-1440-dark.svg'
import dotsTabletDark from '../images/landing/dots-768-dark.svg'
import dotsPhoneDark from '../images/landing/dots-390-dark.svg'

const Head = ({ title, children }: { title: ReactNode; children: ReactNode }) => (
  <div className="web-head"><h2 className="web-h2">{title}</h2><p className="web-lead">{children}</p></div>
)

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
  const { dark } = useStore()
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
    <div className="landing">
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
            <source media="(max-width: 599px)" srcSet={dark ? dotsPhoneDark : dotsPhone} width={350} height={370} />
            <source media="(max-width: 1199px)" srcSet={dark ? dotsTabletDark : dotsTablet} width={688} height={480} />
            <img src={dark ? dotsDark : dots} width={1203} height={370} alt="" loading="lazy" />
          </picture>
        </section>

        <section id="features" className="web-section">
          <Head title="Less chasing, fewer apologies">Five things Relay does while you do the work.</Head>
          <Features />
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
