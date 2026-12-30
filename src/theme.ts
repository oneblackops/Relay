import { useCallback, useLayoutEffect, useState, useSyncExternalStore } from 'react'
import { fadeTheme } from './motion'

/** Auto follows the device, and is what everyone gets until they pick something in Settings. */
export type Theme = 'Light' | 'Dark' | 'Auto'

const KEY = 'relay-mode'
const device = matchMedia('(prefers-color-scheme: dark)')
const watch = (fn: () => void) => { device.addEventListener('change', fn); return () => device.removeEventListener('change', fn) }

/** The old key held "Light" for every visitor, chosen or not, so only "Dark" there says anything. */
const load = (): Theme => {
  try { return (localStorage.getItem(KEY) as Theme | null) ?? (localStorage.getItem('relay-theme') === 'Dark' ? 'Dark' : 'Auto') } catch { return 'Auto' }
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
