import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { rich } from './rich'
import logo from '../assets/landing/logo-big.svg'

// THE INTRO (homepage, every fresh load, not in-site navigation back to it): the whole screen in the brand's deep purple
// with the finism wordmark at its centre; it eases in, holds a moment, then the screen dissolves to reveal the page.
// Reduced motion: the same, as a plain fade. INTRO_DELAY lets the page hold its own entrance until then.
export const introOn = typeof window !== 'undefined' && window.location.pathname === '/'
export const INTRO_DELAY = introOn ? 1.9 : 0
const ease = [0.22, 1, 0.36, 1] as const

export default function Splash() {
  const [on, setOn] = useState(introOn)
  useEffect(() => {
    if (!on) return
    const t = window.setTimeout(() => setOn(false), 1900)
    return () => window.clearTimeout(t)
  }, [on])
  return (
    <AnimatePresence>
      {on && (
        <motion.div key="intro" aria-hidden className="fixed inset-0 z-[200] grid place-items-center"
          style={{ background: 'linear-gradient(135deg, #06040b 0%, #120b22 38%, #1a1230 70%, #1d1535 100%)' }}
          exit={{ opacity: 0 }} transition={{ duration: 0.8, ease }}>
          <motion.div className="relative" style={{ width: 'clamp(190px, 34vw, 340px)' }}
            initial={rich ? { opacity: 0, y: 14, scale: 0.96 } : { opacity: 0 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.9, ease }}>
            <img src={logo} alt="" className="block w-full" />
            {/* the wordmark's dot (the file leaves it out: the footer draws it the same way) */}
            <motion.span className="absolute rounded-full bg-[#3d2a7c]" style={{ left: 0, top: '74%', width: '6.84%', aspectRatio: '1' }}
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.5, delay: 0.55, ease }} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
