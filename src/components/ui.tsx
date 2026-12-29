import { useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react'
import { person, type PersonId } from '../data/people'
import portraits from '../images/portraits.png'
import mark from '../images/relay-mark.svg'
import markDark from '../images/relay-mark-dark.svg'

/** Images are imported, not served from a public folder, so a missing one stops the build instead of leaving a gap. */
const icons = import.meta.glob<string>('../images/icons/*.svg', { eager: true, query: '?url', import: 'default' })

export type Tone = 'neutral' | 'red' | 'amber' | 'green' | 'blue' | 'violet' | 'paper'

export type IconName =
  | 'mail-open' | 'inbox' | 'star' | 'star-fill' | 'reply' | 'clock' | 'newspaper' | 'mails' | 'send' | 'file-pen'
  | 'alarm-clock' | 'archive' | 'shield-alert' | 'trash' | 'chart' | 'help' | 'settings' | 'search' | 'bell' | 'plus'
  | 'panel' | 'right' | 'down' | 'x' | 'check' | 'more' | 'clip' | 'sparkles' | 'up' | 'dn' | 'arrow-up' | 'forward'
  | 'undo' | 'calendar' | 'user-minus' | 'tag' | 'filter' | 'download' | 'shield-check'
  | 'wifi-off' | 'alert' | 'refresh' | 'unplug' | 'loader'

/** The exported Figma icon, used as a mask so it takes the text colour in both themes. */
export function Icon({ name, size, className = '' }: { name: IconName; size?: number; className?: string }) {
  const style = { '--src': `url("${icons[`../images/icons/${name}.svg`]}")`, ...(size && { width: size, height: size }) } as CSSProperties
  return <span aria-hidden className={`icon ${className}`} style={style} />
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'primary' | 'secondary' | 'quiet'; icon?: IconName }

export function Button({ kind = 'secondary', icon, children, className = '', ...rest }: ButtonProps) {
  return (
    <button type="button" className={`btn ${kind} ${className}`} {...rest}>
      {icon && <Icon name={icon} />}
      <span className="label">{children}</span>
    </button>
  )
}

export function IconButton({ icon, label, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string }) {
  return (
    <button type="button" className="icon-btn" aria-label={label} title={label} {...rest}>
      <Icon name={icon} />
    </button>
  )
}

/** The three-dot button and the actions behind it. */
export function MoreMenu({ items, bare }: { bare?: boolean; items: { label: string; icon: IconName; run: () => void }[] }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="more-menu" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      {bare
        ? <button type="button" className="bare-btn" aria-label="More actions" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="more" className="c-faint" /></button>
        : <IconButton icon="more" label="More actions" aria-expanded={open} onClick={() => setOpen(!open)} />}
      {open && (
        <div className="pop">
          {items.map((it) => <button key={it.label} type="button" className="item t-small" onClick={() => { setOpen(false); it.run() }}><Icon name={it.icon} className="c-soft" />{it.label}</button>)}
        </div>
      )}
    </div>
  )
}

export function Tag({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`tag tone-${tone}`}>{children}</span>
}

export function Badge({ tone, icon }: { tone: Tone; icon: IconName }) {
  return <span className={`badge tone-${tone}`}><Icon name={icon} /></span>
}

/** A portrait cropped from the shared contact sheet, or initials on a tint. */
export function Avatar({ id, size = 32, tone }: { id: PersonId; size?: number; tone?: Tone }) {
  const p = person(id)
  const box = { width: size, height: size }
  if (!p.portrait) return <span aria-hidden className={`avatar tone-${tone ?? p.tone ?? 'neutral'}`} style={box}>{p.initials}</span>
  const [col, row] = p.portrait
  return (
    <span aria-hidden className="avatar" style={box}>
      <img alt="" src={portraits} style={{ left: `${-9.52 - col * 119.05}%`, top: `${-5.71 - row * 119.05}%` }} />
    </span>
  )
}

export function Check({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} aria-label={label} className="check" onClick={onChange}>
      <Icon name="check" />
    </button>
  )
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className="toggle" onClick={onChange}>
      <span />
    </button>
  )
}

export function Segments<T extends string>({ options, value, onChange, label }: { options: readonly T[]; value: T; onChange: (v: T) => void; label: string }) {
  const group = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const on = group.current?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!group.current || !on) return
    const place = () => {
      pill.current?.style.setProperty('--l', `${on.offsetLeft}px`)
      pill.current?.style.setProperty('--r', `${group.current!.offsetWidth - on.offsetLeft - on.offsetWidth}px`)
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(group.current)
    return () => ro.disconnect()
  }, [value])
  return (
    <div ref={group} className="segments" role="group" aria-label={label}>
      <span ref={pill} className="pill" aria-hidden />
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)}>{o}</button>
      ))}
    </div>
  )
}

export function Pick<T extends string>({ options, value, onChange, label, icon, on }: { icon?: IconName; /** Marks a filter that is narrowing the list. */ on?: boolean; options: readonly T[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <span className={`pick ${icon ? 'is-boxed' : ''} ${on ? 'is-on' : ''}`}>
      {icon && <Icon name={icon} />}
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
      <Icon name="down" />
    </span>
  )
}

export type Turn = 'you' | 'them' | 'on-you' | 'on-them'
export type LaneData = readonly (readonly [Turn, number])[]

const turns: Record<Turn, { label: string; color: string; top: boolean }> = {
  you: { label: 'You', color: 'var(--blue)', top: true },
  them: { label: 'Them', color: 'var(--track)', top: false },
  'on-you': { label: 'Waiting on you', color: 'var(--yellow)', top: true },
  'on-them': { label: 'Waiting on them', color: 'var(--violet)', top: false },
}

/** Each entry is a turn and its share of the conversation in percent. `passing` plays the last two turns. */
export function Lane({ data, index = 0, passing }: { data: LaneData; index?: number; passing?: boolean }) {
  let at = 0
  const summary = data.map(([t, n]) => `${turns[t].label} ${n}%`).join(', ')
  return (
    <div className={`lane ${passing ? 'is-passing' : ''}`} role="img" aria-label={`Turns: ${summary}`} style={{ '--i': index } as CSSProperties}>
      {data.map(([t, share], i) => {
        const left = at
        at += share
        return (
          <span key={i}>
            <b style={{ left: `${left}%`, width: `calc(${share}% - 2px)`, top: turns[t].top ? 0 : 13, background: turns[t].color }} />
            {i < data.length - 1 && <i style={{ left: `calc(${at}% - 1.75px)` }} />}
          </span>
        )
      })}
    </div>
  )
}

export function LaneLegend({ waiting }: { waiting: 'on-you' | 'on-them' }) {
  return (
    <ul className="legend">
      {(['you', 'them', waiting] as const).map((t) => <li key={t}><i style={{ background: turns[t].color }} />{turns[t].label}</li>)}
    </ul>
  )
}

/** The logo. The design has a lighter envelope for the dark theme. */
export function Mark({ width }: { width: number }) {
  const size = { width, height: (width * 206) / 216 }
  return (
    <>
      <img className="on-light" src={mark} alt="" style={size} />
      <img className="on-dark" src={markDark} alt="" style={size} />
    </>
  )
}
