import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { animate, motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react'
import Magnetic from '../../components/Magnetic'
import { rich } from '../../components/rich'
import { A as IMG } from './assets'
import { A, u, fs, FIG_SHADOW, useUnit } from './u'
import { deck, questions } from './copy'
import { Deck, HOLD_TOTAL, CoreCircle, RowShift, Surface, useCanvasShift, useJ, useP, useScanState, useViewSync } from './Live'
import { PAGE_H, orbs, surface, view } from './journey'
import { FooterFx, IndiaScene, JourneyScene, WordmarkSheen } from './Scenes'
import ScaleScene from './ScaleScene'

// Desktop landing, built on the Figma's 1920 x 6090 canvas (+800 for the scale scene) (see u.tsx). Anchors for the 3D orb:
//   #orb-hero  the giant sphere (its lower arc glows in the hero)    #orb-core  the finism circle in "What makes Finism different"
//   #dot-end   the dot of the big finism logo in the footer, where the orb finally docks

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
function Chip({ cx, cy, w, rot, text, dot, depth, P, i = 0 }: { cx: number; cy: number; w: number; rot: number; text: string; dot: string; depth: number; P: MotionValue<number>; i?: number }) {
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
  const glassOp = useTransform([o, enter] as MotionValue<number>[], ([a, b]: number[]) => a * b)
  return (
    <A x={cx - w / 2} y={cy - 27.5} w={w} h={55} style={nudge}>
      <motion.div className="h-full w-full" initial={rich ? { scale: 0.94, y: 14 } : false}
        animate={rich ? { scale: 1, y: [14, 0, -10, 0], x: [0, i % 2 ? 5 : -5, 0] } : undefined}
        transition={{ scale: { delay: 0.6 + i * 0.12, duration: 1.1, ease: [0.22, 1, 0.36, 1] }, y: { duration: 5.2 + i * 0.7, times: [0, 0.2, 0.6, 1], repeat: Infinity, repeatType: 'loop', ease: 'easeInOut', delay: 0.6 + i * 0.12 }, x: { duration: 5.6 + i * 0.5, repeat: Infinity, ease: 'easeInOut', delay: 1.4 + i * 0.3 } }}>
      <div className="flex h-full w-full items-center justify-center">
      <motion.div style={{ x, y, opacity: glassOp, rotate: rot, boxShadow: chipShadow, borderRadius: u(34.5), paddingLeft: u(26), paddingRight: u(26), gap: u(12) }} className={`${glass} inline-flex h-full shrink-0 items-center`}>
        <img alt="" src={dot} style={{ width: u(9), height: u(9) }} />
        <span className="whitespace-nowrap font-body font-normal text-white" style={{ fontSize: fs(20) }}>{text}</span>
      </motion.div>
      </div>
      </motion.div>
    </A>
  )
}

export const SITEMAP = [
  { h: 'Solutions', links: [['Services', '/solutions/services'], ['Operating Models', '/solutions/operating-models'], ['Who We Help', '/solutions/who-we-help']] },
  { h: 'Why GCC?', links: [['Why a GCC?', '/why-gcc'], ['Why India?', '/why-gcc/why-india']] },
  { h: 'Why Finism?', links: [['Why Finism?', '/why-finism']] },
  { h: 'Insights', links: [['Guides', '/insights'], ['FAQ', '/insights/faq'], ['Research and events', '/insights/research']] },
] as const
// the closing call to action as a seal: a gold core with an arrow, ringed by slowly turning type; speeds up on hover
const RING_TEXT = '\u00a0PLAN YOUR GCC RIGHT THE FIRST TIME\u00a0\u00a0\u2022\u00a0'
// core: optional size of the gold centre as a share of the badge (phones); desktop keeps its design-unit size
export function PlanBadge({ core }: { core?: string } = {}) {
  return (
    <Magnetic className="h-full w-full">
      <Link to="/plan-your-gcc" aria-label="Plan Your GCC" className="group relative block h-full w-full">
        <motion.svg viewBox="0 0 140 140" className="absolute inset-0 h-full w-full overflow-visible" animate={rich ? { rotate: 360 } : undefined} transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}>
          <defs><path id="plan-ring" d="M70,70 m-56,0 a56,56 0 1,1 112,0 a56,56 0 1,1 -112,0" /></defs>
          <text className="fill-white/80 font-sans font-bold uppercase transition-[fill] duration-300 group-hover:fill-[#ffd166]" style={{ fontSize: 10.2, letterSpacing: 2.6 }}>
            <textPath href="#plan-ring" textLength={348} lengthAdjust="spacing">{RING_TEXT}</textPath>
          </text>
        </motion.svg>
        <span className="absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#ffd166] shadow-[0_0_0_0_rgba(255,209,102,.5)] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110 group-hover:shadow-[0_0_0_10px_rgba(255,209,102,.12),0_12px_40px_rgba(255,209,102,.45)]" style={{ width: core ?? u(112), height: core ?? u(112) }}>
          <img alt="" src={IMG.arrowDark} className="transition-transform duration-500 group-hover:rotate-45" style={{ width: core ? '34%' : u(38), height: core ? '34%' : u(38) }} />
        </span>
      </Link>
    </Magnetic>
  )
}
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
        <img alt="" src={band} loading="lazy" className="h-full w-full max-w-none object-cover transition-transform duration-[900ms] ease-out" style={{ objectPosition: pos, transform: active ? 'scale(1.08) translateY(-3%)' : 'none' }} />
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
  const shift = useCanvasShift()

  return (
    <div className="w-full overflow-x-clip bg-pale">
    <div ref={root} id="journey-root" className="landing relative mx-auto" style={{ width: 'min(100%, 213vh)', height: u(PAGE_H + (rich ? HOLD_TOTAL : 0)), ['--u' as string]: 'calc(min(100vw, 213vh) / 1920)' }}>
      <motion.div className="absolute left-0 top-0 w-full" style={{ y: shift, height: u(PAGE_H) }}>
      {/* ---------- backgrounds (below the 3D orb) ---------- */}
      <A z={false} y={4260} h={2630} w={1920} className="rounded-t-[40px] bg-ink" style={{ left: 'calc((100% - 100vw) / 2)', width: '100vw', borderTopLeftRadius: u(40), borderTopRightRadius: u(40) }} />
      <FooterFx />
      <img alt="" src={IMG.diffBg} className="absolute max-w-none" style={{ left: 'calc((100% - 100vw) / 2)', width: '100vw', top: u(499), height: u(1693) }} />
      <A z={false} y={4} w={1920} h={1791} style={{ left: 'calc((100% - 100vw) / 2)', width: '100vw', backgroundImage: 'linear-gradient(180deg, rgb(0,0,0) 57.733%, rgb(16,10,29) 66.3%, rgb(24,15,43) 76.132%, rgba(31,19,56,.84) 82.324%, rgba(36,22,64,.33) 88.16%)' }} />
      {/* the bowl: stretches downward and becomes the orbit (see Live.tsx / journey.ts) */}
      <Surface P={P} />

      {/* ---------- hero ---------- */}
      {heroGo && (<>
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
      <Chip P={P} cx={336.07} cy={694.68} w={268} rot={-5.7} text="Fragmented delivery" dot={IMG.chipDotA} depth={90} i={0} />
      <Chip P={P} cx={1632.5} cy={674.5} w={279} rot={-1.05} text="Unclear accountability" dot={IMG.chipDotB} depth={70} i={1} />
      <Chip P={P} cx={1326.5} cy={827.5} w={227} rot={7.07} text="Difficulty scaling" dot={IMG.chipDotB} depth={110} i={2} />
      <Chip P={P} cx={594} cy={827.5} w={392} rot={-7.07} text="Not delivering what was planned" dot={IMG.chipDotA} depth={100} i={3} />

      </>)}

      {/* ---------- what makes Finism different ---------- */}
      <A x={182} y={1542} w={276} reveal><h2 className="whitespace-nowrap !font-sans font-medium !tracking-normal !text-white" style={{ fontSize: fs(48, 30), lineHeight: 1.264 }}>What makes</h2></A>
      <A x={1423} y={1542} w={350} reveal delay={0.1}><p className="whitespace-nowrap font-sans font-medium !text-white" style={{ fontSize: fs(48, 30), lineHeight: 1.264 }}>Finism different?</p></A>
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
        <h2 className="!font-sans font-medium !tracking-normal" style={{ fontSize: fs(50, 32), lineHeight: 'normal' }}>
          <span className="!text-black">Where are you on </span><br /><span className="!text-deep">the journey?</span>
        </h2>
      </A>
      <JourneyScene P={P} />

      {/* ---------- why India ---------- */}
      <IndiaScene P={P} />
      <ScaleScene P={P} />
      <A z={false} x={0} y={6140} w={1921} h={1} style={{ left: 'calc((100% - 100vw) / 2)', width: '100vw' }}><img alt="" src={IMG.divider} className="w-full max-w-none" /></A>
      <A x={200} y={6238} w={1115} reveal><h2 className="!font-sans font-medium !tracking-normal" style={{ fontSize: fs(50, 30), lineHeight: 'normal' }}><span className="bg-clip-text !text-transparent" style={{ backgroundImage: 'linear-gradient(90deg, #f9f8f5 0%, #f9f8f5 45%, #cdb8ff 80%, #ffd166 100%)' }}>Ready to build a centre that <br />keeps delivering?</span></h2></A>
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
        Finism Solutions Pvt Ltd • <a href="mailto:contact@finismsolutions.com" className="underline-offset-4 transition-colors hover:text-[#ffd166] hover:underline">contact@finismsolutions.com</a> © 2026
      </A>
      <A x={1490} y={6210} w={230} h={230} reveal><PlanBadge /></A>
      </motion.div>
    </div>
    </div>
  )
}
