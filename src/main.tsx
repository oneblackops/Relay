import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import './styles/tokens.css'
import './styles/base.css'
import './styles/ui.css'
import './styles/shell.css'
import './styles/screens.css'
import './styles/screens-2.css'
import './styles/screens-3.css'
import './styles/states.css'
import './styles/motion.css'
import { App } from './App'
import { StoreProvider, useStore } from './store'

// The landing page loads on its own, so the app does not carry it.
const Landing = lazy(() => import('./landing/Landing').then((m) => ({ default: m.Landing })))
const Page = () => (useStore().route === 'welcome' ? <Suspense><Landing /></Suspense> : <App />)

// Every visit starts on the landing page, so a reload goes back there. A link to one screen still opens that screen.
const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
if (visit?.type === 'reload' && !location.hash.startsWith('#/welcome')) history.replaceState(null, '', '#/welcome')

createRoot(document.getElementById('root')!).render(<StrictMode><StoreProvider><Page /></StoreProvider></StrictMode>)
