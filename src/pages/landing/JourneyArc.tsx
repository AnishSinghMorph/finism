import { useEffect, useRef } from 'react'
import { animate, motion, useInView, useMotionValue, useTransform, type MotionValue } from 'motion/react'
import { Link } from 'react-router-dom'
import { rich } from '../../components/rich'

// WHERE ARE YOU ON THE JOURNEY (dark band): a thin arc sweeping up to the right, white circles on it (Mid and Small Scale,
// PE-backed, Enterprise, repeating), each trailing a gold glow. Every few seconds the circles glide one place along the arc.
// Geometry is in units of the box's width (w); the circles sit on a ring of radius r round (ox, oy), gap degrees apart.
// Transform and opacity only.
export const WHO = 'Enterprises, mid and small-scale companies and PE-backed portfolios get the same senior attention, and the flexibility to adapt as they grow. Start from your situation, not your label.'
const LABELS = ['Mid and Small Scale', 'PE-backed', 'Enterprise']
type Geo = { w: number; h: number; ox: number; oy: number; r: number; d: number; gap: number; font: number; top: number }
export const ARC_DESKTOP: Geo = { w: 1920, h: 1140, ox: 1798, oy: 1411, r: 1156, d: 232, gap: 36, font: 21, top: 5 }
export const ARC_PHONE: Geo = { w: 400, h: 480, ox: 460, oy: 520, r: 440, d: 118, gap: 36, font: 13, top: -6 }
// the tail: a band as wide as the circle, running on from it up the arc, gold along both edges and fading out
const TAIL = { left: "50%", top: 0, width: "165%", height: "100%", transform: "rotate(5deg)", background: "linear-gradient(90deg, rgba(240,198,112,.95) 0%, rgba(240,198,112,.45) 30%, rgba(240,198,112,0) 80%)", WebkitMaskImage: "linear-gradient(180deg, #000, rgba(0,0,0,.35) 50%, rgba(0,0,0,.8))", maskImage: "linear-gradient(180deg, #000, rgba(0,0,0,.35) 50%, rgba(0,0,0,.8))" } as const
const N = 9 // circles on the ring (a multiple of 3, so the labels keep their order as they wrap round off-screen)

function Ball({ s, k, g }: { s: MotionValue<number>; k: number; g: Geo }) {
  const cq = (n: number) => `${(n / g.w) * 100}cqw`
  const span = N * g.gap, lo = -0.75 * span // the wrap happens below / right of the box, unseen
  const rotate = useTransform(s, (v) => ((((k * g.gap - v - lo) % span) + span) % span) + lo)
  return (
    <motion.div className="absolute h-0 w-0" style={{ left: cq(g.ox), top: cq(g.oy), rotate }}>
      <div className="absolute" style={{ width: cq(g.d), height: cq(g.d), left: cq(-g.d / 2), top: cq(-g.r - g.d / 2) }}>
        {/* the trail, behind it along the arc */}
        <span className="absolute origin-left" style={TAIL} />
        <Link to="/solutions/who-we-help" tabIndex={-1} aria-hidden className="pointer-events-auto absolute inset-0 flex items-center justify-center rounded-full bg-white px-[14%] text-center font-sans font-semibold text-[#6d3fc0] transition-transform duration-300 hover:scale-105" style={{ fontSize: cq(g.font), lineHeight: 1.15 }}>{LABELS[k % 3]}</Link>
      </div>
    </motion.div>
  )
}

export default function JourneyArc({ g, every = 2.4 }: { g: Geo; every?: number }) {
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box, { margin: '0px 0px -10% 0px' })
  const s0 = 2 * g.gap - g.top // at rest: Enterprise at angle top, PE-backed and Mid and Small a gap and two gaps below
  const s = useMotionValue(s0)
  useEffect(() => {
    if (!rich || !seen) return
    const id = window.setInterval(() => animate(s, s0 + (Math.round((s.get() - s0) / g.gap) + 1) * g.gap, { duration: 1.2, ease: [0.65, 0, 0.35, 1] }), every * 1000)
    return () => clearInterval(id)
  }, [seen, every, g.gap, s, s0])
  const cq = (n: number) => `${(n / g.w) * 100}cqw`
  return (
    <div ref={box} aria-hidden className="relative w-full [container-type:inline-size]" style={{ aspectRatio: `${g.w} / ${g.h}` }}>
      <div className="absolute inset-0" style={{ clipPath: "inset(-40cqw 0 0 0)" }}>{/* clipped at the sides and bottom only: the top circle and its tail rise above the box */}
        <span className="absolute rounded-full border border-solid border-white/75" style={{ left: cq(g.ox - g.r), top: cq(g.oy - g.r), width: cq(2 * g.r), height: cq(2 * g.r) }} />
        {Array.from({ length: N }, (_, k) => <Ball key={k} s={s} k={k} g={g} />)}
      </div>
    </div>
  )
}
