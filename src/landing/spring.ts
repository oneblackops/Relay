import { useEffect, useRef, useState, type RefObject } from 'react'

export const calm = matchMedia('(prefers-reduced-motion: reduce)')

/**
 * A number that is pulled towards a target and keeps its speed when the target changes.
 * `response` is roughly the seconds it takes to arrive. A `damping` of 1 never overshoots.
 */
export function spring(paint: (at: number) => void, { response, damping = 1, rest = 0.001 }: { response: number; damping?: number; rest?: number }) {
  let at = 0
  let speed = 0
  let target = 0
  let last = 0
  let frame = 0
  const pull = (2 * Math.PI) / response
  const step = (now: number) => {
    // Small fixed steps give the same motion on 60 and 144 Hz screens, and after a dropped frame.
    let left = Math.min(0.064, last ? (now - last) / 1000 : 1 / 60)
    last = now
    while (left > 0) {
      const dt = Math.min(left, 0.004)
      speed += (pull * pull * (target - at) - 2 * damping * pull * speed) * dt
      at += speed * dt
      left -= dt
    }
    const done = Math.abs(target - at) < rest && Math.abs(speed) < rest * 10
    if (done) { at = target; speed = 0; last = 0 }
    paint(at)
    frame = done ? 0 : requestAnimationFrame(step)
  }
  return {
    to(value: number) { target = value; frame ||= requestAnimationFrame(step) },
    jump(value: number) { cancelAnimationFrame(frame); frame = 0; last = 0; speed = 0; at = target = value; paint(at) },
    stop() { cancelAnimationFrame(frame); frame = 0; last = 0 },
  }
}

/** Counts to a whole number and returns every number on the way. */
export function useCount(target: number) {
  const [shown, setShown] = useState(target)
  const move = useRef<ReturnType<typeof spring>>(null)
  useEffect(() => {
    move.current = spring((n) => setShown(Math.round(n)), { response: 0.9, rest: 0.4 })
    move.current.jump(target)
    return () => move.current?.stop()
    // Only the first value is a jump. Later ones are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => { if (calm.matches) move.current?.jump(target); else move.current?.to(target) }, [target])
  return shown
}

/** Sets data-live while any of the element is on screen, so its loops rest the remainder of the time. */
export function useLive(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => { (e.target as HTMLElement).toggleAttribute('data-live', e.isIntersecting) })
    watch.observe(ref.current!)
    return () => watch.disconnect()
  }, [ref])
}

/** True once the element has come into view. */
export function useSeen(ref: RefObject<Element | null>) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); watch.disconnect() } }, { threshold: 0.45 })
    watch.observe(ref.current!)
    return () => watch.disconnect()
  }, [ref])
  return seen
}

/** Parts marked data-depth lean towards the pointer. A bigger number is closer, so it moves further. */
export function useLean(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current!
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let x = 0
    let y = 0
    let box = el.getBoundingClientRect()
    const paint = () => el.querySelectorAll<HTMLElement>('[data-depth]').forEach((n) => {
      const depth = Number(n.dataset.depth)
      n.style.translate = `${(x * depth).toFixed(2)}px ${(y * depth).toFixed(2)}px`
    })
    const across = spring((n) => { x = n; paint() }, { response: 0.6, damping: 0.75 })
    const down = spring((n) => { y = n; paint() }, { response: 0.6, damping: 0.75 })
    const enter = () => { box = el.getBoundingClientRect() }
    const move = (e: PointerEvent) => {
      if (calm.matches || e.pointerType !== 'mouse') return
      if (e.clientY < box.top || e.clientY > box.bottom) enter() // The page scrolled under the pointer.
      across.to(((e.clientX - box.left) / box.width) * 2 - 1)
      down.to(((e.clientY - box.top) / box.height) * 2 - 1)
    }
    const leave = () => { across.to(0); down.to(0) }
    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      across.stop(); down.stop()
      el.removeEventListener('pointerenter', enter)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [ref])
}
