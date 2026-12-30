import { useEffect, useRef, useState } from 'react'
import { person } from '../data/people'
import { Avatar, Mark, Tag } from '../components/ui'
import { phone } from './content'
import { calm, spring } from './spring'
import screen from '../images/landing/screen.png'
import screenDark from '../images/landing/screen-dark.png'
import { useStore } from '../store'

/** How far the page scrolls while the letter leaves the envelope. */
const TRAVEL = 480

/** The closed and open envelope. Each part moves at one steady speed; the spring below softens the start, the end and every wheel step. */
const scenes: Record<string, (drop: number) => Keyframe[]> = {
  '.hero-copy': () => [{ opacity: 1 }, { opacity: 0, offset: 0.8 }, { opacity: 0 }],
  '.pocket': (drop) => [{ transform: 'none' }, { transform: `translateY(${drop}px)` }],
  '.flap': () => [{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }],
  '.notice-drift': () => [{ transform: 'none' }, { transform: 'translateY(80px)' }],
}

const links = [['Product', 'features'], ['How it works', 'how'], ['Pricing', 'pricing'], ['Questions', 'questions']] as const
export const START = '#/overview'

function Header() {
  const [open, setOpen] = useState(false)
  const nav = (onPick?: () => void) => links.map(([label, to], i) => <li key={to}><a href={`#/welcome/${to}`} className={i ? '' : 'is-on'} onClick={onPick}>{label}</a></li>)
  return (
    <header className="web-top" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <a href="#/welcome" className="web-brand"><Mark width={30} />Relay</a>
      <nav aria-label="Main" className="web-nav"><ul>{nav()}</ul></nav>
      <a href="#/overview" className="web-login">Log in</a>
      <a href={START} className="web-btn is-primary web-start">Start free</a>
      <button type="button" className="web-menu" aria-expanded={open} aria-controls="web-menu" onClick={() => setOpen(!open)}>Menu</button>
      <nav id="web-menu" aria-label="Menu" className="web-sheet" hidden={!open}>
        <ul>{nav(() => setOpen(false))}</ul>
        <div><a href="#/overview" className="web-btn">Log in</a><a href={START} className="web-btn is-primary">Start free</a></div>
      </nav>
    </header>
  )
}

const art = import.meta.glob<string>('../images/landing/{flap,pocket}-*.svg', { eager: true, query: '?url', import: 'default' })

const Art = ({ name, dark, className }: { name: 'flap' | 'pocket'; dark: boolean; className: string }) => (
  <picture className={className}>
    <source media="(max-width: 599px)" srcSet={art[`../images/landing/${name}-390${dark ? '-dark' : ''}.svg`]} />
    <source media="(max-width: 1199px)" srcSet={art[`../images/landing/${name}-768${dark ? '-dark' : ''}.svg`]} />
    <img src={art[`../images/landing/${name}-1440${dark ? '-dark' : ''}.svg`]} alt="" />
  </picture>
)

export function Hero() {
  const panel = useRef<HTMLElement>(null)
  const { dark } = useStore()

  useEffect(() => {
    const el = panel.current!
    let playing: Animation[] = []
    const open = spring((at) => playing.forEach((a) => { a.currentTime = at * 1000 }), { response: 0.35, rest: 0.0005 })
    const scrolled = () => calm.matches ? 1 : Math.min(1, Math.max(0, scrollY / TRAVEL))
    const build = () => {
      playing.forEach((a) => a.cancel())
      const style = getComputedStyle(el)
      const drop = parseFloat(style.getPropertyValue('--drop'))
      const grow = style.getPropertyValue('--grow').trim()
      playing = Object.entries(scenes).flatMap(([part, keys]) =>
        // With reduced motion the envelope is already open, so the words must stay.
        calm.matches && part === '.hero-copy' ? [] : [...el.querySelectorAll(part)].map((n) => n.animate(keys(drop), { duration: 1000, fill: 'both' })))
      const round = style.getPropertyValue('--round').trim()
      playing.push(el.querySelector('.hero-panel')!.animate([{ clipPath: `inset(0 0 ${grow} 0 round ${round})` }, { clipPath: `inset(0 0 0 0 round ${round})` }], { duration: 1000, fill: 'both' }))
      playing.forEach((a) => a.pause())
      open.jump(scrolled())
    }
    const onScroll = () => open.to(scrolled())
    build()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', build)
    calm.addEventListener('change', build)
    return () => {
      open.stop()
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', build)
      calm.removeEventListener('change', build)
      playing.forEach((a) => a.cancel())
    }
  }, [])

  return (
    <section ref={panel} className="hero-web">
      <Header />
      <div className="hero-panel">
        <div id="main" tabIndex={-1} className="hero-copy">
          <h1 className="web-h1">Know whose turn it is.</h1>
          <p className="web-lead">Relay sorts your email by who needs to reply next, so clients, teammates and invoices never go quiet.</p>
          <div className="web-actions">
            <a href={START} className="web-btn is-primary">Start free</a>
            <a href={START} className="web-btn">See how it works</a>
          </div>
          <p className="t-small c-soft">Free for one inbox. No card needed.</p>
        </div>
        <div className="envelope-web" role="img" aria-label="Relay dashboard sliding out of an envelope">
          <Art name="flap" dark={dark} className="flap" />
          <div className="letter-wide"><img src={dark ? screenDark : screen} alt="" width={1020} height={725} /></div>
          <div className="letter-phone letter-wide">
            <p className="row"><span className="t-title grow">Your turn</span><span className="web-count">18</span></p>
            {phone.map((p) => (
              <div key={p.from} className="row"><Avatar id={p.from} size={34} /><div className="grow"><p className="t-strong">{person(p.from).name}</p><p className="t-small c-soft">{p.subject}</p></div><Tag tone={p.tone}>{p.wait}</Tag></div>
            ))}
          </div>
          <div className="pocket"><i /><Art name="pocket" dark={dark} className="" /></div>
          <div className="notice-drift is-left"><div className="notice-web"><Avatar id="sarah" size={36} /><div><p className="t-strong">Nudge sent to Sarah</p><p className="t-small c-soft">Relay will watch for a reply</p></div></div></div>
          <div className="notice-drift is-right"><div className="notice-web"><Avatar id="james" size={36} /><div><p className="t-strong">James is waiting on you</p><p className="t-small c-soft">Contract redlines, 3 days</p></div><span className="btn primary">Reply</span></div></div>
        </div>
      </div>
    </section>
  )
}
