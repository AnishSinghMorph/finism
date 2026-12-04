import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'motion/react'
import { rich } from '../../components/rich'
import iconPe from '../../assets/landing/scale-pe.webp'
import iconEnt from '../../assets/landing/scale-enterprise.webp'

// ENTERPRISE-GRADE DELIVERY, SIZED TO YOUR SCALE (design: a row of centres, the focused one large with the gold core).
// The row moves on its own: every few seconds every circle steps one place to the left, the next one grows into the
// middle and takes the gold core, and the label underneath changes (Mid and Small -> PE-backed -> Enterprise).
// Sizes are in the design's 1920 frame and scale with the row's width (cqw). Transform and opacity only.
const LABELS = ['Mid and Small Scale', 'PE-backed', 'Enterprise']
const ICONS = [iconEnt, iconPe, iconEnt] // drawn in the gold core (blended into it); Mid and Small shares the buildings icon
// slot 0 is the centre; each slot: distance from the centre, outer diameter, inner diameter (design px of 1920)
const SLOT = [
  { x: 0, d: 253, c: 115 }, { x: 254, d: 163, c: 74 }, { x: 432, d: 99, c: 48 },
  { x: 558, d: 64, c: 29 }, { x: 650, d: 29, c: 14 }, { x: 720, d: 0, c: 0 },
]
const M = 11 // circles in the loop (slots -5..5; the outermost are size 0, where a circle wraps round unseen)
const D = SLOT[0].d
const cq = (n: number, span: number) => `${(n / span) * 100}cqw`

// span: how much of the 1920 frame the row's width shows (phones show the middle of it, larger)
export default function ScaleRow({ span = 1920, every = 1.9 }: { span?: number; every?: number }) {
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box, { margin: '0px 0px -10% 0px' })
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (!rich || !seen) return
    const id = window.setInterval(() => setStep((s) => s + 1), every * 1000)
    return () => clearInterval(id)
  }, [seen, every])

  return (
    <div ref={box} className="relative w-full overflow-hidden [container-type:inline-size]" style={{ height: cq(420, span) }}>
      {Array.from({ length: M }, (_, id) => {
        const k = (((id - step) % M) + M) % M - 5 // this circle's slot, -5..5
        const s = SLOT[Math.abs(k)], centre = k === 0
        const wrap = Math.abs(k) === 5 // at the very edge (size 0): jump across without animating
        return (
          <motion.div key={id} aria-hidden className="absolute left-1/2 top-[38%] rounded-full"
            style={{ width: cq(D, span), height: cq(D, span), marginLeft: cq(-D / 2, span), marginTop: cq(-D / 2, span) }}
            initial={false}
            animate={{ x: `${(Math.sign(k) * s.x / span) * 100}cqw`, scale: s.d / D, backgroundColor: centre ? '#4e3589' : '#3a2768' }}
            transition={wrap ? { duration: 0 } : { duration: 0.65, ease: [0.65, 0, 0.35, 1] }}>
            {/* the inner circle: grey for the others, the gold core for the focused one */}
            <motion.span className="absolute left-1/2 top-1/2 rounded-full" style={{ width: '45.5%', height: '45.5%', x: '-50%', y: '-50%', background: 'rgba(205,184,255,.16)' }} />
            <motion.span className="absolute left-1/2 top-1/2 rounded-full" style={{ width: '45.5%', height: '45.5%', x: '-50%', y: '-50%', background: 'radial-gradient(circle at 38% 34%, #ffe6a6, #f7cf6e 60%, #e9b94e)' }}
              initial={false} animate={{ opacity: centre ? 1 : 0, scale: centre ? 1 : 0.6 }} transition={{ duration: 0.5, delay: centre ? 0.25 : 0, ease: [0.22, 1, 0.36, 1] }}>
              {centre && ICONS[((step % 3) + 3) % 3] && <img src={ICONS[((step % 3) + 3) % 3]!} alt="" className="absolute left-1/2 top-1/2 h-[46%] w-[46%] -translate-x-1/2 -translate-y-1/2 opacity-75 mix-blend-multiply" />}
            </motion.span>
          </motion.div>
        )
      })}
      <div className="absolute inset-x-0 text-center" style={{ top: `calc(38% + ${cq(D / 2 + 56, span)})` }}>
        {LABELS.map((l, i) => (
          <motion.p key={l} className="absolute inset-x-0 font-sans text-white" style={{ fontSize: `max(15px, ${cq(26, span)})` }}
            initial={false} animate={{ opacity: step % 3 === i ? 1 : 0, y: step % 3 === i ? 0 : 8 }} transition={{ duration: 0.4, delay: step % 3 === i ? 0.3 : 0 }}>{l}</motion.p>
        ))}
      </div>
    </div>
  )
}
