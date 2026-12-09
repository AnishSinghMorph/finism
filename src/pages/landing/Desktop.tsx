import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { animate, motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import Magnetic from '../../components/Magnetic'
import { rich } from '../../components/rich'
import { loaded } from '../../components/shimmer'
import { A as IMG } from './assets'
import { A, u, fs, FIG_SHADOW, useUnit } from './u'
import { deck, questions } from './copy'
import { Deck, HOLD_TOTAL, CoreCircle, OrbBead, RowShift, Surface, useHeldLayer, useHero, useJ, useP, useScanState, useViewSync, viewVer } from './Live'
import { BALL, FREEZE_TOTAL, HERO_L, LINE_AT, PAGE_H, freezeT, orbs, surface, view } from './journey'
import { FooterFx, IndiaScene, JourneyScene, WordmarkSheen } from './Scenes'
import ScaleScene from './ScaleScene'

// Desktop landing, built on the Figma's 1920 x 6090 canvas (+800 for the scale scene) (see u.tsx). Anchors for the 3D orb:
//   #orb-hero  the giant sphere (its lower arc glows in the hero)    #orb-core  the finism circle in "What makes Finism different"
//   #dot-end   the dot of the big finism logo in the footer, where the orb finally docks

// the closing line, revealed letter by letter (each rising from behind its baseline) while the page pauses on it (journey.ts FREEZES[0]), its gold rule and a
// "Why Finism" button after it; then the section's heading slides out from where the line was
const LINE = ['Building new or already running a centre', 'we help it keep delivering.'] as const
const WORDS = LINE.map((l) => l.split(' '))
const CHAR_N = LINE.join('').replace(/ /g, '').length
const U = (n: number) => `${n * view.u}px` // design units -> px, for values computed per frame
const glass = 'bg-[rgba(109,63,192,.46)] border-[1.5px] border-solid border-white/[.38]'
const chipShadow = '0 184px 52px rgba(0,0,0,0), 0 118px 47px rgba(0,0,0,.01), 0 66px 40px rgba(0,0,0,.05), 0 29px 29px rgba(0,0,0,.09), 0 7px 16px rgba(0,0,0,.1)'

// a gentle push away from the cursor: the tag gives a little as the pointer comes near, then eases back
function useNudge(cx: number, cy: number) {
  const nx = useMotionValue(0), ny = useMotionValue(0)
  const sx = useSpring(nx, { stiffness: 140, damping: 14, mass: 0.6 }), sy = useSpring(ny, { stiffness: 140, damping: 14, mass: 0.6 })
  useEffect(() => {
    if (!rich) return
    const move = (e: PointerEvent) => {
      const root = document.getElementById('journey-root'); if (!root) return
      const k = root.clientWidth / 1920, mx = (e.clientX - root.getBoundingClientRect().left) / k, my = (e.clientY - root.getBoundingClientRect().top) / k
      const dx = cx - mx, dy = cy - my, d = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - d / 300)
      nx.set((dx / d) * 34 * f * k); ny.set((dy / d) * 34 * f * k)
    }
    const leave = () => { nx.set(0); ny.set(0) }
    window.addEventListener('pointermove', move); document.addEventListener('pointerleave', leave)
    return () => { window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave) }
  }, [cx, cy, nx, ny])
  return { x: sx, y: sy }
}
const CK = 1.25 // the tags, a quarter larger than the design
function Chip({ cx, cy, w, rot, text, dot, depth, P, show, lift, i = 0, arrow }: { cx: number; cy: number; w: number; rot: number; text: string; dot: string; depth: number; P: MotionValue<number>; show: MotionValue<number>; lift: MotionValue<string>; i?: number; arrow: [number, number] }) {
  // the problem tags drift away as the hero is left behind, and give very slightly when the orb lands or rolls near them
  const bump = (p: number) => {
    const o = orbs(p)[0]; if (!o || p > 1500) return { x: 0, y: 0 }
    const dx = cx - o.x, dy = cy - o.y, d = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - d / 240)
    return { x: (dx / d) * 9 * f * f, y: (dy / d) * 9 * f * f }
  }
  // the tags ride the bowl: as it sinks and shrinks they keep their place on its rim (same angle, scaled radius)
  const ride = (p: number) => {
    const S = surface(p), S0 = surface(view.vhd / 2), k = S.R / S0.R
    return { x: (cx - S0.cx) * k + S.cx - cx, y: (cy - S0.cy) * k + S.cy - cy }
  }
  const y = useJ(P, (p) => `${(ride(p).y + bump(p).y) * view.u}px`, '0px')
  const x = useJ(P, (p) => `${(ride(p).x + bump(p).x) * view.u}px`, '0px')
  void depth
  // the tags are gone before the closing line arrives below them (they never cross it)
  const o = useJ(P, (p) => 1 - Math.min(1, Math.max(0, (p - view.vhd / 2 - 80) / 200)), 1)
  const nudge = useNudge(cx, cy)
  const enter = useMotionValue(rich ? 0 : 1)
  useEffect(() => { if (rich) { const c = animate(enter, 1, { delay: 0.6 + i * 0.12, duration: 1.1, ease: [0.22, 1, 0.36, 1] }); return () => c.stop() } }, [enter, i])
  const glassOp = useTransform([o, enter, show] as MotionValue<number>[], ([a, b, c]: number[]) => a * b * c)
  // the cursor beside the tag, pointing at the ball's centre
  const aim = (Math.atan2(BALL.cy - arrow[1], 960 - arrow[0]) * 180) / Math.PI
  return (
    <>
    <A x={arrow[0] - 17} y={arrow[1] - 17} w={34} h={34}>
      <motion.div className="h-full w-full" style={{ x, y, opacity: glassOp }}>
        <motion.svg viewBox="0 0 32 32" className="h-full w-full drop-shadow-[0_4px_10px_rgba(0,0,0,.5)]" style={{ rotate: aim }}
          animate={rich ? { x: [0, 4, 0] } : undefined} transition={{ duration: 1.8 + i * 0.2, repeat: Infinity, ease: 'easeInOut' }}>
          <path d="M3 4 L29 16 L3 28 L9 16 Z" fill="#fff" />
        </motion.svg>
      </motion.div>
    </A>
    <A x={cx - (w * CK) / 2} y={cy - 27.5 * CK} w={w * CK} h={55 * CK} style={nudge}>
      {/* entrance (once) and float (forever) are separate layers: a looping keyframe list that starts at the entrance
          offset would snap back to it every cycle (the old jerk). The float starts and ends at 0, so it loops seamlessly. */}
      <motion.div className="h-full w-full" initial={rich ? { scale: 0.94, y: 14 } : false} animate={rich ? { scale: 1, y: 0 } : undefined}
        transition={{ delay: 0.6 + i * 0.12, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}>
      <motion.div className="h-full w-full"
        animate={rich ? { y: [0, -10, 0], x: [0, i % 2 ? 5 : -5, 0] } : undefined}
        transition={{ y: { duration: 5.2 + i * 0.7, repeat: Infinity, ease: 'easeInOut', delay: 1.7 + i * 0.12 }, x: { duration: 5.6 + i * 0.5, repeat: Infinity, ease: 'easeInOut', delay: 1.7 + i * 0.3 } }}>
      <motion.div className="flex h-full w-full items-center justify-center" style={{ y: lift }}>
      <motion.div style={{ x, y, opacity: glassOp, rotate: rot, boxShadow: chipShadow, borderRadius: u(34.5 * CK), paddingLeft: u(26 * CK), paddingRight: u(26 * CK), gap: u(12 * CK) }} className={`${glass} inline-flex h-full shrink-0 items-center`}>
        <img alt="" src={dot} style={{ width: u(9 * CK), height: u(9 * CK) }} />
        <span className="whitespace-nowrap font-body font-normal text-white" style={{ fontSize: fs(20 * CK) }}>{text}</span>
      </motion.div>
      </motion.div>
      </motion.div>
      </motion.div>
    </A>
    </>
  )
}

import { SITEMAP, PlanBadge } from './brand'
export { SITEMAP, PlanBadge }
function PillBtn({ to, label, fill, labelColor, arrow }: { to: string; label: string; fill: string; labelColor: string; arrow: string }) {
  return (
    <Magnetic className="h-full">
      <Link to={to} className={`inline-flex h-full items-center whitespace-nowrap rounded-full font-body font-semibold ${fill}`} style={{ color: labelColor, fontSize: fs(16, 12), gap: u(10), paddingLeft: u(28), paddingRight: u(28) }}>
        {label}<img alt="" src={arrow} style={{ width: u(18), height: u(18) }} />
      </Link>
    </Magnetic>
  )
}

function QCard({ q, active, index }: { q: (typeof questions)[number]; active: boolean; index: number }) {
  const band = [IMG.bandTalent, IMG.bandBusiness, IMG.bandControl, IMG.bandIntegration, IMG.bandSuccess][index]
  const pos = ['50% 78%', '50% 60%', '50% 50%', '50% 50%', '50% 62%'][index]
  return (
    <Link
      to={q.to} aria-label={q.label} data-active={active ? '' : undefined}
      className="relative block shrink-0 overflow-hidden bg-white transition-[width,height,box-shadow] duration-[600ms] ease-[cubic-bezier(.22,1,.36,1)]"
      style={{ width: u(active ? 460 : 379), height: u(active ? 657 : 541), borderRadius: u(20), boxShadow: active ? `${FIG_SHADOW}, 0 0 0 1.5px rgba(169,141,221,.8), 0 24px 54px rgba(109,63,192,.35)` : 'none' }}
    >
      <div className="absolute inset-x-0 top-0 bg-white transition-[height] duration-[600ms]" style={{ height: u(active ? 467 : 385) }}>
        <p className="absolute font-sans font-medium uppercase text-deep transition-all duration-[600ms]" style={{ opacity: active ? 1 : 'var(--dim, 1)', left: u(active ? 61 : 50), top: u(active ? 112 : 92), fontSize: fs(active ? 20 : 16) }}>{q.label}</p>
        <p className="absolute font-body font-medium text-black transition-all duration-[600ms]" style={{ opacity: active ? 1 : 'var(--dim, 1)', left: u(active ? 61 : 50), top: u(active ? 162 : 133), width: u(active ? 337 : 278), fontSize: fs(active ? 42 : 36, 20), lineHeight: 1.176 }}>{q.q}</p>
        {active ? (
          <>
            <img alt="" src={IMG.arrowCircleBig} className="absolute" style={{ left: u(352), top: u(389.6), width: u(46.1), height: u(46.1) }} />
            <img alt="" src={IMG.arrowGlyphBig} className="absolute" style={{ left: u(369), top: u(406.8), width: u(12.1), height: u(12.1) }} />
          </>
        ) : (
          <>
            <img alt="" src={IMG.arrowCircle} className="absolute" style={{ left: u(290), top: u(321), width: u(38), height: u(38) }} />
            <img alt="" src={IMG.arrowWhite} className="absolute" style={{ left: u(297), top: u(328), width: u(24), height: u(24) }} />
          </>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 overflow-hidden transition-[height] duration-[600ms]" style={{ height: u(active ? 190 : 156), borderBottomLeftRadius: u(20), borderBottomRightRadius: u(20) }}>
        <img alt="" src={band} loading="lazy" decoding="async" onLoad={loaded} className="shimmer h-full w-full max-w-none object-cover transition-transform duration-[900ms] ease-out" style={{ objectPosition: pos, transform: active ? 'scale(1.08) translateY(-3%)' : 'none' }} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#241640]/45 to-transparent transition-opacity duration-[600ms]" style={{ opacity: active ? 1 : 0 }} />
      </div>
    </Link>
  )
}


export default function Desktop() {
  const root = useUnit()
  useViewSync(root)
  const P = useP()
  // the hero waits for its fonts (max 1.2 s), then everything enters once, smoothly; no reflow mid-animation
  const [heroGo, setHeroGo] = useState(!rich)
  useEffect(() => {
    let on = true
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(() => { if (on) requestAnimationFrame(() => setHeroGo(true)) })
    return () => { on = false }
  }, [])
  const [active, setActive] = useState(0) // the active question card: the first until the scan moves on
  useScanState(P, (i) => setActive((a) => (a === i ? a : i)))
  const layer = useRef<HTMLDivElement>(null)
  useHeldLayer(layer)
  // THE HERO'S INTRO, played by scroll while the page is held (journey.ts HERO_L). The sphere stays put throughout, and
  // each step has the stage to itself: one leaves before the next arrives.
  //   1. the promise: the headline and its paragraph (on load; the two buttons come with the closing line, step 3)
  //   2. the problem: they lift away; "The challenges we solve" and the four tags rise in and hold, then the page moves on
  //   3. the answer: below, as the page moves on, the closing line rises in letter by letter with a "Why Finism" button,
  //      and "What makes Finism different?" slides out of its centre
  const H = useHero()
  const ph = (a: number, b: number) => (t: number) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
  const R = (f: (t: number) => number) => useTransform(H, (t) => (rich ? f(t) : 0)) // eslint-disable-line react-hooks/rules-of-hooks
  const e1 = R(ph(0.05, 0.25))
  const heroOp = useTransform(e1, (t) => 1 - t), heroY = useTransform(e1, (t) => U(-70 * t)), heroScale = useTransform(e1, (t) => 1 - 0.05 * t)
  const heroPe = useTransform(heroOp, (o) => (o > 0.2 ? 'auto' : 'none'))
  // step 2's heading takes the hero headline's place, then the four tags come in one by one (left to right)
  const chIn = R(ph(0.36, 0.5))
  const tag = (k: number) => useTransform(H, (t) => (rich ? ph(0.5 + 0.08 * k, 0.6 + 0.08 * k)(t) : 1)) // eslint-disable-line react-hooks/rules-of-hooks
  const tagOn = [tag(0), tag(3), tag(2), tag(1)] // by chip: Fragmented, Unclear, Difficulty, Not delivering
  const tagUp = tagOn.map((v) => useTransform(v, (a) => U(rich ? 46 * (1 - a) : 0))) // eslint-disable-line react-hooks/rules-of-hooks
  // the label leaves with its tags once the page moves on (they ride the sinking bowl; it would otherwise slide off alone)
  const labelOut = useJ(P, (p) => 1 - Math.min(1, Math.max(0, (p - view.vhd / 2 - 40) / 160)), 1)
  const labelOp = useTransform([chIn, labelOut] as MotionValue<number>[], ([a, b]: number[]) => (rich ? a * b : 1))
  const chY = useTransform(chIn, (a) => U(rich ? 40 * (1 - a) : 0))
  // the closing line: revealed by the scroll through its pause (scrolling back hides it again), its gold rule draws once
  // it is complete, then the button; then the line lifts away as the heading slides out of its centre
  const { scrollY } = useScroll()
  const typeT = useTransform([scrollY, viewVer] as MotionValue<number>[], ([y]: number[]) => (rich ? freezeT(y, 0) : 1))
  // each letter rises from behind its own baseline (clipped as it comes), one after another, over the first 75% of the
  // pause: a wave running through the line
  const chars = [...Array(CHAR_N).keys()].map((k) => useTransform(typeT, (t) => (rich ? `${(1 - ph((k / CHAR_N) * 0.6, (k / CHAR_N) * 0.6 + 0.15)(t)) * 110}%` : '0%'))) // eslint-disable-line react-hooks/rules-of-hooks
  const btnIn = useTransform(typeT, (t) => (rich ? ph(0.8, 0.95)(t) : 1)), btnY = useTransform(btnIn, (a) => U(16 * (1 - a)))
  const lineOut = useJ(P, (p) => ph(1300, 1400)(p), 0)
  const lineOp = useTransform(lineOut, (t) => 1 - t), lineLift = useTransform(lineOut, (t) => U(-40 * t))
  const btnOp = useTransform([btnIn, lineOp] as MotionValue<number>[], ([a, b]: number[]) => a * b), btnPe2 = useTransform(btnOp, (o) => (o > 0.3 ? 'auto' : 'none'))
  const headIn = useJ(P, (p) => ph(1330, 1450)(p), 1)
  // the scroll cue stays through the opening and leaves as the deck's heading arrives
  const scrollCue = useJ(P, (p) => 1 - ph(LINE_AT + 60, LINE_AT + 200)(p), 0), cuePe = useTransform(scrollCue, (o) => (o > 0.3 ? 'auto' : 'none'))
  const headL = useTransform(headIn, (t) => U(520 * (1 - t))), headR = useTransform(headIn, (t) => U(-520 * (1 - t)))

  return (
    <div className="w-full overflow-x-clip bg-pale">
    <div ref={root} id="journey-root" className="landing relative mx-auto" style={{ width: 'min(100%, 213vh)', height: u(PAGE_H + (rich ? HOLD_TOTAL + HERO_L + FREEZE_TOTAL : 0)), ['--u' as string]: 'calc(min(100vw, 213vh) / 1920)' }}>
      {/* its own layer: during a hold the whole canvas is carried down against the scroll, so it is moved, not repainted */}
      <motion.div ref={layer} className="absolute left-0 top-0 w-full" style={{ height: u(PAGE_H), willChange: 'transform' }}>
      {/* ---------- backgrounds (below the 3D orb) ---------- */}
      <A z={false} y={4260} h={2630} w={1920} className="rounded-t-[40px] bg-ink" style={{ left: 'calc((100% - 100vw) / 2)', width: '100vw', borderTopLeftRadius: u(40), borderTopRightRadius: u(40) }} />
      <FooterFx />
      <img alt="" src={IMG.diffBg} className="absolute max-w-none" style={{ left: 'calc((100% - 100vw) / 2)', width: '100vw', top: u(499), height: u(1693) }} />
      <A z={false} y={4} w={1920} h={1791} style={{ left: 'calc((100% - 100vw) / 2)', width: '100vw', backgroundImage: 'linear-gradient(180deg, rgb(0,0,0) 57.733%, rgb(16,10,29) 66.3%, rgb(24,15,43) 76.132%, rgba(31,19,56,.84) 82.324%, rgba(36,22,64,.33) 88.16%)' }} />
      {/* the bowl: stretches downward and becomes the orbit (see Live.tsx / journey.ts) */}
      <Surface P={P} H={H} />

      {/* ---------- hero ---------- */}
      {heroGo && (<>
      <motion.div className="absolute inset-0" style={{ opacity: heroOp, y: heroY, scale: heroScale, transformOrigin: `${u(960)} ${u(300)}`, pointerEvents: heroPe }}>
      <A x={160} y={232} w={1600} reveal delay={0.08} className="text-center">
        <h1 className="!font-sans font-bold !tracking-[-0.01em] !text-white" style={{ fontSize: fs(80, 38), lineHeight: 1.3 }}>
          <span className="block">Build your <span className="bg-clip-text !text-transparent" style={{ backgroundImage: 'linear-gradient(90deg, #c9b6f2 0%, #a98ddd 55%, #8f6fd8 100%)' }}>Global Capability Centre</span></span>
          <span className="block">right the first time.</span>
        </h1>
      </A>
      <A x={420} y={466} w={1080} className="text-center font-body font-normal text-white/90" style={{ fontSize: fs(21), lineHeight: 1.45 }} reveal delay={0.25}>
        A launch is a milestone. A centre that keeps delivering business value is the outcome. Finism designs it around your operating objectives and stays accountable from first decision to scale.
      </A>
      <A x={0} y={587} w={1920} h={53} reveal delay={0.35}>
        <div className="flex h-full items-center justify-center" style={{ gap: u(16) }}>
          <PillBtn to="/plan-your-gcc/readiness-check" label="Plan a new GCC" fill="bg-white" labelColor="#3b1f70" arrow={IMG.arrowInk} />
          <PillBtn to="/plan-your-gcc/strategy-session" label="Optimise an existing centre" fill="border border-solid border-white/45 bg-white/[.08]" labelColor="#fff" arrow={IMG.arrowWhite} />
        </div>
      </A>
      </motion.div>
      {/* the four problems around the ball, each with a cursor pointing at it */}
      <Chip P={P} cx={455} cy={375} w={268} rot={3} text="Fragmented delivery" show={tagOn[0]} lift={tagUp[0]} dot={IMG.chipDotA} depth={90} i={0} arrow={[640, 380]} />
      <Chip P={P} cx={1440} cy={272} w={279} rot={-10} text="Unclear accountability" show={tagOn[1]} lift={tagUp[1]} dot={IMG.chipDotB} depth={70} i={1} arrow={[1258, 318]} />
      <Chip P={P} cx={1340} cy={812} w={227} rot={7} text="Difficulty scaling" show={tagOn[2]} lift={tagUp[2]} dot={IMG.chipDotB} depth={110} i={2} arrow={[1180, 772]} />
      <Chip P={P} cx={440} cy={745} w={392} rot={-8} text="Not delivering what was planned" show={tagOn[3]} lift={tagUp[3]} dot={IMG.chipDotA} depth={100} i={3} arrow={[712, 700]} />
      {rich ? (
        // a headline in its own right, where the hero's stood
        // in the middle of the ball
        <A x={560} y={BALL.cy - 92} w={800} className="text-center">
          <motion.h2 className="!font-sans font-bold !tracking-[-0.01em] !text-white" style={{ opacity: labelOp, y: chY, willChange: 'transform, opacity', fontSize: fs(80, 36), lineHeight: 1.18 }}>
            <span className="block">The challenges</span>
            <span className="block !text-[#a98ddd]">we solve.</span>
          </motion.h2>
        </A>
      ) : (
        <A x={0} y={630} w={1920}>
          <div className="flex items-center justify-center font-body font-medium uppercase text-[#cdb8ff]" style={{ fontSize: fs(26, 15), letterSpacing: '0.18em', gap: u(22) }}>
            <span className="h-px bg-[#cdb8ff]/55" style={{ width: u(70) }} />The challenges we solve<span className="h-px bg-[#cdb8ff]/55" style={{ width: u(70) }} />
          </div>
        </A>
      )}
      </>)}

      {/* ---------- the closing line, letter by letter, and its button ---------- */}
      <motion.div className="pointer-events-none absolute inset-0" style={{ opacity: lineOp, y: lineLift, zIndex: 3 }}>
      <A x={160} y={1010} w={1600}>
        <p aria-label={`${LINE[0]} ${LINE[1]}`} className="relative text-center font-sans font-bold" style={{ fontSize: fs(80, 32), lineHeight: 1.18, letterSpacing: '-0.01em' }}>
          {(() => {
            let c = 0
            return WORDS.map((ws, k) => (
              <span key={k} aria-hidden className="block">
                {ws.map((w, j) => (
                  <span key={j} className="inline-block whitespace-nowrap" style={{ marginRight: j < ws.length - 1 ? '0.28em' : 0 }}>
                    {[...w].map((ch, m) => { const y = chars[c++]; return <span key={m} className="inline-block overflow-hidden align-bottom" style={{ paddingBottom: '0.12em', marginBottom: '-0.12em' }}><motion.span className={`inline-block ${k === 1 && j > 0 ? 'text-[#a98ddd]' : 'text-white'}`} style={{ y }}>{ch}</motion.span></span> })}
                  </span>
                ))}
              </span>
            ))
          })()}
        </p>
      </A>
      </motion.div>
      {/* and its next step: why Finism */}
      <motion.div className="absolute inset-0" style={{ opacity: btnOp, y: btnY, pointerEvents: btnPe2, zIndex: 3 }}>
        <A x={0} y={1236} w={1920} h={53}>
          <div className="flex h-full items-center justify-center">
            <PillBtn to="/why-finism" label="Why Finism" fill="bg-white" labelColor="#3b1f70" arrow={IMG.arrowInk} />
          </div>
        </A>
      </motion.div>
      {/* the section's heading: its two halves slide out from where the line was */}
      <motion.div className="pointer-events-none absolute inset-0" style={{ opacity: headIn }}>
      <A x={182} y={1542} w={276}><motion.h2 className="whitespace-nowrap !font-sans font-medium !tracking-normal !text-white" style={{ x: headL, fontSize: fs(48, 30), lineHeight: 1.264 }}>What makes</motion.h2></A>
      <A x={1423} y={1542} w={350}><motion.p className="whitespace-nowrap font-sans font-medium !text-white" style={{ x: headR, fontSize: fs(48, 30), lineHeight: 1.264 }}>Finism different?</motion.p></A>
      </motion.div>
      <CoreCircle P={P} />
      <Deck P={P} items={deck} />

      {/* ---------- why companies build a GCC ---------- */}
      <A x={622} y={2289} w={676} reveal className="text-center">
        <h2 className="!font-sans font-medium !tracking-normal" style={{ fontSize: fs(48, 30), lineHeight: 1.264 }}>
          <span className="!text-black">Why companies build a GCC, </span><br /><span className="!text-deep">and what they must get right</span>
        </h2>
      </A>
      <A x={511} y={2426} w={898} reveal className="text-center font-body font-normal text-muted" style={{ fontSize: fs(20), lineHeight: 'normal' }}>
        Five questions every leadership team asks. We connect each to what happens at setup, stabilisation and scale.
      </A>
      <A x={0} y={2414.5} w={1920} h={820} className="overflow-hidden" style={{ left: 'calc((100% - 100vw) / 2)', width: '100vw' }}>
        <RowShift P={P}>
          <div className="flex h-full w-max items-center" style={{ paddingLeft: `calc(${u(200)} + (100vw - min(100vw, 213vh)) / 2)`, paddingRight: u(200), gap: u(20) }}>
            {questions.map((q, i) => <QCard key={q.label} q={q} index={i} active={active === i} />)}
          </div>
        </RowShift>
      </A>

      {/* ---------- where are you on the journey ---------- */}
      <A x={752} y={3305} w={417} reveal className="text-center">
        <h2 className="!font-sans font-medium !tracking-normal" style={{ fontSize: fs(42, 28), lineHeight: 1.12 }}>
          <span className="!text-black">Where are you on </span><br /><span className="!text-deep">the journey?</span>
        </h2>
      </A>
      <JourneyScene P={P} />

      {/* ---------- why India ---------- */}
      <IndiaScene P={P} />
      <ScaleScene P={P} />
      <A z={false} x={0} y={6140} w={1921} h={1} style={{ left: 'calc((100% - 100vw) / 2)', width: '100vw' }}><img alt="" src={IMG.divider} className="w-full max-w-none" /></A>
      <A x={200} y={6238} w={1115} reveal><h2 className="!font-sans font-medium !tracking-normal" style={{ fontSize: fs(50, 30), lineHeight: 'normal' }}><span className="!text-white">Ready to build a centre that</span> <br /><span className="!text-[#b9a2ec]">keeps delivering?</span></h2></A>
      <A x={200} y={6392} h={53} reveal>
        <div className="flex h-full items-center" style={{ gap: u(16) }}>
          <PillBtn to="/plan-your-gcc/readiness-check" label="Readiness Check" fill="bg-[#ffd166]" labelColor="#241640" arrow={IMG.arrowDark} />
          <PillBtn to="/plan-your-gcc/business-case" label="Business Case" fill="border border-solid border-white/70" labelColor="#fff" arrow={IMG.arrowWhite} />
          <PillBtn to="/plan-your-gcc/strategy-session" label="Strategy Session" fill="border border-solid border-white/70" labelColor="#fff" arrow={IMG.arrowWhite} />
        </div>
      </A>

      {/* footer: site map (Figma "Group 27") */}
      {SITEMAP.map((col, ci) => (
        <A key={col.h} x={200 + ci * 270} y={6549} reveal delay={ci * 0.06}>
          <p className="whitespace-nowrap font-sans font-medium uppercase text-muted" style={{ fontSize: fs(24, 14), lineHeight: 'normal' }}>{col.h}</p>
          {col.links.map(([l, to], li) => (
            <Link key={l} to={to} className="absolute whitespace-nowrap font-body font-medium text-white transition-colors hover:text-[#ffd166]" style={{ top: u(61 + li * 42), fontSize: fs(16, 11), lineHeight: 'normal' }}>{l}</Link>
          ))}
        </A>
      ))}
      {/* wordmark + line (Figma "Group 28") */}
      <A x={1503} y={6583} w={217} h={60}><img alt="Finism" src={IMG.logoBig} className="h-full w-full max-w-none" /><WordmarkSheen src={IMG.logoBig} /></A>
      <div id="dot-end" aria-hidden className="pointer-events-none absolute rounded-full" style={{ left: u(1503), top: u(6583 + 44.4), width: u(14.85), height: u(14.95), background: rich ? undefined : 'linear-gradient(135deg,#3b1f70,#6d3fc0 70%,#a98ddd)' }} />
      <A x={1404} y={6673} w={316} reveal className="whitespace-nowrap text-right font-body font-normal text-[#d4d4d4]" style={{ fontSize: fs(24, 14), lineHeight: u(40) }}>Made to build. Made to last.</A>
      <A z={false} x={0} y={6811} w={1921} h={1} style={{ left: 'calc((100% - 100vw) / 2)', width: '100vw' }}><img alt="" src={IMG.divider} className="w-full max-w-none" /></A>
      <A x={200} y={6831} className="whitespace-nowrap font-body font-normal text-[#d4d4d4]" style={{ fontSize: fs(12, 9), lineHeight: u(40) }}>
        Finism Solutions Pvt Ltd • <Link to="/contact" className="underline-offset-4 transition-colors hover:text-[#ffd166] hover:underline">Contact us</Link> © 2026
      </A>
      <A x={1490} y={6210} w={230} h={230} reveal><PlanBadge /></A>
      </motion.div>
      <OrbBead P={P} />
      {/* scroll down: a small round arrow at the foot of the screen through the opening (hero, ball, closing line); a click
          moves one step on */}
      {rich && (
        <motion.button type="button" aria-label="Scroll down" onClick={() => window.dispatchEvent(new WheelEvent('wheel', { deltaY: 120, bubbles: true, cancelable: true }))}
          className="fixed left-1/2 z-[48] grid -translate-x-1/2 place-items-center rounded-full border border-solid border-white/45 text-white transition-colors hover:bg-white/10"
          style={{ bottom: u(22), width: u(42), height: u(42), opacity: scrollCue, pointerEvents: cuePe }}>
          <motion.svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" style={{ width: '50%', height: '50%' }}
            animate={{ y: [0, 3, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}><path d="M12 4v16M5 13l7 7 7-7" /></motion.svg>
        </motion.button>
      )}
    </div>
    </div>
  )
}
