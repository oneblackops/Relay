import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { flushSync } from 'react-dom'

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)' // --ease-out
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

/** Keyboard actions are instant. CSS reads this as :root[data-input]. */
const byPointer = () => document.documentElement.dataset.input !== 'keyboard'
addEventListener('pointerdown', () => { document.documentElement.dataset.input = 'pointer' }, true)
addEventListener('keydown', () => { document.documentElement.dataset.input = 'keyboard' }, true)

const ROWS = ['.panel ul:not(.legend) > li', '.subs li', '.inbox-list li', '.inbox-list h2', '.timeline .tl-row', '.drafts > *', '.board .card'].join(',')
/** Filters and searches swap the whole list, so they should not look like mail being moved. */
const FILTERS = '.segments, .pick, .search, .archive-search, .pager'
/** More than this is a different list, not a change to this one. */
const FEW = 6

/**
 * When a click takes a few rows out of a list, or puts some back, show it: the row slides away,
 * the others close the gap, and undo runs the same path in reverse.
 */
export function useListMotion(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    let before: { page: Element | null; rows: Map<Element, { box: DOMRect; parent: Element }>; dragged: boolean } | null = null
    let timer = 0
    const running = new WeakMap<Element, Animation>()
    const rows = () => [...el.querySelectorAll(ROWS)].filter((r) => !r.hasAttribute('data-ghost'))

    // Runs before React handles the click, while everything is still where the person sees it.
    const remember = (e: Event) => {
      if (e.type === 'click' && !byPointer()) return
      if ((e.target as Element).closest?.(FILTERS)) return
      before = { page: el.querySelector('.content'), rows: new Map(rows().map((r) => [r, { box: r.getBoundingClientRect(), parent: r.parentElement! }])), dragged: e.type === 'drop' }
      clearTimeout(timer)
      timer = window.setTimeout(() => { before = null }, 100)
    }

    // Runs after React changes the page and before the browser paints it.
    const observer = new MutationObserver(() => {
      const was = before
      if (!was || was.page !== el.querySelector('.content')) return
      const now = rows()
      const added = now.filter((r) => !was.rows.has(r))
      const gone = [...was.rows].filter(([r]) => !r.isConnected)
      const sorted = now.some((r) => { const old = was.rows.get(r)?.box; const box = r.getBoundingClientRect(); return old && (old.top !== box.top || old.left !== box.left) })
      if (!added.length && !gone.length && !sorted) return
      before = null
      if (added.length > FEW || gone.length > FEW) return

      const seen = (b: DOMRect) => b.bottom > 0 && b.top < innerHeight
      const still = reduced.matches

      if (!was.dragged) {
        for (const [row, { box, parent }] of gone) {
          if (!parent.isConnected || !seen(box)) continue
          const ghost = row.cloneNode(true) as HTMLElement
          ghost.dataset.ghost = ''
          ghost.inert = true
          ghost.setAttribute('aria-hidden', 'true')
          Object.assign(ghost.style, { position: 'fixed', left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`, margin: '0', zIndex: '3' })
          parent.append(ghost)
          ghost.animate({ opacity: [1, 0], ...(!still && { transform: ['none', 'translateX(24px)'] }) }, { duration: 200, easing: 'ease', fill: 'forwards' }).finished.finally(() => ghost.remove())
        }
      }

      for (const row of now) {
        const old = was.rows.get(row)?.box
        running.get(row)?.cancel()
        if (!old) {
          row.animate({ opacity: [0, 1], ...(!still && { transform: ['translateX(24px)', 'none'] }) }, { duration: 220, easing: EASE })
          continue
        }
        const box = row.getBoundingClientRect()
        const dx = old.left - box.left
        const dy = old.top - box.top
        if (still || (!dx && !dy) || (!seen(old) && !seen(box))) continue
        running.set(row, row.animate({ transform: [`translate(${dx}px, ${dy}px)`, 'none'] }, { duration: 280, easing: EASE }))
      }
    })

    observer.observe(el, { childList: true, subtree: true })
    addEventListener('click', remember, true)
    addEventListener('drop', remember, true)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      removeEventListener('click', remember, true)
      removeEventListener('drop', remember, true)
    }
  }, [root])
}

/** Layout boxes whose children arrive one by one. Anything else on a page arrives whole. */
const GROUPS = '.columns, .ov-grid, .in-top, .in-low, .drafts, .board, .content.flush > *'
const INTRO = { length: 620, step: 45, last: 270, rise: 16 }
const EASE_PAGE = 'cubic-bezier(0.32, 0.72, 0, 1)'

/**
 * Opening a screen: its title and blocks rise into place from top to bottom, all within 0.9s.
 * The page can be used the whole time. With reduced motion only the fade in motion.css runs.
 */
export function usePageIntro(root: RefObject<HTMLElement | null>, page: string) {
  useLayoutEffect(() => {
    const content = root.current?.querySelector('.content')
    if (!content || reduced.matches || !byPointer()) return
    const running: Animation[] = []
    const enter = (el: Element, order: number, rise = INTRO.rise) => {
      const delay = Math.min(order * INTRO.step, INTRO.last)
      running.push(
        el.animate({ transform: [`translateY(${rise}px)`, 'none'] }, { duration: INTRO.length, delay, easing: EASE_PAGE, fill: 'backwards' }),
        el.animate({ opacity: [0, 1] }, { duration: INTRO.length * 0.7, delay, easing: 'ease-out', fill: 'backwards' }),
      )
    }

    const title = root.current!.querySelector('.topbar h1')
    if (title) enter(title, 0, 8)
    ;[...content.children].forEach((block, i) => {
      if (block.matches('.all-done')) return // It has its own entrance.
      if (block.matches(GROUPS)) [...block.children].forEach((part, j) => enter(part, i + j, block.matches('nav') ? 0 : INTRO.rise)) // A menu strip scrolls sideways, so it only fades.
      else enter(block, i)
    })
    return () => running.forEach((a) => a.cancel())
  }, [root, page])
}

/** A short fade when a panel changes what it is about. The panel stays mounted, so focus is kept. */
export function useSwapFade(ref: RefObject<HTMLElement | null>, key: string | undefined) {
  const last = useRef(key)
  useLayoutEffect(() => {
    if (last.current === key) return
    last.current = key
    if (byPointer()) ref.current?.animate({ opacity: [0.3, 1] }, { duration: 200, easing: EASE })
  }, [key, ref])
}

/** Fades the page between themes where the browser can, and switches at once elsewhere. */
export function fadeTheme(change: () => void) {
  if (!document.startViewTransition || !byPointer()) return change()
  document.startViewTransition(() => flushSync(change))
}
