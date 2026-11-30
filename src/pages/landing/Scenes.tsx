// Two scroll-choreographed scenes with their own animation language (no orb):
//   JourneyScene: SPATIAL WAYFINDER. Exploring -> Setting Up -> Already running, one continuous route
//   IndiaScene:   THE EVIDENCE CASCADE. Discover -> activate -> connect -> settle -> read
// Both run inside a scroll hold (see HOLDS in journey.ts), so every beat plays with the section fully on screen.
// Everything is a pure function of P (scroll position, design units); under reduced motion each value is its final state.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react'
import { A as IMG } from './assets'
import { A, R, u, fs } from './u'
import { journeyCopy, india } from './copy'
import { HOLDS, holdStart, view, win } from './journey'
import { useJ } from './Live'
import { rich } from '../../components/rich'

const cl = (v: number) => Math.min(1, Math.max(0, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const U = (n: number) => `${n * view.u}px` // design units -> px, for values computed per frame
const PURPLE = '#6D3FC0'

// =====================================================================================================================
// WHERE ARE YOU ON THE JOURNEY? (spatial wayfinder)
// =====================================================================================================================
// three chapters, one viewer: the big panel is a window that moves through the journey. Each chapter has its own scene;
// the next one rises in behind a gold curtain edge while the camera keeps drifting. The left stages light up as the
// panel reaches them (a purple bar fills down their edge); the others step back.
const CH_IMG = [
  'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1800&q=70', // exploring: an open, empty floor
  'https://images.unsplash.com/photo-1568992687947-868a62a9f521?auto=format&fit=crop&w=1800&q=70', // setting up: a team forming
]

function Chapter({ src, reveal, out, drift, z }: { src: string; reveal: MotionValue<number> | null; out: MotionValue<number> | null; drift: MotionValue<number>; z: number }) {
  const clip = useTransform(reveal ?? drift, (a) => (reveal ? `inset(${(1 - a) * 100}% 0 0 0 round ${20 * view.u}px)` : 'none'))
  const scale = useTransform([reveal ?? drift, out ?? drift, drift] as MotionValue<number>[], ([a, o]: number[]) => (reveal ? 1.18 - 0.1 * a : 1.12) - (out ? 0.03 * o : 0))
  const y = useTransform(drift, (q) => U(lerp(16, -16, q)))
  const bright = useTransform(out ?? drift, (o) => (out ? `brightness(${1 - 0.45 * o})` : 'none'))
  return <motion.img alt="" src={src} loading="lazy" className="absolute inset-0 h-full w-full max-w-none object-cover" style={{ zIndex: z, clipPath: clip, scale, y, filter: bright }} />
}
function Curtain({ a }: { a: MotionValue<number> }) {
  const top = useTransform(a, (t) => `${(1 - t) * 100}%`)
  const op = useTransform(a, (t) => (t > 0.01 && t < 0.99 ? 1 : 0))
  return <motion.div aria-hidden className="absolute inset-x-0 z-[6]" style={{ top, height: u(2), opacity: op, background: 'linear-gradient(90deg, transparent, #ffd166 20%, #fff1cf 50%, #ffd166 80%, transparent)', boxShadow: '0 0 18px rgba(255,209,102,.7)' }} />
}
function StageBar({ e, children, style, className, href, label }: { e: MotionValue<number>; children: ReactNode; style: CSSProperties; className: string; href: string; label: string }) {
  const opacity = useTransform(e, (v) => 0.45 + 0.55 * v)
  const filter = useTransform(e, (v) => `saturate(${0.5 + 0.5 * v})`)
  const boxShadow = useTransform(e, (v) => `0 ${18 * v}px ${44 * v}px rgba(59,31,112,${0.18 * v})`)
  const bar = useTransform(e, (v) => `${v * 100}%`)
  return (
    <A x={200} y={href.includes('readiness') ? 3471 : 3800} w={491} h={309} className={`group overflow-hidden ${className}`} style={{ ...style, opacity, filter, boxShadow } as never}>
      <motion.div aria-hidden className="absolute left-0 top-0 z-[2]" style={{ width: u(5), height: bar, background: PURPLE, borderTopLeftRadius: u(21), borderBottomLeftRadius: u(21) }} />
      <Link to={href} className="absolute inset-0 z-[3]" aria-label={label} />
      {children}
    </A>
  )
}

export function JourneyScene({ P }: { P: MotionValue<number> }) {
  const J0 = holdStart(2), JL = HOLDS[2].len
  const T = (p: number) => (p - J0) / JL
  const a2 = useJ(P, (p) => win(T(p), 0.24, 0.42), 1) // chapter 1 -> 2
  const a3 = useJ(P, (p) => win(T(p), 0.58, 0.76), 1) // chapter 2 -> 3
  const cta = useJ(P, (p) => win(T(p), 0.8, 0.94), 1)
  const drift = useJ(P, (p) => cl((T(p) + 0.6) / 2.2), 0.5)
  const e1 = useTransform(a2, (v) => 1 - v)
  const e2 = useTransform([a2, a3], ([b, c]: number[]) => b * (1 - c))
  const e3 = a3
  const ctaY = useTransform(cta, (t) => U((1 - t) * 18))
  const ctaBlur = useTransform(cta, (t) => `blur(${(1 - t) * 6}px)`)
  const panelShadow = useTransform(a3, (c) => `0 ${30 * c}px ${70 * c}px rgba(36,22,64,${0.25 * c})`)

  const prog = useTransform([a2, a3], ([b, c]: number[]) => `${(1 + b + c) / 3 * 100}%`)
  const on = [e1, e2, e3]
  const steps = ['Exploring', 'Setting up', 'Already running']

  return (
    <>
      <A x={1180} y={3402} w={540} h={40}>
        <div className="flex justify-between">
          {steps.map((s, i) => (
            <motion.span key={s} className="whitespace-nowrap font-body font-medium text-deep" style={{ fontSize: fs(14, 10), opacity: useTransform(on[i], (v) => 0.35 + 0.65 * v) }}>
              <span className="tabular-nums">0{i + 1}</span> <span className="opacity-60">—</span> {s}
            </motion.span>
          ))}
        </div>
        <div className="absolute left-0 right-0 bg-[rgba(109,63,192,.16)]" style={{ top: u(30), height: u(2) }} />
        <motion.div className="absolute left-0" style={{ top: u(30), height: u(2), width: prog, background: PURPLE }} />
      </A>

      <StageBar e={e1} href="/plan-your-gcc/readiness-check" label={journeyCopy[0].link} className="" style={{ borderRadius: u(21), background: 'rgba(109,63,192,.2)' }}>
        <R x={46} y={50} className="font-sans font-medium text-black" style={{ fontSize: fs(36, 26) }}>{journeyCopy[0].t}</R>
        <R x={46} y={109} w={304} className="font-sans font-medium text-black" style={{ fontSize: fs(20) }}>{journeyCopy[0].d}</R>
        <R x={46} y={242} className="flex items-center whitespace-nowrap font-sans font-medium text-muted" style={{ fontSize: fs(20), gap: u(15) }}>{journeyCopy[0].link}<img alt="" src={IMG.arrowRightMuted} style={{ width: u(24), height: u(24) }} className="transition-transform duration-300 group-hover:translate-x-1.5" /></R>
        <R x={350} y={117} w={304} h={304}><img alt="" src={IMG.globeGroup} className="h-full w-full max-w-none" /></R>
        <R x={430} y={92.7} w={60.7} h={38.1} style={{ transform: 'rotate(-13.1deg)' }}><img alt="" src={IMG.globeVector} className="h-full w-full max-w-none" /></R>
      </StageBar>

      <StageBar e={e2} href="/plan-your-gcc/business-case" label={journeyCopy[1].link} className="" style={{ borderRadius: u(21), background: 'rgba(255,209,102,.2)' }}>
        <R x={46} y={50} className="font-sans font-medium text-deep" style={{ fontSize: fs(36, 26) }}>{journeyCopy[1].t}</R>
        <R x={46} y={109} w={240} className="font-sans font-medium text-deep" style={{ fontSize: fs(20) }}>{journeyCopy[1].d}</R>
        <R x={46} y={242} className="flex items-center whitespace-nowrap font-sans font-medium text-muted" style={{ fontSize: fs(20), gap: u(18) }}>{journeyCopy[1].link}<img alt="" src={IMG.arrowRightMuted} style={{ width: u(24), height: u(24) }} className="transition-transform duration-300 group-hover:translate-x-1.5" /></R>
        <R x={351} y={75} w={203.7} h={232.2} className="flex items-center justify-center"><div className="border border-solid border-[#b2c6ca] bg-[#ede1c6]" style={{ width: u(153.2), height: u(196.1), borderRadius: u(9), transform: 'rotate(-16.95deg)' }} /></R>
        <R x={386.6} y={119.1} w={148.4} h={206.5} className="flex items-center justify-center"><div className="border border-solid border-[#b2c6ca] bg-[#fff1cf]" style={{ width: u(132.6), height: u(196.1), borderRadius: u(9), transform: 'rotate(4.77deg)' }} /></R>
        <R x={417} y={174.3} w={87.1} h={80.2} style={{ transform: 'rotate(4.77deg)' }}><img alt="" src={IMG.docOutline} className="h-full w-full max-w-none" /></R>
        <R x={414.5} y={257} w={98.4} h={21.2} style={{ transform: 'rotate(4.77deg)' }}><img alt="" src={IMG.docLines} className="h-full w-full max-w-none" /></R>
        <R x={414.5} y={275} w={98.4} h={21.2} style={{ transform: 'rotate(4.77deg)' }}><img alt="" src={IMG.docLines} className="h-full w-full max-w-none" /></R>
      </StageBar>

      {/* the viewer */}
      <A x={711} y={3471} w={1009} h={636} className="group overflow-hidden border border-solid border-[#ffd166] bg-[#241640]" style={{ borderRadius: u(20), boxShadow: panelShadow }}>
        <Link to="/plan-your-gcc/strategy-session" className="absolute inset-0 z-10" aria-label={journeyCopy[2].link} />
        <Chapter src={CH_IMG[0]} reveal={null} out={a2} drift={drift} z={1} />
        <Chapter src={CH_IMG[1]} reveal={a2} out={a3} drift={drift} z={2} />
        <Chapter src={IMG.journeyPhoto} reveal={a3} out={null} drift={drift} z={3} />
        <Curtain a={a2} />
        <Curtain a={a3} />
        <motion.div className="absolute left-0 z-[4]" style={{ bottom: u(-25), width: u(1009), height: u(746), opacity: cta, backgroundImage: 'linear-gradient(17.74deg, rgb(0,0,0) 8.5625%, rgba(0,0,0,0) 48.217%)' }} />
        <motion.div className="absolute inset-0 z-[5]" style={{ opacity: cta, y: ctaY, filter: ctaBlur }}>
          <R x={46} y={396} w={452} className="font-sans font-medium text-white" style={{ fontSize: fs(40, 28) }}>{journeyCopy[2].t}</R>
          <R x={46} y={464} w={488} className="font-sans font-medium text-white" style={{ fontSize: fs(24) }}>{journeyCopy[2].d}</R>
          <R x={46} y={562} className="flex items-center whitespace-nowrap font-sans font-medium text-[#ffd166]" style={{ fontSize: fs(20), gap: u(17) }}>{journeyCopy[2].link}<img alt="" src={IMG.arrowRightWhite} style={{ width: u(24), height: u(24) }} className="transition-transform duration-300 group-hover:translate-x-1.5" /></R>
        </motion.div>
      </A>
    </>
  )
}

// =====================================================================================================================
// WHY INDIA? (the evidence cascade)
// Nothing is ever shown empty. The moment the section enters the viewport, the evidence assembles on its own clock: the
// heading rises letter by letter, the photo pulls focus, and the cards open upward one after another (clip-path reveal,
// 120 ms stagger) with their content following. Then, while the section holds, scroll moves a spotlight through the
// evidence (Talent -> Ecosystem -> Policies), one thin contour connects the three, and the closing line arrives.
// =====================================================================================================================
const CONTOUR = 'M 789 4547.5 L 1257 4545.5 C 1236 4600 1236 4752 1257 4806.5'
const EASE = [0.22, 1, 0.36, 1] as const
const VIEW = { once: true, margin: '0px 0px -12% 0px' } as const

function Letters({ text }: { text: string }) {
  return (
    <>
      {text.split('').map((ch, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom" style={{ paddingBottom: '0.08em' }}>
          <motion.span className="inline-block" initial={rich ? { y: '105%' } : false} whileInView={{ y: '0%' }} viewport={VIEW} transition={{ duration: 0.7, delay: i * 0.035, ease: EASE }}>{ch === ' ' ? '\u00a0' : ch}</motion.span>
        </span>
      ))}
    </>
  )
}
// a card that opens upward from its bottom edge; children follow a beat later
function Open({ x, y, w, h, i, className = '', style, children }: { x: number; y: number; w: number; h: number; i: number; className?: string; style?: Record<string, unknown>; children: ReactNode }) {
  return (
    <A x={x} y={y} w={w} h={h} style={style as never}>
      <motion.div className={`absolute inset-0 ${className}`} style={{ borderRadius: u(21) }}
        initial={rich ? { clipPath: `inset(100% 0% 0% 0% round ${21 * view.u}px)`, y: 40 } : false}
        whileInView={{ clipPath: `inset(0% 0% 0% 0% round ${21 * view.u}px)`, y: 0 }} viewport={VIEW}
        transition={{ duration: 1, delay: 0.15 + i * 0.12, ease: EASE }}>
        {children}
      </motion.div>
    </A>
  )
}
function Follow({ i, d = 0, children }: { i: number; d?: number; children: ReactNode }) {
  return (
    <motion.div className="absolute inset-0" initial={rich ? { opacity: 0, y: 18, filter: 'blur(6px)' } : false} whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }} viewport={VIEW}
      transition={{ duration: 0.8, delay: 0.55 + i * 0.12 + d, ease: EASE }}>{children}</motion.div>
  )
}
// the scroll spotlight: a soft ring + lift on the card being "read"; the others stay fully visible
function useSpot(P: MotionValue<number>, T: (p: number) => number, a: number, b: number) {
  const v = useJ(P, (p) => win(T(p), a, a + 0.08) * (1 - win(T(p), b - 0.08, b)), 0)
  return {
    v,
    ring: useTransform(v, (t) => `0 0 0 ${2 * t}px rgba(169,141,221,${0.85 * t}), 0 ${24 * t}px ${60 * t}px rgba(109,63,192,${0.35 * t})`),
    y: useTransform(v, (t) => U(-8 * t)),
  }
}

export function IndiaScene({ P }: { P: MotionValue<number> }) {
  const I0 = holdStart(3), IL = HOLDS[3].len
  const T = (p: number) => (p - I0) / IL
  const s0 = useSpot(P, T, 0.05, 0.32), s1 = useSpot(P, T, 0.3, 0.57), s2 = useSpot(P, T, 0.55, 0.8)
  const line = useJ(P, (p) => win(T(p), 0.78, 0.9), 0)
  const lineOp = useJ(P, (p) => (T(p) < 0.78 ? 0 : 1 - win(T(p), 0.93, 1)), 0)
  const drift = useJ(P, (p) => cl((T(p) + 0.5) / 2), 0.5)
  const phY = useTransform(drift, (d) => U(lerp(10, -10, d)))

  return (
    <>
      <A x={200} y={4368}>
        <h2 className="relative whitespace-nowrap !font-sans font-medium !tracking-normal !text-white" style={{ fontSize: fs(50, 32), lineHeight: 'normal' }}>
          <Letters text="Why India" />
          <motion.span aria-hidden className="pointer-events-none absolute inset-x-0" style={{ bottom: '0.12em', height: u(2), backgroundImage: 'linear-gradient(90deg, transparent, rgba(255,255,255,.85), transparent)', backgroundSize: '35% 100%', backgroundRepeat: 'no-repeat' }}
            initial={rich ? { backgroundPosition: '-40% 0', opacity: 0 } : false} whileInView={{ backgroundPosition: ['-40% 0', '140% 0'], opacity: [0, 0.9, 0] }} viewport={VIEW} transition={{ duration: 1.4, delay: 0.35, ease: 'easeInOut' }} />
        </h2>
      </A>

      {/* photo: opens, then the camera pulls focus onto the hands */}
      <Open x={200} y={4495} w={495} h={502} i={0} className="overflow-hidden bg-[#d9d9d9]">
        <motion.img alt="A person typing on a laptop" src={IMG.indiaPhoto} loading="lazy" className="absolute max-w-none object-cover"
          style={{ left: u(-225), top: 0, width: u(756), height: u(503), y: phY, transformOrigin: '52% 74%' }}
          initial={rich ? { scale: 1.22, filter: 'blur(8px)', x: 24 } : false} whileInView={{ scale: 1.04, filter: 'blur(0px)', x: 0 }} viewport={VIEW} transition={{ duration: 1.8, delay: 0.3, ease: EASE }} />
      </Open>

      {/* Talent availability: gradient opens, a light passes, the words follow */}
      <motion.div className="contents"><Open x={714} y={4495} w={495} h={502} i={1} style={{ y: s0.y }} className="overflow-hidden">
        <motion.div className="absolute inset-0" style={{ borderRadius: u(21), boxShadow: s0.ring, backgroundImage: 'linear-gradient(134.3deg, rgb(59,31,112) 7.22%, rgb(109,63,192) 70.66%, rgb(169,141,221) 98.12%)', backgroundSize: '200% 200%' }}
          initial={rich ? { backgroundPosition: '100% 100%' } : false} whileInView={{ backgroundPosition: '0% 0%' }} viewport={VIEW} transition={{ duration: 1.6, delay: 0.3, ease: EASE }} />
        <motion.div aria-hidden className="pointer-events-none absolute inset-y-0 w-full" style={{ backgroundImage: 'linear-gradient(115deg, transparent 35%, rgba(255,255,255,.22) 50%, transparent 65%)' }}
          initial={rich ? { x: '-120%' } : false} whileInView={{ x: '120%' }} viewport={VIEW} transition={{ duration: 1.3, delay: 0.7, ease: 'easeInOut' }} />
        <Follow i={1}>
          <R x={30} y={30} w={45} h={45}><img alt="" src={IMG.dotWhite} className="h-full w-full" /></R>
          <R x={30} y={269} className="whitespace-nowrap font-sans font-bold text-white" style={{ fontSize: fs(36, 26) }}>{india[0].t}</R>
          <R x={30} y={341} w={320} className="font-sans font-medium text-white" style={{ fontSize: fs(20) }}>{india[0].d}</R>
        </Follow>
      </Open></motion.div>

      {/* ecosystem + policies: the border is drawn clockwise as each one opens */}
      {[0, 1].map((k) => {
        const sp = k ? s2 : s1
        return (
          <Open key={k} x={1229} y={k ? 4756 : 4495} w={491} h={241} i={2 + k} style={{ y: sp.y }}>
            <motion.div className="absolute inset-0" style={{ borderRadius: u(21), boxShadow: sp.ring }} />
            <div className="absolute inset-0 border-2 border-solid border-[rgba(122,87,200,.18)]" style={{ borderRadius: u(21) }} />
            <svg viewBox="0 0 491 241" className="absolute inset-0 h-full w-full overflow-visible" fill="none" aria-hidden>
              <motion.rect x={1} y={1} width={489} height={239} rx={20} stroke="#7a57c8" strokeWidth={2} vectorEffect="non-scaling-stroke"
                initial={rich ? { pathLength: 0 } : false} whileInView={{ pathLength: 1 }} viewport={VIEW} transition={{ duration: 1.2, delay: 0.45 + k * 0.15, ease: 'easeInOut' }} />
            </svg>
            <Follow i={2 + k}>
              <R x={28} y={28} w={45} h={45}><img alt="" src={IMG.dotPurple} className="h-full w-full" /></R>
              <R x={28} y={k ? 88 : 114} w={430} className="font-sans font-bold text-white" style={{ fontSize: fs(k ? 32 : 36, 24), lineHeight: k ? 1.05 : 0.862 }}>{india[k + 1].t}</R>
              <R x={28} y={167} w={k ? 304 : 398} className="font-sans font-medium text-white" style={{ fontSize: fs(20) }}>{india[k + 1].d}</R>
            </Follow>
          </Open>
        )
      })}

      <A x={0} y={4440} w={1920} h={420} className="pointer-events-none">
        <svg viewBox="0 4440 1920 420" className="absolute inset-0 h-full w-full overflow-visible" fill="none" aria-hidden>
          <motion.path d={CONTOUR} stroke="#a98ddd" strokeWidth={1} vectorEffect="non-scaling-stroke" strokeLinecap="round" style={{ pathLength: line, opacity: lineOp }} />
        </svg>
      </A>

      <A x={200} y={5097} w={1115} reveal>
        <h2 className="!font-sans font-medium !tracking-normal" style={{ fontSize: fs(50, 30), lineHeight: 'normal' }}>
          <span className="!text-white">Enterprise-grade delivery, sized </span><span className="!text-purple">to your scale</span>
        </h2>
      </A>
      <A x={200} y={5184} w={1236} reveal delay={0.12} className="font-body font-medium text-muted" style={{ fontSize: fs(24), lineHeight: 'normal' }}>
        Enterprises, mid and small-scale companies and PE-backed portfolios get the same senior attention, and the flexibility to adapt as they grow. Start from your situation, not your label.
      </A>
    </>
  )
}

// =====================================================================================================================
// CLOSING + FOOTER: a slow aurora under the dark section, a soft light that follows the cursor, a sheen across the big
// wordmark, and India's local time (where the centres are built)
// =====================================================================================================================
const FADE_EDGES = 'linear-gradient(180deg, transparent 0%, #000 30%, #000 100%), linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%)'
const BLEED: CSSProperties = { left: 'calc((100% - 100vw) / 2)', width: '100vw' }
function Blob({ c, x, y, s, dx, dy, d }: { c: string; x: string; y: string; s: number; dx: number; dy: number; d: number }) {
  return (
    <motion.div aria-hidden className="absolute rounded-full" style={{ left: x, top: y, width: u(s), height: u(s), background: `radial-gradient(circle closest-side, ${c} 0%, ${c.replace(/[\d.]+\)$/, '0)')} 100%)` }}
      animate={rich ? { x: [0, dx, 0], y: [0, dy, 0], scale: [1, 1.12, 1] } : undefined} transition={{ duration: d, repeat: Infinity, ease: 'easeInOut' }} />
  )
}
function IndiaTime() {
  const fmt = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(new Date())
  const [t, setT] = useState(fmt)
  useEffect(() => { const id = setInterval(() => setT(fmt()), 20000); return () => clearInterval(id) }, [])
  return <>{t}</>
}
export function FooterFx() {
  const ref = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(-999), my = useMotionValue(-999)
  const sx = useSpring(mx, { stiffness: 80, damping: 20 }), sy = useSpring(my, { stiffness: 80, damping: 20 })
  const spot = useTransform([sx, sy], ([x, y]: number[]) => `radial-gradient(${520 * view.u}px circle at ${x}px ${y}px, rgba(169,141,221,.16), transparent 70%)`)
  useEffect(() => {
    if (!rich) return
    const move = (e: PointerEvent) => { const r = ref.current?.getBoundingClientRect(); if (!r) return; mx.set(e.clientX - r.left); my.set(e.clientY - r.top) }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [mx, my])
  return (
    <>
      <div ref={ref} aria-hidden className="pointer-events-none absolute overflow-hidden" style={{ ...BLEED, top: u(5000), height: u(1230), WebkitMaskImage: FADE_EDGES, maskImage: FADE_EDGES, WebkitMaskComposite: 'source-in', maskComposite: 'intersect' }}>
        <Blob c="rgba(109,63,192,.55)" x="58%" y="40%" s={1100} dx={-80} dy={-40} d={16} />
        <Blob c="rgba(169,141,221,.26)" x="2%" y="30%" s={900} dx={90} dy={50} d={19} />
        <Blob c="rgba(255,209,102,.14)" x="72%" y="62%" s={640} dx={-60} dy={30} d={13} />
        <motion.div className="absolute inset-0" style={{ background: spot }} />
      </div>
    </>
  )
}
export function WordmarkSheen({ src }: { src: string }) {
  return (
    <motion.div aria-hidden className="pointer-events-none absolute inset-0"
      style={{ WebkitMaskImage: `url("${src}")`, maskImage: `url("${src}")`, WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat", WebkitMaskSize: '100% 100%', maskSize: '100% 100%', backgroundImage: 'linear-gradient(105deg, transparent 35%, rgba(255,209,102,.9) 48%, rgba(255,255,255,.95) 50%, rgba(169,141,221,.9) 52%, transparent 65%)', backgroundSize: '300% 100%' }}
      animate={rich ? { backgroundPosition: ['120% 0', '-20% 0'] } : undefined} transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 4.5, ease: [0.45, 0, 0.2, 1] }} />
  )
}
export function LocalTime() {
  return <span className="inline-flex items-center" style={{ gap: u(8) }}><span className="size-[0.5em] animate-pulse rounded-full bg-[#ffd166]" />India <span className="tabular-nums"><IndiaTime /></span> IST</span>
}
