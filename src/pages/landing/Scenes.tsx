// Two scroll-choreographed scenes with their own animation language (no orb):
//   JourneyScene: SPATIAL WAYFINDER. Exploring -> Setting Up -> Already running, one continuous route
//   IndiaScene:   THE EVIDENCE CASCADE. Discover -> activate -> connect -> settle -> read
// Both run inside a scroll hold (see HOLDS in journey.ts), so every beat plays with the section fully on screen.
// Everything is a pure function of P (scroll position, design units); under reduced motion each value is its final state.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValue, useMotionValueEvent, useSpring, useTransform, type MotionValue } from 'motion/react'
import { A as IMG } from './assets'
import { A, R, u, fs } from './u'
import { journeyCopy, india } from './copy'
import { HOLDS, holdStart, view, win } from './journey'
import { useJ } from './Live'
import { rich } from '../../components/rich'
import { loaded } from '../../components/shimmer'

const cl = (v: number) => Math.min(1, Math.max(0, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const U = (n: number) => `${n * view.u}px` // design units -> px, for values computed per frame

// =====================================================================================================================
// WHERE ARE YOU ON THE JOURNEY? (spatial wayfinder)
// =====================================================================================================================
// One composition, three stages, read in order. Nothing swaps or dims away: the moment the section enters, the three
// panels open upward on their own clock (clip-path, 120 ms stagger) with their words following. Then, while the section
// holds, scroll walks a quiet spotlight Exploring -> Setting up -> Already running: the active stage lifts with a soft
// ring, its call to action underlines itself and its arrow steps forward. The photograph only breathes (slow drift).
function StageLink({ on, text, arrow, color, gap }: { on: MotionValue<number>; text: string; arrow: string; color: string; gap: number }) {
  const line = useTransform(on, (t) => `${t * 100}%`)
  const ax = useTransform(on, (t) => U(8 * t))
  return (
    <span className={`relative inline-flex items-center whitespace-nowrap font-sans font-medium ${color}`} style={{ fontSize: fs(20), gap: u(gap) }}>
      <span className="relative">{text}<motion.span aria-hidden className="absolute left-0 bg-current" style={{ bottom: u(-4), height: u(1.5), width: line }} /></span>
      <motion.img alt="" src={arrow} style={{ width: u(24), height: u(24), x: ax }} />
    </span>
  )
}

export const CH_IMG = [
  'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1800&q=70', // an open, empty floor
  'https://images.unsplash.com/photo-1568992687947-868a62a9f521?auto=format&fit=crop&w=1800&q=70', // a team forming
]

// architect's floor plan of an office, drawn in thin cream lines over every stage's photograph (viewBox matches the
// 1009 x 636 panel): the rooms draw themselves first (exploring), the desks follow (setting up), then the desks light
// gold (running)
const PLAN_LINES = [
  'M 150 150 H 455 M 515 150 H 860 V 330 M 860 390 V 560 H 610 M 550 560 H 150 V 150', // outer walls, with door openings
  'M 150 300 H 330 V 150 M 330 240 V 300', // meeting room A
  'M 680 150 V 300 H 860', // leadership office
  'M 150 430 H 300 V 560', // meeting room B
  'M 600 360 Q 660 330 720 360', // reception desk
]
const DESKS = [380, 450, 520].flatMap((x) => [[x, 230], [x, 262], [x, 330], [x, 362]] as [number, number][])
  .concat([700, 770].flatMap((x) => [[x, 430], [x, 462], [x, 500]] as [number, number][]))
export function OfficePlan({ draw, desks, lit, labels }: { draw: MotionValue<number>; desks: MotionValue<number>; lit: MotionValue<number>; labels: MotionValue<number> }) {
  const fill = useTransform(lit, (t) => `rgba(255,209,102,${0.75 * t})`)
  return (
    <svg viewBox="0 0 1009 636" className="absolute inset-0 h-full w-full" fill="none" stroke="rgba(255,241,207,.85)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" aria-hidden>
      {PLAN_LINES.map((d) => <motion.path key={d} d={d} vectorEffect="non-scaling-stroke" style={{ pathLength: draw }} />)}
      {DESKS.map(([x, y]) => <motion.rect key={`${x}-${y}`} x={x} y={y} width={52} height={24} rx={3} vectorEffect="non-scaling-stroke" style={{ pathLength: desks, fill }} />)}
      {[[240, 225], [240, 495], [770, 225]].map(([x, y]) => <motion.circle key={`${x}${y}`} cx={x} cy={y} r={26} vectorEffect="non-scaling-stroke" style={{ pathLength: draw }} />)}
      <motion.g style={{ opacity: labels }} fill="rgba(255,241,207,.9)" stroke="none" fontFamily="Inter, sans-serif" fontSize={13} letterSpacing={1.6}>
        <text x={162} y={172}>MEETING</text><text x={692} y={172}>LEADERSHIP</text><text x={392} y={212}>TEAM</text>
        <text x={162} y={452}>MEETING</text><text x={608} y={392}>RECEPTION</text>
      </motion.g>
    </svg>
  )
}

// map icons in the globe's rings (globe-group.svg space): the US and India alternate so both show in the card crop
const MAPS: [string, number, number][] = [[IMG.mapUs, 90.9, 52.3], [IMG.mapIn, 72.2, 186], [IMG.mapUs, 230.3, 118.6], [IMG.mapIn, 211.6, 252.3]]
function GlobeMaps() {
  return (
    <svg viewBox="0 0 304 304" className="absolute inset-0 h-full w-full" aria-hidden>
      {MAPS.map(([src, cx, cy]) => <g key={`${cx}`}><circle cx={cx} cy={cy} r={12.5} fill="#fff" fillOpacity={0.9} /><image href={src} x={cx - 10.5} y={cy - 10.5} width={21} height={21} /></g>)}
    </svg>
  )
}

// the third box's drawing, in the line style of the globe and the documents: a centre (a building with lit windows)
// with its results climbing past it
function RunningArt() {
  return (
    <svg viewBox="0 0 210 210" className="h-full w-full" fill="none" stroke="#8b74cf" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x={30} y={52} width={104} height={170} rx={10} fill="rgba(255,255,255,.35)" />
      {[0, 1, 2].flatMap((c) => [0, 1, 2, 3].map((k) => <rect key={`${c}${k}`} x={46 + c * 28} y={70 + k * 32} width={16} height={18} rx={3} fill={(c + k) % 3 === 0 ? '#ffd166' : 'none'} strokeWidth={4} />))}
      <path d="M96 176 L132 140 L156 156 L196 104" stroke="#6d3fc0" />
      <path d="M176 102 H198 V124" stroke="#6d3fc0" />
    </svg>
  )
}

// a stage box's words: title, line, next step (the step underlines itself while the stage is open)
function StageBody({ i, on, ink }: { i: number; on: MotionValue<number>; ink: string }) {
  return (
    <Follow i={i}>
      <R x={40} y={30} w={440} className={`font-sans font-medium ${ink}`} style={{ fontSize: fs(30, 22), lineHeight: 1.1 }}>{journeyCopy[i].t}</R>
      <R x={40} y={78} w={300} className={`font-sans font-medium ${ink}`} style={{ fontSize: fs(17), lineHeight: 1.3 }}>{journeyCopy[i].d}</R>
      <R x={40} y={136}><StageLink on={on} text={journeyCopy[i].link} arrow={IMG.arrowRightMuted} color="text-muted" gap={15} /></R>
    </Follow>
  )
}

export function JourneyScene({ P }: { P: MotionValue<number> }) {
  const J0 = holdStart(2), JL = HOLDS[2].len
  const T = (p: number) => (p - J0) / JL
  // three chapters, one photograph each (an open floor, a team forming, a running centre), crossfading as you scroll,
  // all under the same drawn floor plan
  const s0 = useSpot(P, T, -0.3, 0.34), s1 = useSpot(P, T, 0.32, 0.66), s2 = useSpot(P, T, 0.64, 1.3)
  const pic1 = useJ(P, (p) => win(T(p), 0.27, 0.4), 0), pic2 = useJ(P, (p) => win(T(p), 0.6, 0.73), 1)
  // the plan over all three: rooms first, desks with the build, desks lit once the centre runs
  const planDraw = useJ(P, (p) => cl((T(p) + 0.3) / 0.45), 1), planDesks = useJ(P, (p) => win(T(p), 0.3, 0.45), 1), planLit = useJ(P, (p) => win(T(p), 0.62, 0.78), 1)
  const planLabels = useTransform(planDraw, (t) => Math.max(0, (t - 0.7) / 0.3))
  const drift = useJ(P, (p) => cl((T(p) + 0.6) / 2.2), 0.5)
  const phY = useTransform(drift, (d) => U(lerp(16, -16, d)))
  const stageOn = [s0.v, s1.v, s2.v]
  const STAGE = ['Exploring', 'Setting up', 'Already running']
  const prog = (i: number) => useTransform(stageOn[i], (t) => t) // eslint-disable-line react-hooks/rules-of-hooks
  const bars = [useJ(P, (p) => win(T(p), 0, 0.3), 1), useJ(P, (p) => win(T(p), 0.34, 0.62), 1), useJ(P, (p) => win(T(p), 0.66, 0.9), 1)]
  // the frame links to the open stage
  const [st, setSt] = useState(0)
  useMotionValueEvent(P, 'change', (p) => { const t = T(p), i = t < 0.33 ? 0 : t < 0.65 ? 1 : 2; setSt((x) => (x === i ? x : i)) })
  const TO = ['/plan-your-gcc/readiness-check', '/plan-your-gcc/business-case', '/plan-your-gcc/strategy-session']
  const cardOp = (v: MotionValue<number>) => useTransform(v, (t) => 0.42 + 0.58 * t) // eslint-disable-line react-hooks/rules-of-hooks
  const cardSat = (v: MotionValue<number>) => useTransform(v, (t) => `saturate(${0.45 + 0.55 * t})`) // eslint-disable-line react-hooks/rules-of-hooks
  const cardBar = (v: MotionValue<number>) => useTransform(v, (t) => `${t * 100}%`) // eslint-disable-line react-hooks/rules-of-hooks

  return (
    <>
      {/* the three stages as boxes down the left; the active one is full colour, the others step back */}
      <Open x={200} y={3471} w={491} h={204} i={0} style={{ y: s0.y, opacity: cardOp(s0.v), filter: cardSat(s0.v) }} className="group overflow-hidden">
        <motion.div aria-hidden className="absolute left-0 top-0 z-[2] bg-[#6d3fc0]" style={{ width: u(5), height: cardBar(s0.v) }} />
        <motion.div className="absolute inset-0" style={{ borderRadius: u(21), background: 'rgba(109,63,192,.2)', boxShadow: s0.ring }} />
        <Link to={TO[0]} className="absolute inset-0 z-[3]" aria-label={journeyCopy[0].link} />
        <div className="absolute inset-0" style={{ transformOrigin: `${u(350)} ${u(117)}`, transform: `translate(${u(40)}, ${u(-62)}) scale(.72)` }}>
          <R x={350} y={117} w={304} h={304}><img alt="" src={IMG.globeGroup} className="h-full w-full max-w-none" /><GlobeMaps /></R>
          <R x={430} y={92.7} w={60.7} h={38.1} style={{ transform: 'rotate(-13.1deg)' }}><img alt="" src={IMG.globeVector} className="h-full w-full max-w-none" /></R>
        </div>
        <StageBody i={0} on={s0.v} ink="text-black" />
      </Open>
      <Open x={200} y={3687} w={491} h={204} i={1} style={{ y: s1.y, opacity: cardOp(s1.v), filter: cardSat(s1.v) }} className="group overflow-hidden">
        <motion.div aria-hidden className="absolute left-0 top-0 z-[2] bg-[#6d3fc0]" style={{ width: u(5), height: cardBar(s1.v) }} />
        <motion.div className="absolute inset-0" style={{ borderRadius: u(21), background: 'rgba(255,209,102,.2)', boxShadow: s1.ring }} />
        <Link to={TO[1]} className="absolute inset-0 z-[3]" aria-label={journeyCopy[1].link} />
        <div className="absolute inset-0" style={{ transformOrigin: `${u(351)} ${u(75)}`, transform: `translate(${u(30)}, ${u(-48)}) scale(.7)` }}>
          <R x={351} y={75} w={203.7} h={232.2} className="flex items-center justify-center"><div className="border border-solid border-[#b2c6ca] bg-[#ede1c6]" style={{ width: u(153.2), height: u(196.1), borderRadius: u(9), transform: 'rotate(-16.95deg)' }} /></R>
          <R x={386.6} y={119.1} w={148.4} h={206.5} className="flex items-center justify-center"><div className="border border-solid border-[#b2c6ca] bg-[#fff1cf]" style={{ width: u(132.6), height: u(196.1), borderRadius: u(9), transform: 'rotate(4.77deg)' }} /></R>
          <R x={417} y={174.3} w={87.1} h={80.2} style={{ transform: 'rotate(4.77deg)' }}><img alt="" src={IMG.docOutline} className="h-full w-full max-w-none" /></R>
          <R x={414.5} y={257} w={98.4} h={21.2} style={{ transform: 'rotate(4.77deg)' }}><img alt="" src={IMG.docLines} className="h-full w-full max-w-none" /></R>
          <R x={414.5} y={275} w={98.4} h={21.2} style={{ transform: 'rotate(4.77deg)' }}><img alt="" src={IMG.docLines} className="h-full w-full max-w-none" /></R>
        </div>
        <StageBody i={1} on={s1.v} ink="text-deep" />
      </Open>
      <Open x={200} y={3903} w={491} h={204} i={2} style={{ y: s2.y, opacity: cardOp(s2.v), filter: cardSat(s2.v) }} className="group overflow-hidden">
        <motion.div aria-hidden className="absolute left-0 top-0 z-[2] bg-[#6d3fc0]" style={{ width: u(5), height: cardBar(s2.v) }} />
        <motion.div className="absolute inset-0" style={{ borderRadius: u(21), background: 'rgba(169,141,221,.32)', boxShadow: s2.ring }} />
        <Link to={TO[2]} className="absolute inset-0 z-[3]" aria-label={journeyCopy[2].link} />
        <R x={318} y={26} w={210} h={210}><RunningArt /></R>
        <StageBody i={2} on={s2.v} ink="text-deep" />
      </Open>

      {/* the centre itself: idea -> build -> running */}
      <Open x={711} y={3471} w={1009} h={636} i={3} className="group overflow-hidden border border-solid border-[#ffd166] bg-[#241640]">
        <Link to={TO[st]} className="absolute inset-0 z-10" aria-label={journeyCopy[st].link} />
        {/* one photograph per stage, all treated alike (full colour, the same slow drift); each fades in over the last */}
        <motion.img alt="" src={CH_IMG[0]} loading="lazy" decoding="async" onLoad={loaded} className="shimmer-dark absolute inset-0 h-full w-full max-w-none object-cover" style={{ y: phY, scale: 1.08, willChange: 'transform' }} />
        <motion.img alt="" src={CH_IMG[1]} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full max-w-none object-cover" style={{ y: phY, scale: 1.08, opacity: pic1 }} />
        <motion.img alt="An office team area" src={IMG.journeyPhoto} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full max-w-none object-cover" style={{ y: phY, scale: 1.08, opacity: pic2 }} />
        <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(rgba(59,31,112,.42), rgba(36,22,64,.48))' }}>
          <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(205,184,255,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(205,184,255,.16) 1px, transparent 1px)', backgroundSize: `${48 * view.u}px ${48 * view.u}px` }} />
          <OfficePlan draw={planDraw} desks={planDesks} lit={planLit} labels={planLabels} />
        </div>

        {/* where the story is: a glass label and three progress bars, top left of the frame */}
        <div className="absolute z-[7] flex items-center" style={{ left: u(28), top: u(26), gap: u(14) }}>
          <div className="relative overflow-hidden rounded-full border border-solid border-white/35 bg-white/10 backdrop-blur-md" style={{ height: u(40), width: u(250) }}>
            {STAGE.map((t, i) => (
              <motion.span key={t} className="absolute inset-0 flex items-center whitespace-nowrap font-body font-medium text-white" style={{ paddingLeft: u(18), gap: u(10), fontSize: fs(15, 11), opacity: prog(i), y: useTransform(stageOn[i], (v) => U((1 - v) * 10)) }}>
                <span className="tabular-nums text-[#ffd166]">0{i + 1}</span>{t}
              </motion.span>
            ))}
          </div>
          <div className="flex" style={{ gap: u(6) }}>
            {bars.map((b, i) => (
              <div key={i} className="overflow-hidden rounded-full bg-white/25" style={{ width: u(46), height: u(4) }}>
                <motion.div className="h-full bg-[#ffd166]" style={{ width: useTransform(b, (v) => `${v * 100}%`) }} />
              </div>
            ))}
          </div>
        </div>

      </Open>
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
  const drift = useJ(P, (p) => cl((T(p) + 0.5) / 2), 0.5)
  const phY = useTransform(drift, (d) => U(lerp(10, -10, d)))

  return (
    <>
      <A x={200} y={4368}>
        <h2 className="relative whitespace-nowrap !font-sans font-medium !tracking-normal !text-white" style={{ fontSize: fs(50, 32), lineHeight: 'normal' }}>
          <Letters text="Why India?" />
          <motion.span aria-hidden className="pointer-events-none absolute inset-x-0" style={{ bottom: '0.12em', height: u(2), backgroundImage: 'linear-gradient(90deg, transparent, rgba(255,255,255,.85), transparent)', backgroundSize: '35% 100%', backgroundRepeat: 'no-repeat' }}
            initial={rich ? { backgroundPosition: '-40% 0', opacity: 0 } : false} whileInView={{ backgroundPosition: ['-40% 0', '140% 0'], opacity: [0, 0.9, 0] }} viewport={VIEW} transition={{ duration: 1.4, delay: 0.35, ease: 'easeInOut' }} />
        </h2>
      </A>

      {/* photo: opens, then the camera pulls focus onto the hands */}
      <Open x={200} y={4495} w={495} h={502} i={0} className="overflow-hidden bg-[#d9d9d9]">
        <motion.img alt="A person typing on a laptop" src={IMG.indiaPhoto} loading="lazy" decoding="async" onLoad={loaded} className="shimmer absolute max-w-none object-cover"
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
      <div ref={ref} aria-hidden className="pointer-events-none absolute overflow-hidden" style={{ ...BLEED, top: u(5800), height: u(1090), WebkitMaskImage: FADE_EDGES, maskImage: FADE_EDGES, WebkitMaskComposite: 'source-in', maskComposite: 'intersect' }}>
        <Blob c="rgba(109,63,192,.55)" x="58%" y="40%" s={1100} dx={-80} dy={-40} d={16} />
        <Blob c="rgba(169,141,221,.26)" x="2%" y="30%" s={900} dx={90} dy={50} d={19} />
        <Blob c="rgba(255,209,102,.14)" x="72%" y="62%" s={640} dx={-60} dy={30} d={13} />
        <motion.div className="absolute inset-0" style={{ background: spot }} />
      </div>
    </>
  )
}
import { WordmarkSheen } from './brand'
export { WordmarkSheen }
