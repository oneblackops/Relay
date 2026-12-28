import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { threads as seedThreads, type Thread } from './data/threads'
import { waiting } from './data/waiting'
import type { PersonId } from './data/people'
import { drafts as seedDrafts, resume, type Draft } from './data/drafts'
import { useKept } from './kept'
import { fadeTheme } from './motion'

export const routes = [
  'overview', 'smart-inbox', 'important', 'needs-reply', 'follow-ups', 'newsletter', 'all-emails', 'sent', 'drafts',
  'snoozed', 'archive', 'spam', 'trash', 'insights', 'help', 'settings', 'new-email',
] as const
export type Route = (typeof routes)[number]
export type Theme = 'Light' | 'Dark' | 'Auto'
export type RowHeight = 'Compact' | 'Comfortable'
export type Compose = { to: PersonId[]; subject: string; body: string; draftId?: string; assistant?: boolean }

type Toast = { id: number; text: string; undo?: () => void; leaving?: boolean }

type Store = {
  route: Route
  go: (r: Route) => void
  theme: Theme
  setTheme: (t: Theme) => void
  rowHeight: RowHeight
  setRowHeight: (r: RowHeight) => void
  toast: (text: string, undo?: () => void) => void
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

const readRoute = (): Route => {
  const r = location.hash.slice(2) as Route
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

  useEffect(() => {
    const sync = () => setRoute(readRoute())
    addEventListener('hashchange', sync)
    return () => removeEventListener('hashchange', sync)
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

  const toast = useCallback((text: string, undo?: () => void) => {
    clearTimeout(timer.current)
    setNote({ id: Date.now(), text, undo })
    timer.current = window.setTimeout(dismiss, 6000)
  }, [dismiss])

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
    route, go, theme, setTheme, rowHeight, setRowHeight, toast, threads, setThreads, threadId, setThreadId, addThreads, openMail,
    queue, setQueue, dueFollowUps, setDueFollowUps, drafts, setDrafts, compose, composeStart,
  }), [route, go, theme, setTheme, rowHeight, setRowHeight, toast, threads, threadId, addThreads, openMail, queue, dueFollowUps, drafts, setDrafts, compose, composeStart])

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="toasts" role="status">
        {note && (
          <div className={`toast ${note.leaving ? 'is-leaving' : ''}`} key={note.id}>
            {note.text}
            {note.undo && <button type="button" onClick={() => { note.undo?.(); dismiss() }}>Undo</button>}
          </div>
        )}
      </div>
    </Ctx.Provider>
  )
}
