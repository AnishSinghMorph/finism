import { useEffect } from 'react'
import Lenis, { type VirtualScrollData } from 'lenis'

// the live Lenis instance, so code that has to jump the scroll position (e.g. after a resize) can keep Lenis in step
export const smooth: { lenis: Lenis | null } = { lenis: null }
// a section can take over the wheel while it is on screen (e.g. one model per scroll); returning false swallows the event
export const wheelGate: { fn: ((d: VirtualScrollData) => boolean) | null } = { fn: null }
export function jumpTo(top: number) {
  if (smooth.lenis) smooth.lenis.scrollTo(top, { immediate: true, force: true })
  else window.scrollTo({ top, behavior: 'instant' as ScrollBehavior })
}

// Lenis drives the wheel scroll on its own animation frame (no GSAP needed: nothing on the site uses ScrollTrigger)
export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ autoRaf: true, virtualScroll: (d) => (wheelGate.fn ? wheelGate.fn(d) : true) })
    smooth.lenis = lenis
    return () => {
      lenis.destroy()
      smooth.lenis = null
    }
  }, [])
}
