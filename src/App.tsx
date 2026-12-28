import { useEffect, useRef, useState, type ComponentType } from 'react'
import { useStore, type Route } from './store'
import { Sidebar } from './components/Sidebar'
import { TopBar } from './components/TopBar'
import { useKeys } from './keys'
import { useListMotion } from './motion'
import { Overview } from './screens/Overview'
import { SmartInbox } from './screens/SmartInbox'
import { Important } from './screens/Important'
import { NeedsReply } from './screens/NeedsReply'
import { FollowUps } from './screens/FollowUps'
import { Newsletter } from './screens/Newsletter'
import { AllEmails } from './screens/AllEmails'
import { Sent } from './screens/Sent'
import { Drafts } from './screens/Drafts'
import { Snoozed } from './screens/Snoozed'
import { Archive } from './screens/Archive'
import { Spam } from './screens/Spam'
import { Trash } from './screens/Trash'
import { Insights } from './screens/Insights'
import { Help } from './screens/Help'
import { Settings } from './screens/Settings'
import { NewEmail } from './screens/NewEmail'

const screens: Record<Route, { title: string; view: ComponentType }> = {
  overview: { title: 'Overview', view: Overview },
  'smart-inbox': { title: 'Smart inbox', view: SmartInbox },
  important: { title: 'Important', view: Important },
  'needs-reply': { title: 'Needs reply', view: NeedsReply },
  'follow-ups': { title: 'Follow ups', view: FollowUps },
  newsletter: { title: 'Newsletter', view: Newsletter },
  'all-emails': { title: 'All emails', view: AllEmails },
  sent: { title: 'Sent', view: Sent },
  drafts: { title: 'Drafts', view: Drafts },
  snoozed: { title: 'Snoozed', view: Snoozed },
  archive: { title: 'Archive', view: Archive },
  spam: { title: 'Spam', view: Spam },
  trash: { title: 'Trash', view: Trash },
  insights: { title: 'Insights', view: Insights },
  help: { title: 'Help or support', view: Help },
  settings: { title: 'Settings', view: Settings },
  'new-email': { title: 'New email', view: NewEmail },
}

export function App() {
  const { route, compose, composeStart } = useStore()
  const [collapsed, setCollapsed] = useState(false)
  const [open, setOpen] = useState(false)
  const { title, view: View } = screens[route]

  const sheet = useRef<HTMLElement>(null)
  useListMotion(sheet)
  // Charts draw the first time a screen opens. After that they are just there.
  const [seen, setSeen] = useState<ReadonlySet<Route>>(new Set())
  useEffect(() => {
    const t = setTimeout(() => setSeen((s) => new Set(s).add(route)), 1600)
    return () => clearTimeout(t)
  }, [route])

  useEffect(() => { document.title = `${title}, Relay` }, [title])

  useKeys({ c: () => route !== 'new-email' && compose() })

  return (
    <div className="app" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <Sidebar collapsed={(collapsed || route === 'new-email') && !open} onCollapse={() => setCollapsed(!collapsed)} open={open} onNavigate={() => setOpen(false)} />
      <button type="button" className={`scrim ${open ? 'is-open' : ''}`} aria-label="Close menu" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} />
      <main ref={sheet} className="sheet" data-first={seen.has(route) ? undefined : ''}>
        <TopBar title={title} onMenu={() => setOpen(true)} />
        {/* Undo can reopen the composer with other text, so it starts again when that changes. */}
        <View key={route === 'new-email' ? `new-${composeStart?.draftId}-${composeStart?.body.length}` : route} />
      </main>
    </div>
  )
}
