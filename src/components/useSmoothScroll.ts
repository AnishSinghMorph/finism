import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// the live Lenis instance, so code that has to jump the scroll position (e.g. after a resize) can keep Lenis in step
export const smooth: { lenis: Lenis | null } = { lenis: null }
export function jumpTo(top: number) {
  if (smooth.lenis) smooth.lenis.scrollTo(top, { immediate: true, force: true })
  else window.scrollTo({ top, behavior: 'instant' as ScrollBehavior })
}

// Lenis drives scroll; GSAP's ticker drives Lenis so ScrollTrigger stays in sync.
export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis()
    smooth.lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      smooth.lenis = null
    }
  }, [])
}
