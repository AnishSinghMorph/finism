import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { rich } from '../../components/rich'
import { ORDER, Icon } from './ControlScene'

// The Operating Models opening: the heading centred; below it five glass layers stacked in isometric view, one
// per model, from the least control at the bottom to the most at the top, with a Lower -> Highest scale beside them.
// A light climbs the stack layer by layer (control rising), in step with the list of models under the heading, and a
// few points glow on the top layer. SVG only: transforms,
// opacity and stroke colour; no filters.

const ease = [0.22, 1, 0.36, 1] as const
const CX = 250, W = 168, H = 84, BASE = 336, GAP = 54, T = 9 // plate centre x, half-width, half-height, lowest centre y, spacing, thickness
const cy = (i: number) => BASE - i * GAP
const face = (y: number) => `M${CX} ${y - H} L${CX + W} ${y} L${CX} ${y + H} L${CX - W} ${y} Z`
const sideL = (y: number) => `M${CX - W} ${y} L${CX} ${y + H} L${CX} ${y + H + T} L${CX - W} ${y + T} Z`
const sideR = (y: number) => `M${CX} ${y + H} L${CX + W} ${y} L${CX + W} ${y + T} L${CX} ${y + H + T} Z`
// a point on the top plate's face: u along the upper-right edge, v along the upper-left edge (0..1)
const onTop = (u: number, v: number) => { const y = cy(4); return [CX + u * W - v * W, y - H + u * H + v * H] as const }
const DOTS = [...Array(5).keys()].flatMap((i) => [...Array(5).keys()].map((j) => onTop((i + 0.5) / 5, (j + 0.5) / 5)))

function Stack({ a }: { a: number }) {
  const [lit, setLit] = useState([6, 12, 18])
  useEffect(() => { if (!rich) return; const id = setInterval(() => setLit([0, 0, 0].map(() => Math.floor(Math.random() * 25))), 1500); return () => clearInterval(id) }, [])

  return (
    <motion.svg viewBox="-90 0 680 450" className="mx-auto block w-full max-w-[600px] overflow-visible sm:h-full sm:w-auto sm:max-w-full" aria-hidden
      animate={rich ? { y: [0, -6, 0] } : undefined} transition={{ duration: 7, ease: 'easeInOut', repeat: Infinity }}>
      <defs>
        <linearGradient id="st-face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#cdb8ff" stopOpacity=".2" /><stop offset=".55" stopColor="#6d3fc0" stopOpacity=".14" /><stop offset="1" stopColor="#3b1f70" stopOpacity=".1" /></linearGradient>
        <radialGradient id="st-pool" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#8b5cf6" stopOpacity=".32" /><stop offset="1" stopColor="#8b5cf6" stopOpacity="0" /></radialGradient>
        <linearGradient id="st-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8b5cf6" stopOpacity=".45" /><stop offset="1" stopColor="#8b5cf6" stopOpacity=".05" /></linearGradient>
      </defs>

      {/* a soft pool of light under the stack */}
      <ellipse cx={CX} cy={BASE + H + 16} rx={W * 1.2} ry={H * 0.6} fill="url(#st-pool)" />

      {[0, 1, 2, 3, 4].map((i) => {
        const y = cy(i), on = i === a, below = a >= 0 && i < a
        return (
          <motion.g key={i} initial={rich ? { opacity: 0, y: 30 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.35 + i * 0.12, ease }}>
            <path d={sideL(y)} fill="url(#st-side)" />
            <path d={sideR(y)} fill="url(#st-side)" opacity=".7" />
            <path d={face(y)} fill="#140c26" fillOpacity={0.55 + i * 0.07} />
            <path d={face(y)} fill="url(#st-face)" />
            {/* the layer's edge: brightest while the light passes, warm afterwards */}
            <path d={face(y)} fill="none" strokeWidth={on ? 1.6 : 1} style={{ stroke: on ? '#efe8ff' : below ? '#b69af0' : '#8f77c9', strokeOpacity: on ? 1 : below ? 0.6 : 0.35, transition: 'stroke .45s, stroke-opacity .45s' }} />
            <path d={face(y)} fill="none" stroke="#a98ddd" strokeWidth="7" style={{ opacity: on ? 0.28 : 0, transition: 'opacity .45s' }} />
            {/* leader to the scale */}
            <line x1={CX + W + 8} y1={y} x2={500} y2={y} stroke="#cdb8ff" strokeOpacity={on ? 0.7 : 0.18} strokeDasharray="2 4" style={{ transition: 'stroke-opacity .45s' }} />
            <circle cx={506} cy={y} r={on ? 4 : 2.5} fill={on || below ? '#cdb8ff' : '#6f5aa8'} style={{ transition: 'r .45s, fill .45s' }} />
          </motion.g>
        )
      })}

      {/* points on the top layer */}
      {DOTS.map(([x, y], d) => {
        const on = lit.includes(d)
        return <circle key={d} cx={x} cy={y} r={on ? 3 : 1.6} fill={on ? '#efe8ff' : '#cdb8ff'} fillOpacity={on ? 1 : 0.3} style={{ transition: 'r .6s, fill-opacity .6s' }} />
      })}

      {/* the scale */}
      <line x1={506} y1={cy(0)} x2={506} y2={cy(4)} stroke="#cdb8ff" strokeOpacity=".2" />
      <text x={520} y={cy(4) + 4} className="font-body" fontSize="11" letterSpacing="2" fill="#e3d8ff" fillOpacity=".9">HIGHEST</text>
      <text x={520} y={cy(0) + 4} className="font-body" fontSize="11" letterSpacing="2" fill="#cdb8ff" fillOpacity=".65">LOWER</text>
      <text x={520} y={(cy(0) + cy(4)) / 2 + 4} className="font-body" fontSize="11" letterSpacing="2" fill="#cdb8ff" fillOpacity=".45">MODERATE</text>
    </motion.svg>
  )
}

// the models, stepping up one at a time in step with the stack's light: they come in at the bottom, the one in the
// middle is the lit layer's model, and they fade out at the top (after atton.webflow.io's feature list)
const LH = 46
function Steps({ c }: { c: number }) {
  return (
    <div className="relative h-[230px] overflow-hidden [mask-image:linear-gradient(180deg,transparent,#000_30%,#000_70%,transparent)]" aria-hidden>
      <AnimatePresence initial={false}>
        {[-2, -1, 0, 1, 2].map((d) => {
          const n = c + d, m = ORDER[((n % 5) + 5) % 5]
          return (
            <motion.div key={n} className="absolute inset-x-0 flex items-center gap-3 font-body text-[17px]"
              style={{ height: LH, top: 2 * LH }}
              initial={{ y: 3 * LH, opacity: 0 }} animate={{ y: d * LH, opacity: d === 0 ? 1 : Math.abs(d) === 1 ? 0.5 : 0.25 }} exit={{ y: -3 * LH, opacity: 0 }}
              transition={{ duration: 0.8, ease }}>
              <span className={d === 0 ? 'text-[#cdb8ff]' : 'text-white/60'}><Icon i={((n % 5) + 5) % 5} /></span>
              <span className={d === 0 ? 'text-white' : 'text-white/80'}>{m.name}</span>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}

const enter = (d: number) => (rich ? { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease } } : {})

export default function HeroStack() {
  // one step every 1.4s: the lit layer and the list's middle model are both c mod 5 (lowest control first)
  const [c, setC] = useState(0)
  useEffect(() => { if (!rich) return; const id = setInterval(() => setC((x) => x + 1), 1400); return () => clearInterval(id) }, [])
  return (
    // the same height and top spacing as every other banner (HeadHero); the stack sits in the room left under the text
    <section className="relative flex flex-col items-center gap-6 overflow-hidden px-6 pb-8 pt-28 sm:h-[clamp(540px,min(44vw,78svh),960px)] sm:px-8 lg:gap-4 lg:pt-[max(7rem,6.6vw)]">
      {/* a faint dot grid behind */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(205,184,255,.22)_1px,transparent_1.6px)] [background-size:30px_30px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_55%,#000_30%,transparent_80%)]" />
      <div className="relative text-center">
        <motion.p {...enter(0.1)} className="font-body text-[12px] font-semibold uppercase tracking-[.22em] text-[#b69af0]">Solutions / Operating models</motion.p>
        <motion.h1 {...enter(0.2)} className="mt-4 !font-sans font-bold !tracking-normal !text-white" style={{ fontSize: 'clamp(36px, 3.7vw, 64px)', lineHeight: 1.1 }}>
          Choose the model that<br className="hidden sm:block" />{' '}fits your{' '}
          <span className="bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(100deg, #fff 0%, #e3d8ff 22%, #a98ddd 55%, #6d3fc0 100%)' }}>objectives</span>
        </motion.h1>
        <motion.p {...enter(0.35)} className="mx-auto mt-5 max-w-[30em] font-body text-[17px] leading-[1.55] text-white/80 lg:text-[18px]">No model is best for everyone. Compare them on control, speed and investment.</motion.p>
      </div>
      {/* below the text: the stack centred; the models step in the hero's bottom-left corner, in line with the logo */}
      <motion.div {...enter(0.3)} className="relative mx-auto flex w-full max-w-[min(600px,92vw)] justify-center sm:min-h-0 sm:flex-1 lg:mt-2"><Stack a={rich ? c % 5 : 4} /></motion.div>
      <motion.div {...enter(0.5)} className="absolute bottom-10 left-[max(2.5rem,calc(50%-44rem))] hidden w-[17rem] lg:block"><Steps c={c} /></motion.div>
    </section>
  )
}
