import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useStore } from '../store'
import { useSettings } from '../settings'
import { Button, Icon, type IconName } from './ui'

/*
 * Use the smallest pattern that fits: a field, then a line in place, then a card, then a banner, then a toast, and a
 * full page only when nothing else on the screen works. Every one has an icon and words, so colour is never the only sign.
 */

const banners = {
  error: { icon: 'alert', className: 'tone-red' },
  offline: { icon: 'wifi-off', className: 'tone-amber' },
  slow: { icon: 'loader', className: 'tone-blue' },
  fixed: { icon: 'check', className: 'tone-green' },
} as const satisfies Record<string, { icon: IconName; className: string }>

/** Takes the place of the greeting while something affects the whole page. */
export function Banner({ kind, title, children, onRetry, retrying }: { kind: keyof typeof banners; title: string; children: ReactNode; onRetry?: () => void; retrying?: boolean }) {
  const b = banners[kind]
  return (
    <div className={`banner ${b.className}`} role={kind === 'error' ? 'alert' : 'status'}>
      <Icon name={b.icon} className={kind === 'slow' ? 'is-spinning' : ''} />
      <p className="grow"><strong className="t-strong">{title}</strong> <span>{children}</span></p>
      {onRetry && <Button disabled={retrying} onClick={onRetry}>{retrying ? 'Trying…' : 'Try again'}</Button>}
    </div>
  )
}

/** Sits inside a card, so its heading and menus stay and only this card is asked for again. */
export function CardError({ title, children, onRetry, icon = 'alert', plain, retrying }: { title: string; children: ReactNode; onRetry?: () => void; icon?: IconName; /** Leaves the icon tile out, for short cards. */ plain?: boolean; retrying?: boolean }) {
  return (
    <div className="card-error" role="status">
      {!plain && <span className="tile"><Icon name={icon} size={18} /></span>}
      <p className="t-strong">{title}</p>
      <p className="t-small c-soft">{children}</p>
      {onRetry && <Button icon="refresh" disabled={retrying} onClick={onRetry}>{retrying ? 'Trying…' : 'Try again'}</Button>}
    </div>
  )
}

/** A failed action, next to the thing that failed. It stays until it is fixed, and focus moves to it. */
export function InlineError({ title, children, icon = 'alert', actions, focus = true }: { title: string; children: ReactNode; icon?: IconName; actions?: ReactNode; focus?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { if (focus) box.current?.focus({ preventScroll: true }) }, [focus])
  return (
    <div ref={box} tabIndex={-1} className="inline-error" role="alert">
      <Icon name={icon} className="c-red" />
      <div className="grow"><p className="t-strong c-red">{title}</p><p className="t-small">{children}</p></div>
      {actions}
    </div>
  )
}

export function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return <p id={id} className="field-error t-small" role="alert"><Icon name="alert" size={14} />{children}</p>
}

/** The relay with its middle leg missing. */
function BrokenLane({ dropped }: { dropped: boolean }) {
  return (
    <div className="art broken" aria-hidden>
      <i className="bar-you" style={{ '--x': 0, '--y': 22, '--w': 92, '--h': 16 } as CSSProperties} />
      <i className="slot" style={{ '--x': 100, '--y': 22, '--w': 80, '--h': 16 } as CSSProperties} />
      <i className="bar-them" style={{ '--x': 188, '--y': 22, '--w': 92, '--h': 16 } as CSSProperties} />
      {dropped
        ? <i className="bar-wait" style={{ '--x': 109, '--y': 80, '--w': 80, '--h': 16, rotate: '-14deg' } as CSSProperties} />
        : <i className="tile" style={{ '--x': 114, '--y': 4, '--w': 52, '--h': 52 } as CSSProperties}><Icon name="unplug" size={22} /></i>}
    </div>
  )
}

const WAIT = 20

/** Nothing on the screen can work. The sidebar stays, so the way out is still there. */
export function ProblemPage({ kind }: { kind: 'signedOut' | 'serviceDown' }) {
  const { retry, retrying, since, go } = useStore()
  const { email } = useSettings()
  const [left, setLeft] = useState(WAIT)
  const down = kind === 'serviceDown'

  useEffect(() => {
    if (!down || retrying) return
    if (!left) { setLeft(WAIT); retry(); return }
    const t = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(t)
  }, [down, left, retry, retrying])

  return (
    <div className="content">
      <div className="empty problem">
        <BrokenLane dropped={down} />
        <h2 className="t-title">{down ? 'Relay isn’t working right now' : 'Relay lost access to your inbox'}</h2>
        <p className="t-reading">{down
          ? 'The problem is on our side, not yours. You can still read and send email with your usual provider.'
          : `Your email provider signed Relay out of ${email}. Your emails are safe. Reconnect to see new ones.`}</p>
        <div className="actions">
          <Button kind="primary" icon="refresh" disabled={retrying} onClick={() => { setLeft(WAIT); retry() }}>{retrying ? (down ? 'Trying…' : 'Reconnecting…') : down ? 'Try again' : 'Reconnect account'}</Button>
          <Button onClick={() => go(down ? 'help' : 'settings')}>{down ? 'Check status' : 'Use another account'}</Button>
        </div>
        <p className="t-small c-faint">{!down ? `Last updated today at ${since}` : retrying ? 'Trying again now' : `Trying again by itself in ${left} ${left === 1 ? 'second' : 'seconds'}`}</p>
      </div>
    </div>
  )
}

/** Grey shapes the size of what is coming. */
export const Bone = ({ w, h = 11, light, r }: { w: number | string; h?: number; light?: boolean; r?: number }) => <i className={`bone ${light ? 'is-light' : ''}`} style={{ width: w, height: h, borderRadius: r }} />

export function BoneRows({ square }: { square?: boolean }) {
  return (
    <div className="bone-rows" aria-hidden>
      {[150, 136, 122].map((w) => <div key={w}><Bone w={30} h={30} light r={square ? 9 : 15} /><span><Bone w={w} /><Bone w={110} h={9} light /></span></div>)}
    </div>
  )
}
