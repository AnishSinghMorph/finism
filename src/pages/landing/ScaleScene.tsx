// ENTERPRISE-GRADE DELIVERY, SIZED TO YOUR SCALE (dark band after Why India): the heading, the line and its button on the left, and the
// three groups as a rising staircase of glass cards (Mid & Small Scale, PE-backed, Enterprise), each with its pattern
// in the top corner. The cards rise in one after another; each lifts and its pattern brightens on hover.
import type { MotionValue } from 'motion/react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { A, fs, u } from './u'
import { HOLDS, holdStart, win } from './journey'
import { useJ } from './Live'
import { WHO } from './JourneyArc'
import mid from '../../assets/landing/scale-mid.webp'
import pe from '../../assets/landing/scale-pe.webp'
import ent from '../../assets/landing/scale-enterprise.webp'

const K = 4 // index of this scene's hold in HOLDS
const Y0 = 5000 // the band's top (design units)
// the staircase: left, top, label, pattern (cropped to its shape, so it sits flush in the top-right corner), its width (share of the card)
const STEPS = [
  { x: 193, y: 571, label: <>Mid &amp;<br />Small Scale</>, img: mid, w: 0.6 },
  { x: 721, y: 433, label: <>PE-backed</>, img: pe, w: 0.64 },
  { x: 1247, y: 260, label: <>Enterprise</>, img: ent, w: 0.79 },
] as const
const W = 528, BOTTOM = 900, LABEL_Y = 690 // the labels share one line across the staircase

export default function ScaleScene({ P }: { P: MotionValue<number> }) {
  // stays hidden while Why India is held on screen (it would peek in below it), then fades up as it scrolls in
  const indiaEnd = holdStart(K - 1) + HOLDS[K - 1].len
  const show = useJ(P, (p) => win(p, indiaEnd - 40, indiaEnd + 220), 1)
  return (
    <motion.div className="pointer-events-none absolute inset-0 z-[45]" style={{ opacity: show }}>
      <A x={193} y={Y0 + 70} w={900} reveal>
        <h2 className="!font-sans font-medium !tracking-normal" style={{ fontSize: fs(50, 32), lineHeight: 1.2 }}>
          <span className="!text-white">Enterprise-grade delivery,</span><br /><span className="!text-[#b9a2ec]">sized to your scale.</span>
        </h2>
      </A>
      <A x={193} y={Y0 + 225} w={740} reveal delay={0.12} className="font-body text-white/90" style={{ fontSize: fs(20, 14), lineHeight: 1.35 }}>
        {WHO}
      </A>
      <A x={193} y={Y0 + 332} reveal delay={0.2} className="pointer-events-auto">
        <Link to="/solutions/who-we-help" className="group inline-flex items-center rounded-full bg-[#ffd166] font-sans font-bold text-deep transition-transform duration-300 hover:-translate-y-0.5" style={{ height: u(57), paddingLeft: u(29), paddingRight: u(29), gap: u(12), fontSize: fs(19, 13) }}>
          See who we help <span aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
        </Link>
      </A>
      {STEPS.map((s, i) => (
        <A key={i} x={s.x} y={Y0 + s.y} w={W} h={BOTTOM - s.y} reveal delay={0.15 + i * 0.12} className="pointer-events-auto">
          <Link to="/solutions/who-we-help" className="group relative block h-full overflow-hidden border-l border-solid border-white/25 transition-transform duration-500 hover:-translate-y-1"
            style={{ borderTopLeftRadius: u(18), borderTopRightRadius: i === STEPS.length - 1 ? u(18) : 0, background: 'linear-gradient(180deg, rgba(255,255,255,.14) 0%, rgba(255,255,255,.05) 35%, rgba(255,255,255,0) 80%)' }}>
            <img alt="" src={s.img} className="absolute top-0 max-w-none opacity-100 transition-[filter] duration-500 group-hover:brightness-125" style={{ right: 0, width: `${s.w * 100}%` }} />
            <span className="absolute font-sans font-medium text-white" style={{ left: u(42), top: u(LABEL_Y - s.y), fontSize: fs(50, 22), lineHeight: 1.25 }}>{s.label}</span>
          </Link>
        </A>
      ))}
    </motion.div>
  )
}
