import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { replied, threads as seedThreads, type Thread } from './data/threads'
import { waiting } from './data/waiting'
import type { PersonId } from './data/people'
import { drafts as seedDrafts, resume, type Draft } from './data/drafts'
import { keep, read, useKept } from './kept'
import { Icon } from './components/ui'
import { fadeTheme } from './motion'

export const routes = [
  'welcome',
  'overview', 'smart-inbox', 'important', 'needs-reply', 'follow-ups', 'newsletter', 'all-emails', 'sent', 'drafts',
  'snoozed', 'archive', 'spam', 'trash', 'insights', 'help', 'settings', 'new-email',
] as const
export type Route = (typeof routes)[number]
/** Screens inside the app. The landing page stands on its own. */
export type AppRoute = Exclude<Route, 'welcome'>
export type Theme = 'Light' | 'Dark' | 'Auto'
export type RowHeight = 'Compact' | 'Comfortable'
export type Compose = { to: PersonId[]; subject: string; body: string; draftId?: string; assistant?: boolean }

/** Everything that can go wrong. One value drives every error state. */
export const errorTypes = ['fieldError', 'sendFailed', 'cardFailed', 'slow', 'offline', 'backgroundFailed', 'signedOut', 'serviceDown'] as const
export type ErrorType = (typeof errorTypes)[number]
/** These affect the whole app, so they last until they are fixed. The others end when you leave the screen. */
const lasting: ErrorType[] = ['offline', 'signedOut', 'serviceDown']

type Toast = { id: number; text: string; undo?: () => void; again?: () => void; tone?: 'error' | 'fixed'; leaving?: boolean }

type Store = {
  route: Route
  go: (r: Route) => void
  theme: Theme
  setTheme: (t: Theme) => void
  rowHeight: RowHeight
  setRowHeight: (r: RowHeight) => void
  toast: (text: string, undo?: () => void, stay?: number) => void
  /** Something failed in the background. Stays until it is closed or tried again. */
  failed: (text: string, again: () => void) => void
  /** The `state` part of the address, such as #/sent?state=empty. It previews states that sample mail cannot reach. */
  preview: string
  problem: ErrorType | null
  /** The time of the last mail Relay could fetch. */
  since: string
  /** True for three seconds after a problem ends. */
  fixed: boolean
  retrying: boolean
  retry: () => void
  /** Replies that could not be sent, by thread. They go out when the problem ends. */
  unsent: Record<string, string>
  setUnsent: (fn: (u: Record<string, string>) => Record<string, string>) => void
  threads: Thread[]
  setThreads: (fn: (t: Thread[]) => Thread[]) => void
  threadId: string
  setThreadId: (id: string) => void
  /** Puts mail back in the smart inbox and returns the undo. */
  addThreads: (mails: { id: string; from: PersonId; subject: string; snippet?: string }[]) => () => void
  openMail: (from: PersonId, subject: string, snippet: string, time: string) => void
  /** Ids from data/waiting that still need a reply. */
  queue: string[]
  setQueue: (fn: (q: string[]) => string[]) => void
  dueFollowUps: number
  setDueFollowUps: (n: number) => void
  drafts: Draft[]
  setDrafts: (d: Draft[]) => void
  compose: (start?: Partial<Compose>) => void
  composeStart: Compose | null
}

const Ctx = createContext<Store | null>(null)

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore must be used inside StoreProvider')
  return s
}

const readPreview = () => new URLSearchParams(location.hash.split('?')[1]).get('state') ?? ''
const asError = (s: string) => (errorTypes as readonly string[]).includes(s) ? (s as ErrorType) : null
const clock = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

const readRoute = (): Route => {
  const r = location.hash.slice(2).split(/[/?]/)[0] as Route
  return routes.includes(r) ? r : 'overview'
}

function useSaved<T extends string>(key: string, initial: T) {
  const [value, set] = useState<T>(() => (localStorage.getItem(key) as T | null) ?? initial)
  useEffect(() => localStorage.setItem(key, value), [key, value])
  return [value, set] as const
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState(readRoute)
  const [theme, saveTheme] = useSaved<Theme>('relay-theme', 'Light')
  const [rowHeight, setRowHeight] = useSaved<RowHeight>('relay-rows', 'Comfortable')
  const [note, setNote] = useState<Toast | null>(null)
  const [threads, setThreads] = useState(seedThreads)
  const [threadId, setThreadId] = useState('spring')
  const [queue, setQueue] = useState(() => waiting.map((w) => w.id))
  const [dueFollowUps, setDueFollowUps] = useState(4)
  const [drafts, setDrafts] = useKept<Draft[]>('drafts', seedDrafts)
  // A direct visit to New email carries on with the draft shown in the design.
  const [composeStart, setComposeStart] = useState<Compose | null>(() => resume(seedDrafts[2]))
  const timer = useRef(0)

  const [preview, setPreview] = useState(readPreview)
  const [problem, setProblem] = useState<ErrorType | null>(() => asError(readPreview()) ?? (navigator.onLine ? null : 'offline'))
  const [since, setSince] = useState(() => (asError(readPreview()) || navigator.onLine ? '14:05' : clock()))
  const [fixed, setFixed] = useState(false)
  const [retrying, setRetrying] = useState(false)
  const [unsent, setUnsent] = useState<Record<string, string>>({})

  useEffect(() => {
    const sync = () => {
      const next = readPreview()
      setRoute(readRoute())
      setPreview(next)
      setProblem((now) => asError(next) ?? (now && lasting.includes(now) ? now : null))
    }
    const lost = () => { setSince(clock()); setProblem('offline') }
    addEventListener('hashchange', sync)
    addEventListener('offline', lost)
    return () => { removeEventListener('hashchange', sync); removeEventListener('offline', lost) }
  }, [])

  useEffect(() => {
    const dark = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      document.documentElement.dataset.theme = theme === 'Dark' || (theme === 'Auto' && dark.matches) ? 'dark' : 'light'
    }
    apply()
    dark.addEventListener('change', apply)
    return () => dark.removeEventListener('change', apply)
  }, [theme])

  const go = useCallback((r: Route) => { location.hash = `/${r}` }, [])

  const setTheme = useCallback((t: Theme) => fadeTheme(() => saveTheme(t)), [saveTheme])

  const dismiss = useCallback(() => {
    clearTimeout(timer.current)
    setNote((n) => n && { ...n, leaving: true })
    timer.current = window.setTimeout(() => setNote(null), 180)
  }, [])

  const toast = useCallback((text: string, undo?: () => void, stay = 6000) => {
    clearTimeout(timer.current)
    setNote({ id: Date.now(), text, undo })
    timer.current = window.setTimeout(dismiss, stay)
  }, [dismiss])

  const failed = useCallback<Store['failed']>((text, again) => {
    clearTimeout(timer.current)
    setNote({ id: Date.now(), text, again, tone: 'error' })
  }, [])

  const solve = useCallback(() => {
    setRetrying(false)
    setProblem(null)
    setPreview('')
    if (readPreview()) history.replaceState(null, '', location.hash.split('?')[0])
    setFixed(true)
    // Replies written while the connection was gone go out now.
    const waitingToGo = Object.entries(unsent)
    if (!waitingToGo.length) return
    setUnsent({})
    const ids = waitingToGo.map(([id]) => id)
    setThreads((all) => waitingToGo.reduce((t, [id, text]) => replied(t, id, text), all))
    setQueue((q) => q.filter((id) => !ids.includes(id)))
    keep('answered', read('answered', 5) + ids.length)
    clearTimeout(timer.current)
    setNote({ id: Date.now(), text: ids.length > 1 ? `Sent ${ids.length} replies that were waiting` : 'Sent the reply that was waiting', tone: 'fixed' })
    timer.current = window.setTimeout(dismiss, 6000)
  }, [unsent, dismiss])

  useEffect(() => {
    if (!fixed) return
    const t = setTimeout(() => setFixed(false), 3000)
    return () => clearTimeout(t)
  }, [fixed])

  useEffect(() => {
    const back = () => { if (problem === 'offline') solve() }
    addEventListener('online', back)
    return () => removeEventListener('online', back)
  }, [problem, solve])

  const retry = useCallback(() => {
    setRetrying(true)
    setTimeout(() => (navigator.onLine ? solve() : setRetrying(false)), 700)
  }, [solve])

  const addThreads = useCallback<Store['addThreads']>((mails) => {
    const added = mails.map((m): Thread => ({
      id: `back-${m.id}`, from: m.from, group: 'Good to know', time: 'Now', subject: m.subject, snippet: m.snippet ?? 'Back in your inbox',
      category: 'Primary', total: 1, state: 'No reply needed', messages: [{ from: m.from, at: 'Earlier', body: [m.snippet || m.subject] }],
    }))
    const ids = new Set(added.map((t) => t.id))
    setThreads((all) => [...all.filter((t) => !ids.has(t.id)), ...added])
    return () => setThreads((all) => all.filter((t) => !ids.has(t.id)))
  }, [])

  const openMail = useCallback<Store['openMail']>((from, subject, snippet, time) => {
    const found = threads.find((t) => t.from === from && t.subject === subject)
    if (found) setThreadId(found.id)
    else {
      const id = `${from}-${subject}`
      setThreads((all) => [...all, {
        id, from, group: 'Good to know', time, subject, snippet, category: 'Primary', total: 1, state: 'No reply needed',
        messages: [{ from, at: time, body: [snippet] }],
      }])
      setThreadId(id)
    }
    go('smart-inbox')
  }, [threads, go])

  const compose = useCallback((start?: Partial<Compose>) => {
    setComposeStart(start ? { to: [], subject: '', body: '', ...start } : null)
    go('new-email')
  }, [go])

  const value = useMemo<Store>(() => ({
    route, go, theme, setTheme, rowHeight, setRowHeight, toast, failed, preview, problem, since, fixed, retrying, retry, unsent, setUnsent, threads, setThreads, threadId, setThreadId, addThreads, openMail,
    queue, setQueue, dueFollowUps, setDueFollowUps, drafts, setDrafts, compose, composeStart,
  }), [route, go, theme, setTheme, rowHeight, setRowHeight, toast, failed, preview, problem, since, fixed, retrying, retry, unsent, threads, threadId, addThreads, openMail, queue, dueFollowUps, drafts, setDrafts, compose, composeStart])

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className={`toasts ${note?.tone === 'error' ? 'is-error' : ''}`} role={note?.tone === 'error' ? 'alert' : 'status'}>
        {note && (
          <div className={`toast ${note.leaving ? 'is-leaving' : ''}`} key={note.id}>
            {note.tone && <Icon name={note.tone === 'error' ? 'alert' : 'check'} />}
            <span className="grow">{note.text}</span>
            {note.undo && <button type="button" onClick={() => { note.undo?.(); dismiss() }}>Undo</button>}
            {note.again && <button type="button" onClick={() => { dismiss(); note.again?.() }}>Try again</button>}
            {note.again && <button type="button" className="bare-btn" aria-label="Close" onClick={dismiss}><Icon name="x" size={14} /></button>}
          </div>
        )}
      </div>
    </Ctx.Provider>
  )
}
