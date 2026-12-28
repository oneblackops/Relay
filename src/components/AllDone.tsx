import { lazy, Suspense, useState } from 'react'
import { useStore } from '../store'
import { Button, Mark } from './ui'

const EnvelopeRive = lazy(() => import('./EnvelopeRive'))

/** Empty until rive/scene.rml is exported to src/assets (see README). The still logo shows until then. */
const [animation] = Object.values(import.meta.glob<string>('../assets/relay-envelope.riv', { query: '?url', import: 'default', eager: true }))
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

function Envelope() {
  const [still, setStill] = useState(!animation || calm)
  if (still) return <Mark width={120} />
  return (
    <Suspense>
      <EnvelopeRive src={animation} dark={document.documentElement.dataset.theme === 'dark'} onFail={() => setStill(true)} />
    </Suspense>
  )
}

export function AllDone() {
  const { go } = useStore()
  return (
    <div className="content">
      <div className="empty all-done">
        <div className="envelope"><Envelope /></div>
        <h1 className="t-title c-ink">Nobody is waiting on you</h1>
        <p>You answered all 18. The next reply Relay expects is from Sarah Wu.</p>
        <div className="row"><Button kind="primary" icon="clock" onClick={() => go('follow-ups')}>Check follow-ups</Button><Button onClick={() => go('overview')}>Back to Overview</Button></div>
      </div>
    </div>
  )
}
