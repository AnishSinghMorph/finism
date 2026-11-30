// Two scroll-choreographed scenes with their own animation language (no orb):
//   JourneyScene: SPATIAL WAYFINDER. Exploring -> Setting Up -> Already running, one continuous route
//   IndiaScene:   THE EVIDENCE CASCADE. Discover -> activate -> connect -> settle -> read
// Both run inside a scroll hold (see HOLDS in journey.ts), so every beat plays with the section fully on screen.
// Everything is a pure function of P (scroll position, design units); under reduced motion each value is its final state.
import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, useTransform, type MotionValue } from 'motion/react'
import { A as IMG } from './assets'
import { A, R, u, fs } from './u'
import { journeyCopy, india } from './copy'
import { HOLDS, holdStart, view, win } from './journey'
import { useJ } from './Live'

const cl = (v: number) => Math.min(1, Math.max(0, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const U = (n: number) => `${n * view.u}px` // design units -> px, for values computed per frame
const PURPLE = '#6D3FC0'

// a line of type that rises into place from behind a clip
function Clip({ v, children, className = '', style }: { v: MotionValue<number>; children: ReactNode; className?: string; style?: CSSProperties }) {
  const y = useTransform(v, (t) => `${(1 - t) * 120}%`)
  const filter = useTransform(v, (t) => `blur(${(1 - t) * 4}px)`)
  const opacity = useTransform(v, (t) => Math.min(1, t * 4))
  return <span className={`block overflow-hidden ${className}`} style={style}><motion.span className="block" style={{ y, filter, opacity }}>{children}</motion.span></span>
}

// =====================================================================================================================
// WHERE ARE YOU ON THE JOURNEY? (spatial wayfinder)
// =====================================================================================================================
const RAIL = 'M 701 3500 L 701 4040 Q 701 4092 744 4092'
const FRAME = 'M 731 3463 H 1700 Q 1728 3463 1728 3491 V 4087 Q 1728 4115 1700 4115 H 731 Q 703 4115 703 4087 V 3491 Q 703 3463 731 3463'
const SECOND = 'https://images.unsplash.com/photo-1568992687947-868a62a9f521?auto=format&fit=crop&w=1800&q=70'
const OUTLINE = 'inset 0 0 0 2px rgba(109,63,192,.7)'

export function JourneyScene({ P }: { P: MotionValue<number> }) {
  const J0 = holdStart(2), JL = HOLDS[2].len
  const T = (p: number) => (p - J0) / JL
  const s1 = useJ(P, (p) => win(T(p), 0, 0.08), 1) // Exploring becomes the active stage
  const s2 = useJ(P, (p) => win(T(p), 0.3, 0.55), 1) // -> Setting Up
  const s3 = useJ(P, (p) => win(T(p), 0.62, 0.85), 1) // -> Already running
  const cta = useJ(P, (p) => win(T(p), 0.84, 0.95), 1) // CTA only once the image has settled
  const route = useJ(P, (p) => cl(T(p) / 0.55), 1)
  const frame = useJ(P, (p) => win(T(p), 0.62, 0.92), 1)
  const par = useJ(P, (p) => cl((T(p) + 0.5) / 2), 0.5) // camera drift across the whole visit

  // left stages: active one has depth; the past one compresses back; at the end both become a compact chapter index
  const exD = useTransform([s1, s2], ([a, b]: number[]) => a * (1 - b))
  const seD = useTransform([s2, s3], ([b, c]: number[]) => b * (1 - c))
  const exScale = useTransform([s1, s2, s3], ([a, b, c]: number[]) => 1 + 0.02 * a - 0.05 * b - 0.02 * c)
  const exY = useTransform(s2, (b) => U(-8 * b))
  const exOp = useTransform([s2, s3], ([b, c]: number[]) => 1 - 0.3 * b - 0.05 * c)
  const seScale = useTransform([s2, s3], ([b, c]: number[]) => 1 + 0.025 * b - 0.065 * c)
  const seY = useTransform([s2, s3], ([b, c]: number[]) => U(-16 * b + 10 * c))
  const seOp = useTransform(s3, (c) => 1 - 0.3 * c)
  const seTitle = useTransform(s2, (b) => 1 + 0.12 * Math.sin(Math.PI * b))
  const depth = (d: MotionValue<number>) => useTransform(d, (t) => `0 ${24 * t}px ${50 * t}px rgba(59,31,112,${0.22 * t})`) // eslint-disable-line react-hooks/rules-of-hooks
  const exShadow = depth(exD), seShadow = depth(seD)

  // the image: camera drift + tiny perspective; the next chapter is revealed through a curved aperture (masked wipe)
  const baseX = useTransform([par, s2], ([q, b]: number[]) => U(lerp(-12, 12, q) - 26 * b))
  const baseY = useTransform(par, (q) => U(lerp(10, -10, q)))
  const baseScale = useTransform(s2, (b) => 1.06 + 0.07 * b)
  const tilt = useTransform(par, (q) => lerp(1.4, -1.4, q))
  const mask = useTransform(s2, (b) => `circle(${b * 165}% at 0% 100%)`)
  const nextX = useTransform([s2, s3], ([b, c]: number[]) => U(30 * (1 - b) - 10 * c))
  const nextY = useTransform(par, (q) => U(lerp(14, -14, q)))
  const nextScale = useTransform([s2, s3], ([b, c]: number[]) => 1.16 - 0.1 * b - 0.03 * c)
  const panelShadow = useTransform(s3, (c) => `0 ${30 * c}px ${70 * c}px rgba(36,22,64,${0.28 * c})`)
  const ctaY = useTransform(cta, (t) => U((1 - t) * 18))
  const ctaBlur = useTransform(cta, (t) => `blur(${(1 - t) * 6}px)`)

  // chapter indicator
  const prog = useTransform([s1, s2, s3], ([a, b, c]: number[]) => `${(a * 0.2 + b * 0.4 + c * 0.4) * 100}%`)
  const on = [exD, seD, s3]
  const steps = ['Exploring', 'Setting Up', 'Already running']

  return (
    <>
      {/* chapter indicator: part of the layout, top right above the image */}
      <A x={1180} y={3402} w={540} h={40}>
        <div className="flex justify-between">
          {steps.map((s, i) => (
            <motion.span key={s} className="whitespace-nowrap font-body font-medium text-deep" style={{ fontSize: fs(14, 10), opacity: useTransform(on[i], (v) => 0.38 + 0.62 * v) }}>
              <span className="tabular-nums">0{i + 1}</span> <span className="opacity-60">—</span> {s}
            </motion.span>
          ))}
        </div>
        <div className="absolute left-0 right-0 bg-[rgba(109,63,192,.18)]" style={{ top: u(30), height: u(2) }} />
        <motion.div className="absolute left-0" style={{ top: u(30), height: u(2), width: prog, background: PURPLE }} />
      </A>

      {/* Exploring */}
      <A x={200} y={3471} w={491} h={309} className="group overflow-hidden" style={{ borderRadius: u(21), background: 'rgba(109,63,192,.2)', scale: exScale, y: exY, opacity: exOp, boxShadow: exShadow, transformOrigin: '50% 0%' }}>
        <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ opacity: exD, borderRadius: u(21), boxShadow: OUTLINE }} />
        <Link to="/plan-your-gcc/readiness-check" className="absolute inset-0" aria-label={journeyCopy[0].link} />
        <R x={46} y={50} className="font-sans font-medium text-black" style={{ fontSize: fs(36, 26) }}>{journeyCopy[0].t}</R>
        <R x={46} y={109} w={304} className="font-sans font-medium text-black" style={{ fontSize: fs(20) }}>{journeyCopy[0].d}</R>
        <R x={46} y={242} className="flex items-center whitespace-nowrap font-sans font-medium text-muted" style={{ fontSize: fs(20), gap: u(15) }}>{journeyCopy[0].link}<img alt="" src={IMG.arrowRightMuted} style={{ width: u(24), height: u(24) }} className="transition-transform duration-300 group-hover:translate-x-1.5" /></R>
        <R x={350} y={117} w={304} h={304}><img alt="" src={IMG.globeGroup} className="h-full w-full max-w-none" /></R>
        <R x={430} y={92.7} w={60.7} h={38.1} style={{ transform: 'rotate(-13.1deg)' }}><img alt="" src={IMG.globeVector} className="h-full w-full max-w-none" /></R>
      </A>

      {/* Setting Up */}
      <A x={200} y={3800} w={491} h={309} className="group overflow-hidden" style={{ borderRadius: u(21), background: 'rgba(255,209,102,.2)', scale: seScale, y: seY, opacity: seOp, boxShadow: seShadow, transformOrigin: '50% 100%' }}>
        <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ opacity: seD, borderRadius: u(21), boxShadow: OUTLINE }} />
        <Link to="/plan-your-gcc/business-case" className="absolute inset-0" aria-label={journeyCopy[1].link} />
        <R x={46} y={50} className="font-sans font-medium text-deep" style={{ fontSize: fs(36, 26) }}><motion.span className="inline-block" style={{ scale: seTitle, transformOrigin: '0% 70%' }}>{journeyCopy[1].t}</motion.span></R>
        <R x={46} y={109} w={240} className="font-sans font-medium text-deep" style={{ fontSize: fs(20) }}>{journeyCopy[1].d}</R>
        <R x={46} y={242} className="flex items-center whitespace-nowrap font-sans font-medium text-muted" style={{ fontSize: fs(20), gap: u(18) }}>{journeyCopy[1].link}<img alt="" src={IMG.arrowRightMuted} style={{ width: u(24), height: u(24) }} className="transition-transform duration-300 group-hover:translate-x-1.5" /></R>
        <R x={351} y={75} w={203.7} h={232.2} className="flex items-center justify-center"><div className="border border-solid border-[#b2c6ca] bg-[#ede1c6]" style={{ width: u(153.2), height: u(196.1), borderRadius: u(9), transform: 'rotate(-16.95deg)' }} /></R>
        <R x={386.6} y={119.1} w={148.4} h={206.5} className="flex items-center justify-center"><div className="border border-solid border-[#b2c6ca] bg-[#fff1cf]" style={{ width: u(132.6), height: u(196.1), borderRadius: u(9), transform: 'rotate(4.77deg)' }} /></R>
        <R x={417} y={174.3} w={87.1} h={80.2} style={{ transform: 'rotate(4.77deg)' }}><img alt="" src={IMG.docOutline} className="h-full w-full max-w-none" /></R>
        <R x={414.5} y={257} w={98.4} h={21.2} style={{ transform: 'rotate(4.77deg)' }}><img alt="" src={IMG.docLines} className="h-full w-full max-w-none" /></R>
        <R x={414.5} y={275} w={98.4} h={21.2} style={{ transform: 'rotate(4.77deg)' }}><img alt="" src={IMG.docLines} className="h-full w-full max-w-none" /></R>
      </A>

      {/* Already running a center: the scene */}
      <A x={711} y={3471} w={1009} h={636} className="group overflow-hidden border border-solid border-[#ffd166] bg-[#fff5df]" style={{ borderRadius: u(20), boxShadow: panelShadow }}>
        <Link to="/plan-your-gcc/strategy-session" className="absolute inset-0 z-10" aria-label={journeyCopy[2].link} />
        <div className="absolute inset-0" style={{ perspective: u(1400) }}>
          <motion.img alt="" src={IMG.journeyPhoto} loading="lazy" className="absolute max-w-none object-cover" style={{ left: u(-17.5), bottom: 0, width: u(1044), height: u(696), x: baseX, y: baseY, scale: baseScale, rotateY: tilt }} />
          <motion.img alt="An office team at work" src={SECOND} loading="lazy" className="absolute max-w-none object-cover" style={{ left: u(-17.5), bottom: 0, width: u(1044), height: u(696), x: nextX, y: nextY, scale: nextScale, rotateY: tilt, clipPath: mask }} />
        </div>
        <div className="absolute left-0" style={{ bottom: u(-25), width: u(1009), height: u(746), backgroundImage: 'linear-gradient(17.74deg, rgb(0,0,0) 8.5625%, rgba(0,0,0,0) 48.217%)' }} />
        <motion.div className="absolute inset-0" style={{ opacity: cta, y: ctaY, filter: ctaBlur }}>
          <R x={46} y={396} w={452} className="font-sans font-medium text-white" style={{ fontSize: fs(40, 28) }}>{journeyCopy[2].t}</R>
          <R x={46} y={464} w={488} className="font-sans font-medium text-white" style={{ fontSize: fs(24) }}>{journeyCopy[2].d}</R>
          <R x={46} y={562} className="flex items-center whitespace-nowrap font-sans font-medium text-[#ffd166]" style={{ fontSize: fs(20), gap: u(17) }}>{journeyCopy[2].link}<img alt="" src={IMG.arrowRightWhite} style={{ width: u(24), height: u(24) }} className="transition-transform duration-300 group-hover:translate-x-1.5" /></R>
        </motion.div>
      </A>

      {/* the route: a thin rail between the stages that turns into the image, then traces the image frame */}
      <A x={0} y={3440} w={1920} h={720} className="pointer-events-none">
        <svg viewBox="0 3440 1920 720" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
          <motion.path d={RAIL} stroke={PURPLE} strokeWidth={1.5} vectorEffect="non-scaling-stroke" strokeLinecap="round" style={{ pathLength: route, opacity: useTransform(route, (v) => (v > 0.002 ? 1 : 0)) }} />
          <motion.path d={FRAME} stroke={PURPLE} strokeWidth={1.2} vectorEffect="non-scaling-stroke" style={{ pathLength: frame, opacity: useTransform(frame, (v) => (v > 0.002 ? 0.8 : 0)) }} />
        </svg>
      </A>
    </>
  )
}

// =====================================================================================================================
// WHY INDIA? (the evidence cascade)
// =====================================================================================================================
const CONTOUR = 'M 789 4547.5 L 1257 4545.5 C 1236 4600 1236 4752 1257 4806.5'

function Letters({ text, v }: { text: string; v: MotionValue<number> }) {
  return (
    <>
      {text.split('').map((ch, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom" style={{ paddingBottom: '0.08em' }}>
          <motion.span className="inline-block" style={{ y: useTransform(v, (t) => `${(1 - cl(t * 1.7 - i * 0.07)) * 105}%`) }}>{ch === ' ' ? ' ' : ch}</motion.span>
        </span>
      ))}
    </>
  )
}

function EvidenceCard({ k, P, T, at, speed, lock }: { k: 0 | 1; P: MotionValue<number>; T: (p: number) => number; at: number; speed: number; lock: MotionValue<number> }) {
  const d = (a: number, b: number) => useJ(P, (p) => win(T(p), at + a * speed, at + b * speed), 1) // eslint-disable-line react-hooks/rules-of-hooks
  const border = useJ(P, (p) => cl((T(p) - at) / (0.14 * speed)), 1) // drawn clockwise, linear so it reads as a stroke
  const dot = d(0.08, 0.14), head = d(0.1, 0.18), copy = d(0.13, 0.21)
  const x = useTransform(lock, (l) => U(-3 * l))
  return (
    <A x={1229} y={k ? 4756 : 4495} w={491} h={241} style={{ borderRadius: u(21), x }}>
      <div className="absolute inset-0 border-2 border-solid border-[rgba(122,87,200,.16)]" style={{ borderRadius: u(21) }} />
      <svg viewBox="0 0 491 241" className="absolute inset-0 h-full w-full overflow-visible" fill="none" aria-hidden>
        <motion.rect x={1} y={1} width={489} height={239} rx={20} stroke="#7a57c8" strokeWidth={2} vectorEffect="non-scaling-stroke" style={{ pathLength: border, opacity: useTransform(border, (v) => (v > 0.002 ? 1 : 0)) }} />
      </svg>
      <R x={28} y={28} w={45} h={45}><motion.img alt="" src={IMG.dotPurple} className="h-full w-full" style={{ scale: dot, opacity: dot }} /></R>
      <R x={28} y={k ? 108 : 114} w={398} className="font-sans font-bold text-white" style={{ fontSize: fs(36, 26), lineHeight: k ? 'normal' : 0.862 }}><Clip v={head}>{india[k + 1].t}</Clip></R>
      <R x={28} y={167} w={k ? 304 : 398} className="font-sans font-medium text-white" style={{ fontSize: fs(20) }}><Clip v={copy}>{india[k + 1].d}</Clip></R>
    </A>
  )
}

export function IndiaScene({ P }: { P: MotionValue<number> }) {
  const I0 = holdStart(3), IL = HOLDS[3].len
  const T = (p: number) => (p - I0) / IL
  const head = useJ(P, (p) => win(p, I0 - 320, I0 - 20), 1)
  const sweep = useTransform(head, (t) => `${lerp(-40, 140, t)}% 0`)
  const sweepOp = useTransform(head, (t) => Math.sin(Math.PI * t) * 0.9)

  // the photograph: a camera choosing its point of focus (the hands on the laptop), then a little life
  const focus = useJ(P, (p) => win(T(p), 0, 0.22), 1)
  const drift = useJ(P, (p) => cl(T(p)), 1)
  const lock = useJ(P, (p) => win(T(p), 0.78, 0.86), 1)
  const phScale = useTransform(focus, (f) => 1.16 - 0.12 * f)
  const phBlur = useTransform(focus, (f) => `blur(${(1 - f) * 6}px)`)
  const phX = useTransform([focus, drift], ([f, d]: number[]) => U((1 - f) * 30 - 6 * d))
  const phY = useTransform([focus, drift], ([f, d]: number[]) => U(-(1 - f) * 22 + 4 * d))
  const cardY = useTransform(lock, (l) => U(3 * l))

  // Talent availability: the gradient itself animates, a light sweep passes, then the words arrive
  const talent = useJ(P, (p) => win(T(p), 0.18, 0.34), 1)
  const tDot = useJ(P, (p) => win(T(p), 0.24, 0.36), 1)
  const tHead = useJ(P, (p) => win(T(p), 0.3, 0.4), 1)
  const tCopy = useJ(P, (p) => win(T(p), 0.34, 0.44), 1)
  const bgPos = useTransform(talent, (t) => `${100 - 100 * t}% ${100 - 100 * t}%`)
  const dim = useTransform(talent, (t) => 0.55 * (1 - t))
  const lightX = useTransform(talent, (t) => `${lerp(-120, 120, t)}%`)
  const lightOp = useTransform(talent, (t) => Math.sin(Math.PI * t))
  const dotX = useTransform(tDot, (e) => U(70 * (1 - e)))
  const dotY = useTransform(tDot, (e) => U(40 * (1 - e) - 30 * Math.sin(Math.PI * e)))
  const tY = useTransform(lock, (l) => U(-2 * l))

  // composition lock: one thin contour connects the three pieces of evidence, then dissolves
  const line = useJ(P, (p) => win(T(p), 0.8, 0.9), 0)
  const lineOp = useJ(P, (p) => (T(p) < 0.8 ? 0 : 1 - win(T(p), 0.92, 0.99)), 0)
  // only then: read
  const read = useJ(P, (p) => win(T(p), 0.92, 1), 1)
  const readP = useJ(P, (p) => win(T(p), 0.96, 1.06), 1)
  const readPY = useTransform(readP, (t) => U((1 - t) * 14))

  return (
    <>
      <A x={200} y={4368}>
        <h2 className="relative whitespace-nowrap !font-sans font-medium !tracking-normal !text-white" style={{ fontSize: fs(50, 32), lineHeight: 'normal' }}>
          <Letters text="Why India?" v={head} />
          <motion.span aria-hidden className="pointer-events-none absolute inset-x-0" style={{ bottom: '0.12em', height: u(2), backgroundImage: 'linear-gradient(90deg, transparent, rgba(255,255,255,.85), transparent)', backgroundSize: '35% 100%', backgroundRepeat: 'no-repeat', backgroundPosition: sweep, opacity: sweepOp }} />
        </h2>
      </A>

      {/* image card: focus pull */}
      <A x={200} y={4495} w={495} h={502} className="overflow-hidden bg-[#d9d9d9]" style={{ borderRadius: u(21), y: cardY }}>
        <motion.img alt="A person typing on a laptop" src={IMG.indiaPhoto} loading="lazy" className="absolute max-w-none object-cover" style={{ left: u(-225), top: 0, width: u(756), height: u(503), scale: phScale, filter: phBlur, x: phX, y: phY, transformOrigin: '52% 74%' }} />
      </A>

      {/* Talent availability: primary evidence */}
      <A x={714} y={4495} w={495} h={502} className="overflow-hidden" style={{ borderRadius: u(21), y: tY, backgroundImage: 'linear-gradient(134.3deg, rgb(59,31,112) 7.22%, rgb(109,63,192) 70.66%, rgb(169,141,221) 98.12%)', backgroundSize: '200% 200%', backgroundPosition: bgPos }}>
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 bg-[#241640]" style={{ opacity: dim }} />
        <motion.div aria-hidden className="pointer-events-none absolute inset-y-0 w-full" style={{ x: lightX, opacity: lightOp, backgroundImage: 'linear-gradient(115deg, transparent 35%, rgba(255,255,255,.22) 50%, transparent 65%)' }} />
        <R x={30} y={30} w={45} h={45}><motion.img alt="" src={IMG.dotWhite} className="h-full w-full" style={{ x: dotX, y: dotY, opacity: useTransform(tDot, (e) => Math.min(1, e * 3)) }} /></R>
        <R x={30} y={269} className="whitespace-nowrap font-sans font-bold text-white" style={{ fontSize: fs(36, 26) }}><Clip v={tHead}>{india[0].t}</Clip></R>
        <R x={30} y={341} w={320} className="font-sans font-medium text-white" style={{ fontSize: fs(20) }}><Clip v={tCopy}>{india[0].d}</Clip></R>
      </A>

      {/* secondary and third evidence: validated by a border drawn clockwise; the third a little faster */}
      <EvidenceCard k={0} P={P} T={T} at={0.42} speed={1} lock={lock} />
      <EvidenceCard k={1} P={P} T={T} at={0.6} speed={0.75} lock={lock} />

      <A x={0} y={4440} w={1920} h={420} className="pointer-events-none">
        <svg viewBox="0 4440 1920 420" className="absolute inset-0 h-full w-full overflow-visible" fill="none" aria-hidden>
          <motion.path d={CONTOUR} stroke="#a98ddd" strokeWidth={1} vectorEffect="non-scaling-stroke" strokeLinecap="round" style={{ pathLength: line, opacity: lineOp }} />
        </svg>
      </A>

      <A x={200} y={5097} w={1115}>
        <h2 className="!font-sans font-medium !tracking-normal" style={{ fontSize: fs(50, 30), lineHeight: 'normal' }}>
          <Clip v={read}><span className="!text-white">Enterprise-grade delivery, sized </span><span className="!text-purple">to your scale</span></Clip>
        </h2>
      </A>
      <A x={200} y={5184} w={1236} className="font-body font-medium text-muted" style={{ fontSize: fs(24), lineHeight: 'normal', opacity: readP, y: readPY }}>
        Enterprises, mid and small-scale companies and PE-backed portfolios get the same senior attention, and the flexibility to adapt as they grow. Start from your situation, not your label.
      </A>
    </>
  )
}
