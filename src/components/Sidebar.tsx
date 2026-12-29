import { useStore, type Route } from '../store'
import { useSettings } from '../settings'
import { Avatar, Icon, Mark, type IconName } from './ui'

/** Counts that an empty preview takes away. */
const cleared: Partial<Record<Route, Route[]>> = { 'smart-inbox': ['smart-inbox', 'needs-reply', 'follow-ups'], 'needs-reply': ['needs-reply'], 'follow-ups': ['follow-ups'], drafts: ['drafts'] }

type Item = { to: Route; label: string; icon: IconName; count?: number }

export function Sidebar({ collapsed, onCollapse, open, onNavigate }: { collapsed: boolean; onCollapse: () => void; open: boolean; onNavigate: () => void }) {
  const { route, queue, dueFollowUps, drafts, threads, go, problem, preview, since } = useStore()
  const uncounted = problem === 'signedOut' || problem === 'serviceDown' || preview === 'first-day'
  const hidden = preview === 'empty' ? cleared[route] ?? [] : []
  const me = useSettings() as { email: string }
  const groups: Item[][] = [
    [
      { to: 'overview', label: 'Overview', icon: 'mail-open' },
      { to: 'smart-inbox', label: 'Smart inbox', icon: 'inbox', count: threads.length && 36 },
    ],
    [
      { to: 'important', label: 'Important', icon: 'star' },
      { to: 'needs-reply', label: 'Needs reply', icon: 'reply', count: queue.length },
      { to: 'follow-ups', label: 'Follow ups', icon: 'clock', count: dueFollowUps },
    ],
    [
      { to: 'newsletter', label: 'Newsletter', icon: 'newspaper' },
      { to: 'all-emails', label: 'All emails', icon: 'mails' },
      { to: 'sent', label: 'Sent', icon: 'send' },
      { to: 'drafts', label: 'Drafts', icon: 'file-pen', count: drafts.length },
      { to: 'snoozed', label: 'Snoozed', icon: 'alarm-clock' },
      { to: 'archive', label: 'Archive', icon: 'archive' },
      { to: 'spam', label: 'Spam', icon: 'shield-alert' },
      { to: 'trash', label: 'Trash', icon: 'trash' },
    ],
    [
      { to: 'insights', label: 'Insights', icon: 'chart' },
      { to: 'help', label: 'Help or support', icon: 'help' },
      { to: 'settings', label: 'Settings', icon: 'settings' },
    ],
  ]
  return (
    <aside className={`side ${collapsed ? 'is-collapsed' : ''} ${open ? 'is-open' : ''}`}>
      <div className="brand">
        {collapsed ? (
          <button type="button" className="bare-btn" aria-label="Expand sidebar" title="Expand sidebar" onClick={onCollapse}>
            <Mark width={30} />
          </button>
        ) : (
          <>
            <Mark width={30} />
            <span className="t-title grow">Relay</span>
            <button type="button" className="bare-btn" aria-label="Collapse sidebar" title="Collapse sidebar" onClick={onCollapse}>
              <Icon name="panel" className="c-soft" />
            </button>
          </>
        )}
      </div>
      <nav className="nav" aria-label="Mailboxes">
        {groups.map((items, i) => (
          <ul key={i} className={i === groups.length - 1 ? 'last' : ''}>
            {items.map((it) => (
              <li key={it.to}>
                <a href={`#/${it.to}`} aria-current={route === it.to ? 'page' : undefined} title={collapsed ? it.label : undefined} aria-label={it.label} onClick={onNavigate}>
                  <Icon name={it.icon} />
                  <span className="label grow">{it.label}</span>
                  {!!it.count && !uncounted && !hidden.includes(it.to) && <span className="count">{it.count}</span>}
                </a>
              </li>
            ))}
          </ul>
        ))}
      </nav>
      <button type="button" className="account" aria-label={`Account settings, ${me.email}`} onClick={() => { go('settings'); onNavigate() }}>
        <Avatar id="joshua" />
        <span className="label grow t-caption">
          <span className="cut" style={{ display: 'block' }}>{me.email}</span>
          <span className="c-faint" style={{ display: 'block' }}>{problem === 'offline' ? `Offline since ${since}` : 'Premium plan'}</span>
        </span>
      </button>
    </aside>
  )
}
