import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { rich } from '../../components/rich'
import film from '../../assets/why/brain-neurons.mp4'
import poster from '../../assets/why/brain-neurons-poster.webp'

// The GCC Brain: a looping film of the glass brain with green neurons firing (white background, so it sits straight
// on the white panel; multiply keeps any off-white from showing). It plays only while the section is in view, and is
// only downloaded once it gets there (the poster shows until then).
// When a card's signal lands (`fire` changes), a teal flash blooms at that point (`at`, 0..1 across the frame).
export default function BrainVideo({ fire, at, active }: { fire: number; at: [number, number] | null; active: boolean }) {
  const v = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const el = v.current
    if (!el || !rich) return
    if (active) el.play().catch(() => {})
    else el.pause()
  }, [active])

  return (
    <div className="relative h-full w-full">
      <video ref={v} src={film} poster={poster} muted loop playsInline preload="none" aria-label="The GCC Brain, neurons firing"
        className="h-full w-full object-contain mix-blend-multiply" />
      {rich && at && fire >= 0 && (
        <motion.span key={fire} aria-hidden className="pointer-events-none absolute aspect-square w-[22%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(224,251,250,.95)_0%,rgba(44,199,194,.55)_30%,rgba(44,199,194,0)_68%)]"
          style={{ left: `${at[0] * 100}%`, top: `${at[1] * 100}%` }}
          initial={{ scale: 0.2, opacity: 0 }} animate={{ scale: [0.2, 1.3], opacity: [0, 1, 0] }} transition={{ duration: 1.3, delay: 0.72, ease: 'easeOut' }} />
      )}
    </div>
  )
}
