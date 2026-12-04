import { useEffect } from 'react'
import Lenis from 'lenis'

// the live Lenis instance, so code that has to jump the scroll position (e.g. after a resize) can keep Lenis in step
export const smooth: { lenis: Lenis | null } = { lenis: null }
export function jumpTo(top: number) {
  if (smooth.lenis) smooth.lenis.scrollTo(top, { immediate: true, force: true })
  else window.scrollTo({ top, behavior: 'instant' as ScrollBehavior })
}

// Lenis drives the wheel scroll on its own animation frame (no GSAP needed: nothing on the site uses ScrollTrigger)
export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ autoRaf: true })
    smooth.lenis = lenis
    return () => {
      lenis.destroy()
      smooth.lenis = null
    }
  }, [])
}
