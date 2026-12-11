import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { rich } from './rich'
import logo from '../assets/landing/logo-big.svg'

// THE INTRO (homepage, every fresh load, not in-site navigation back to it): the finism wordmark on the brand's near
// black. Then the word fades and its purple dot swells until it covers the whole screen (in the brand gradient
// #3B1F70 -> #6D3FC0 -> #A98DDD), and that purple dissolves into the page. Reduced motion: a plain fade.
// INTRO_DELAY lets the page hold its own entrance until the reveal.
export const introOn = typeof window !== 'undefined' && window.location.pathname === '/'
export const INTRO_DELAY = introOn ? 2.3 : 0
const ease = [0.22, 1, 0.36, 1] as const
const GRAD = 'linear-gradient(113deg, #3b1f70 9%, #6d3fc0 58%, #a98ddd 100%)'

export default function Splash() {
  const [ph, setPh] = useState<'logo' | 'grow' | 'off'>(introOn ? 'logo' : 'off')
  const dot = useRef<HTMLSpanElement>(null)
  const [orb, setOrb] = useState<{ x: number; y: number; d: number; s: number } | null>(null)
  useEffect(() => {
    if (!introOn) return
    const a = window.setTimeout(() => {
      const r = dot.current?.getBoundingClientRect()
      if (r && rich) {
        const x = r.left + r.width / 2, y = r.top + r.height / 2
        // far enough to cover the farthest corner of the screen
        const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
        setOrb({ x, y, d: r.width, s: (2 * far) / r.width + 0.5 })
      }
      setPh('grow')
    }, 1400)
    const b = window.setTimeout(() => setPh('off'), rich ? 2300 : 1700)
    return () => { window.clearTimeout(a); window.clearTimeout(b) }
  }, [])
  return (
    <AnimatePresence>
      {ph !== 'off' && (
        <motion.div key="intro" aria-hidden className="fixed inset-0 z-[200] grid place-items-center overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #06040b 0%, #120b22 38%, #1a1230 70%, #1d1535 100%)' }}
          exit={{ opacity: 0 }} transition={{ duration: 0.7, ease }}>
          <motion.div className="relative" style={{ width: 'clamp(190px, 34vw, 340px)' }}
            initial={rich ? { opacity: 0, y: 14, scale: 0.96 } : { opacity: 0 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, ease }}>
            <motion.img src={logo} alt="" className="block w-full" animate={{ opacity: ph === 'grow' ? 0 : 1 }} transition={{ duration: 0.3 }} />
            {/* the wordmark's dot (the file leaves it out: the footer draws it the same way) */}
            <motion.span ref={dot} className="absolute rounded-full bg-[#3d2a7c]" style={{ left: 0, top: '74%', width: '6.84%', aspectRatio: '1' }}
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.5, delay: 0.55, ease }} />
          </motion.div>
          {/* the dot, swelling over the whole screen */}
          {orb && (
            <motion.span className="fixed rounded-full" style={{ left: orb.x - orb.d / 2, top: orb.y - orb.d / 2, width: orb.d, height: orb.d, background: GRAD }}
              initial={{ scale: 1 }} animate={{ scale: orb.s }} transition={{ duration: 0.9, ease: [0.7, 0, 0.2, 1] }} />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
