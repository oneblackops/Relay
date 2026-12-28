import { useCallback, useSyncExternalStore } from 'react'

/** State that outlives its screen, so archiving a mail still holds after you visit another page. */
const values = new Map<string, unknown>()
const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } }

export function keep<T>(key: string, value: T) {
  values.set(key, value)
  listeners.forEach((fn) => fn())
}

export const read = <T,>(key: string, initial: T): T => {
  if (!values.has(key)) values.set(key, initial)
  return values.get(key) as T
}

export function useKept<T>(key: string, initial: T) {
  const value = useSyncExternalStore(subscribe, () => read(key, initial))
  const set = useCallback((next: T) => keep(key, next), [key])
  return [value, set] as const
}
