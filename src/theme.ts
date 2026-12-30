import { useCallback, useLayoutEffect, useState, useSyncExternalStore } from 'react'
import { fadeTheme } from './motion'

/** Everyone starts on Light. Auto follows the device, for people who pick it in Settings. */
export type Theme = 'Light' | 'Dark' | 'Auto'

const KEY = 'relay-mode'
const device = matchMedia('(prefers-color-scheme: dark)')
const watch = (fn: () => void) => { device.addEventListener('change', fn); return () => device.removeEventListener('change', fn) }

/** relay-theme is the key older versions used. */
const load = (): Theme => {
  try { return ((localStorage.getItem(KEY) ?? localStorage.getItem('relay-theme')) as Theme | null) ?? 'Light' } catch { return 'Light' }
}

export function useTheme() {
  const [theme, set] = useState(load)
  const deviceDark = useSyncExternalStore(watch, () => device.matches)
  const dark = theme === 'Dark' || (theme === 'Auto' && deviceDark)
  useLayoutEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])
  const setTheme = useCallback((t: Theme) => {
    try { localStorage.setItem(KEY, t) } catch { /* It still holds until the page closes. */ }
    fadeTheme(() => set(t))
  }, [])
  return { theme, dark, setTheme }
}
