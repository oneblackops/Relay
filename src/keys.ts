import { useEffect, useRef } from 'react'

/** Single-key shortcuts. They stay quiet while you type or hold a modifier. */
export function useKeys(keys: Record<string, () => void>) {
  const latest = useRef(keys)
  latest.current = keys
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable]')
      const run = latest.current[e.key.toLowerCase()]
      if (!run || typing || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      e.preventDefault()
      run()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])
}
