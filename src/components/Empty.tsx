import type { CSSProperties, ReactNode } from 'react'
import { Icon, type IconName } from './ui'

/** Placed the way Figma does it: x, y, width, height on a 260 by 120 canvas. */
const at = (x: number, y: number, w: number, h: number, more?: CSSProperties) => ({ '--x': x, '--y': y, '--w': w, '--h': h, ...more }) as CSSProperties
type Part = readonly [x: number, y: number, w: number, h: number]
const Bar = ({ is, p }: { is: 'you' | 'them' | 'on-them' | 'line'; p: Part }) => <i className={`bar-${is}`} style={at(...p)} />
const Slot = ({ p, r = 7, turn, className = '' }: { p: Part; r?: number; turn?: number; className?: string }) => <i className={`slot ${className}`} style={at(...p, { borderRadius: r, rotate: `${turn ?? 0}deg` })} />
const Tile = ({ x, y, size, icon, className = '' }: { x: number; y: number; size: number; icon: IconName; className?: string }) => (
  <i className={`tile ${className}`} style={at(x, y, size, size, { borderRadius: size * 0.27 })}><Icon name={icon} size={Math.round(size * 0.42)} /></i>
)
const Letter = ({ p, lines, turn, children }: { p: Part; lines: Part[]; turn?: number; children?: ReactNode }) => (
  <i className="letter" style={at(...p, { rotate: `${turn ?? 0}deg` })}>{lines.map((l) => <i key={l.join()} className="bar-line" style={at(...l)} />)}{children}</i>
)
const rows = (...widths: number[]): Part[] => widths.map((w, i) => [16, 14 + i * 17, w, 7])

const art = {
  'caught-up': <><Bar is="you" p={[0, 34, 70, 14]} /><Bar is="them" p={[74, 72, 54, 14]} /><Bar is="you" p={[132, 34, 62, 14]} /><Tile x={204} y={15} size={52} icon="check" /></>,
  important: <><Letter p={[30, 30, 120, 80]} turn={-6} lines={rows(60, 80, 44)} /><Letter p={[84, 24, 120, 80]} lines={rows(70, 84, 50)} /><Tile x={182} y={8} size={46} icon="star" className="is-yellow" /></>,
  'follow-ups': <><Bar is="you" p={[8, 50, 18, 18]} /><Bar is="on-them" p={[32, 53, 76, 12]} /><Slot p={[112, 53, 92, 12]} r={6} /><Slot p={[210, 46, 26, 26]} r={6} /></>,
  newsletter: <><Slot p={[24, 26, 84, 92]} r={10} turn={-8} /><Slot p={[150, 14, 84, 92]} r={10} turn={8} /><Letter p={[88, 10, 84, 96]} lines={rows(40, 52, 52, 30)} /></>,
  'no-match': <><Slot p={[0, 8, 220, 24]} r={8} /><Slot p={[0, 44, 220, 24]} r={8} /><Slot p={[0, 80, 220, 24]} r={8} /><Tile x={196} y={32} size={50} icon="filter" /></>,
  sent: <><Bar is="line" p={[12, 54, 34, 10]} /><Bar is="them" p={[54, 54, 44, 10]} /><Bar is="you" p={[106, 52, 72, 14]} /><Tile x={190} y={33} size={52} icon="send" /></>,
  drafts: <Letter p={[40, 12, 180, 96]} lines={rows(60, 130, 110, 48)}><i className="caret" style={at(69, 60, 3, 17)} /></Letter>,
  search: <><Letter p={[8, 10, 170, 36]} lines={[[16, 14, 90, 7]]} /><Letter p={[8, 56, 170, 36]} lines={[[16, 14, 60, 7]]} /><Tile x={178} y={44} size={52} icon="search" /></>,
  spam: <><Bar is="them" p={[4, 30, 60, 14]} /><Bar is="them" p={[20, 66, 44, 14]} /><Tile x={100} y={28} size={60} icon="shield-check" /><Bar is="you" p={[182, 50, 72, 14]} /></>,
  trash: <><Slot p={[46, 18, 110, 84]} r={12} turn={-5} /><Tile x={150} y={46} size={52} icon="trash" /></>,
  insights: <>{([[18, 58], [51, 72], [84, 50]] as const).map(([x, h]) => <i key={x} className="bar-you" style={at(x, 112 - h, 22, h, { borderRadius: 6 })} />)}{([[117, 84], [150, 96], [183, 66], [216, 54]] as const).map(([x, h]) => <Slot key={x} p={[x, 112 - h, 22, h]} r={6} />)}</>,
  notifications: <><Bar is="line" p={[30, 44, 54, 10]} /><Bar is="line" p={[48, 66, 36, 10]} /><Tile x={102} y={30} size={56} icon="bell" /><Bar is="line" p={[176, 44, 54, 10]} /><Bar is="line" p={[176, 66, 36, 10]} /></>,
  'needs-reply': <><Bar is="you" p={[14, 34, 64, 14]} /><Bar is="them" p={[82, 72, 56, 14]} /><Slot p={[142, 34, 84, 14]} className="is-yellow" /></>,
}
export type ArtName = keyof typeof art

export const Art = ({ name }: { name: ArtName }) => <div className="art" aria-hidden>{art[name]}</div>

/**
 * Nothing yet: say what will appear, and offer one action. All done: keep it short and point to something useful.
 * No match: repeat the exact search or filters. Not enough yet: say how much there is and how much Relay needs.
 */
export function Empty({ name, title, children, actions, after, level: H = 'h2' }: { name: ArtName; title: string; children: ReactNode; actions?: ReactNode; after?: ReactNode; level?: 'h1' | 'h2' }) {
  return (
    <div className="empty empty-state">
      <Art name={name} />
      <H className="t-title">{title}</H>
      <p className="t-reading">{children}</p>
      {actions && <div className="actions">{actions}</div>}
      {after}
    </div>
  )
}
