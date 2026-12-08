import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { animate, motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react'
import Magnetic from '../../components/Magnetic'
import { rich } from '../../components/rich'
import { loaded } from '../../components/shimmer'
import { A as IMG } from './assets'
import { A, u, fs, FIG_SHADOW, useUnit } from './u'
import { deck, questions } from './copy'
import { Deck, HOLD_TOTAL, CoreCircle, OrbBead, RowShift, Surface, useHeldLayer, useHero, useJ, useP, useScanState, useViewSync } from './Live'
import { FREEZE_TOTAL, HANDOFF, HERO_L, PAGE_H, orbs, surface, view } from './journey'
import { FooterFx, IndiaScene, JourneyScene, WordmarkSheen } from './Scenes'
import ScaleScene from './ScaleScene'

// Desktop landing, built on the Figma's 1920 x 6090 canvas (+800 for the scale scene) (see u.tsx). Anchors for the 3D orb:
//   #orb-hero  the giant sphere (its lower arc glows in the hero)    #orb-core  the finism circle in "What makes Finism different"
//   #dot-end   the dot of the big finism logo in the footer, where the orb finally docks

const INTRO_Y = 1478 // the cards' intro: centred where card 01 will be (CORE), which takes over from it (HANDOFF)
const U = (n: number) => `${n * view.u}px` // design units -> px, for values computed per frame
const glass = 'backdrop-blur-[8.7px] bg-[rgba(109,63,192,.4)] border-[1.5px] border-solid border-white/[.38]'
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
function Chip({ cx, cy, w, rot, text, dot, depth, P, show, lift, i = 0 }: { cx: number; cy: number; w: number; rot: number; text: string; dot: string; depth: number; P: MotionValue<number>; show: MotionValue<number>; lift: MotionValue<string>; i?: number }) {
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
  return (
    <A x={cx - w / 2} y={cy - 27.5} w={w} h={55} style={nudge}>
      {/* entrance (once) and float (forever) are separate layers: a looping keyframe list that starts at the entrance
          offset would snap back to it every cycle (the old jerk). The float starts and ends at 0, so it loops seamlessly. */}
      <motion.div className="h-full w-full" initial={rich ? { scale: 0.94, y: 14 } : false} animate={rich ? { scale: 1, y: 0 } : undefined}
        transition={{ delay: 0.6 + i * 0.12, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}>
      <motion.div className="h-full w-full"
        animate={rich ? { y: [0, -10, 0], x: [0, i % 2 ? 5 : -5, 0] } : undefined}
        transition={{ y: { duration: 5.2 + i * 0.7, repeat: Infinity, ease: 'easeInOut', delay: 1.7 + i * 0.12 }, x: { duration: 5.6 + i * 0.5, repeat: Infinity, ease: 'easeInOut', delay: 1.7 + i * 0.3 } }}>
      <motion.div className="flex h-full w-full items-center justify-center" style={{ y: lift }}>
      <motion.div style={{ x, y, opacity: glassOp, rotate: rot, boxShadow: chipShadow, borderRadius: u(34.5), paddingLeft: u(26), paddingRight: u(26), gap: u(12) }} className={`${glass} inline-flex h-full shrink-0 items-center`}>
        <img alt="" src={dot} style={{ width: u(9), height: u(9) }} />
        <span className="whitespace-nowrap font-body font-normal text-white" style={{ fontSize: fs(20) }}>{text}</span>
      </motion.div>
      </motion.div>
      </motion.div>
      </motion.div>
    </A>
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
  //   1. the promise: the headline, its paragraph and the two buttons (on load)
  //   2. the problem: they lift away; "The challenges we solve" and the four tags rise in and hold, then the page moves on
  //   3. the answer: the closing line and the two buttons are the intro to "What makes Finism different", sitting above
  //      its cards and giving way to them as the deck arrives
  const H = useHero()
  const ph = (a: number, b: number) => (t: number) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
  const R = (f: (t: number) => number) => useTransform(H, (t) => (rich ? f(t) : 0)) // eslint-disable-line react-hooks/rules-of-hooks
  const e1 = R(ph(0.05, 0.25)), in2 = R(ph(0.28, 0.52))
  const heroOp = useTransform(e1, (t) => 1 - t), heroY = useTransform(e1, (t) => U(-70 * t)), heroScale = useTransform(e1, (t) => 1 - 0.05 * t)
  const tagsOn = useTransform(in2, (a) => (rich ? a : 1))
  // the label leaves with its tags once the page moves on (they ride the sinking bowl; it would otherwise slide off alone)
  const labelOut = useJ(P, (p) => 1 - Math.min(1, Math.max(0, (p - view.vhd / 2 - 40) / 160)), 1)
  const labelOp = useTransform([tagsOn, labelOut] as MotionValue<number>[], ([a, b]: number[]) => a * b)
  const tagsLift = useTransform(in2, (a) => U(rich ? 50 * (1 - a) : 0))
  const btnPe = useTransform(heroOp, (o) => (o > 0.2 ? 'auto' : 'none'))
  // the intro to the cards: shrinks away as card 01 appears in its place
  const introOut = useJ(P, (p) => ph(HANDOFF[0], HANDOFF[1])(p), 0)
  const introOp = useTransform(introOut, (t) => 1 - t), introScale = useTransform(introOut, (t) => 1 - 0.1 * t)
  const introPe = useTransform(introOp, (o) => (o > 0.2 ? 'auto' : 'none'))
  // the section's heading arrives with card 01, after the intro has gone
  const headIn = useJ(P, (p) => ph(HANDOFF[1], HANDOFF[2])(p), 1), headY = useTransform(headIn, (t) => U(24 * (1 - t)))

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
      <Surface P={P} />

      {/* ---------- hero ---------- */}
      {heroGo && (<>
      <motion.div className="absolute inset-0" style={{ opacity: heroOp, y: heroY, scale: heroScale, transformOrigin: `${u(960)} ${u(300)}`, pointerEvents: btnPe }}>
      <A x={260} y={222} w={1400} reveal delay={0.08} className="text-center">
        <h1 className="!font-sans font-bold !tracking-[-0.015em]" style={{ fontSize: fs(66, 38), lineHeight: 1.1 }}>
          <span className="block bg-clip-text !text-transparent" style={{ backgroundImage: 'linear-gradient(90deg, #d9cdf3 0%, #ffffff 50%, #ece6fa 100%)' }}>Build your Global Capability Centre,</span>
          <span className="block bg-clip-text !text-transparent" style={{ backgroundImage: 'linear-gradient(90deg, #b7a2e0 0%, #d6caf1 60%, #c4b2ea 100%)' }}>right the first time.</span>
        </h1>
      </A>
      <A x={420} y={404} w={1080} className="text-center font-body font-normal text-white/90" style={{ fontSize: fs(21), lineHeight: 1.45 }} reveal delay={0.25}>
        A launch is a milestone. A centre that keeps delivering business value is the outcome. Finism designs it around your operating objectives and stays accountable from first decision to scale.
      </A>
      <A x={0} y={536} w={1920} h={53} reveal delay={0.35}>
        <div className="flex h-full items-center justify-center" style={{ gap: u(16) }}>
          <PillBtn to="/plan-your-gcc/readiness-check" label="Plan a new GCC" fill="bg-white" labelColor="#3b1f70" arrow={IMG.arrowInk} />
          <PillBtn to="/plan-your-gcc/strategy-session" label="Optimise an existing centre" fill="border border-solid border-white/45 bg-white/[.08]" labelColor="#fff" arrow={IMG.arrowWhite} />
        </div>
      </A>
      </motion.div>
      <Chip P={P} cx={336.07} cy={694.68} w={268} rot={-5.7} text="Fragmented delivery" show={tagsOn} lift={tagsLift} dot={IMG.chipDotA} depth={90} i={0} />
      <Chip P={P} cx={1632.5} cy={674.5} w={279} rot={-1.05} text="Unclear accountability" show={tagsOn} lift={tagsLift} dot={IMG.chipDotB} depth={70} i={1} />
      <Chip P={P} cx={1326.5} cy={827.5} w={227} rot={7.07} text="Difficulty scaling" show={tagsOn} lift={tagsLift} dot={IMG.chipDotB} depth={110} i={2} />
      <Chip P={P} cx={594} cy={827.5} w={392} rot={-7.07} text="Not delivering what was planned" show={tagsOn} lift={tagsLift} dot={IMG.chipDotA} depth={100} i={3} />
      <A x={0} y={rich ? 390 : 630} w={1920}>
        <motion.div className="flex items-center justify-center font-body font-medium uppercase text-[#cdb8ff]" style={{ opacity: labelOp, y: tagsLift, willChange: 'transform, opacity', fontSize: fs(26, 15), letterSpacing: '0.18em', gap: u(22) }}>
          <span className="h-px bg-[#cdb8ff]/55" style={{ width: u(70) }} />The challenges we solve<span className="h-px bg-[#cdb8ff]/55" style={{ width: u(70) }} />
        </motion.div>
      </A>
      </>)}

      {/* ---------- what makes Finism different: its intro, then the cards ---------- */}
      <motion.div className="absolute inset-0" style={{ opacity: introOp, scale: introScale, transformOrigin: `${u(960)} ${u(1572)}`, pointerEvents: introPe, zIndex: 3 }}>
      <A x={480} y={INTRO_Y} w={960} reveal>
        <div className="relative text-center font-sans font-medium" style={{ fontSize: fs(36, 22), lineHeight: 1.25 }}>
          <span className="block bg-clip-text !text-transparent" style={{ backgroundImage: 'linear-gradient(90deg, #ffffff 0%, #ece6fa 45%, #cdb8ff 100%)' }}>Building new or already running a centre,<br />we help it keep delivering.</span>
          <span aria-hidden className="absolute left-1/2 block h-[2px] w-[26%] -translate-x-1/2 rounded-full bg-gradient-to-r from-transparent via-[#ffd166] to-transparent" style={{ bottom: '-0.7em' }} />
        </div>
      </A>
      <A x={0} y={INTRO_Y + 150} w={1920} h={53} reveal delay={0.15}>
        <div className="flex h-full items-center justify-center" style={{ gap: u(16) }}>
          <PillBtn to="/plan-your-gcc/readiness-check" label="Plan a new GCC" fill="bg-white" labelColor="#3b1f70" arrow={IMG.arrowInk} />
          <PillBtn to="/plan-your-gcc/strategy-session" label="Optimise an existing centre" fill="border border-solid border-white/45 bg-white/[.08]" labelColor="#fff" arrow={IMG.arrowWhite} />
        </div>
      </A>
      </motion.div>
      <motion.div className="pointer-events-none absolute inset-0" style={{ opacity: headIn, y: headY }}>
      <A x={182} y={1542} w={276}><h2 className="whitespace-nowrap !font-sans font-medium !tracking-normal !text-white" style={{ fontSize: fs(48, 30), lineHeight: 1.264 }}>What makes</h2></A>
      <A x={1423} y={1542} w={350}><p className="whitespace-nowrap font-sans font-medium !text-white" style={{ fontSize: fs(48, 30), lineHeight: 1.264 }}>Finism different?</p></A>
      </motion.div>
      <CoreCircle P={P} />
      <Deck P={P} items={deck} handoff />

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
    </div>
    </div>
  )
}
