import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import Magnetic from '../../components/Magnetic'
import { rich } from '../../components/rich'
import ScrollDot from '../../components/ScrollDot'
import { INTRO_DELAY } from '../../components/Splash'
import { loaded } from '../../components/shimmer'
import { A as IMG } from './assets'
import { A, u, fs, FIG_SHADOW, useUnit } from './u'
import { deck, questions } from './copy'
import { HOLD_TOTAL, RowShift, useHeldLayer, useP, useScanState, useViewSync } from './Live'
import { FREEZE_TOTAL, HERO_L, PAGE_H } from './journey'
import { FooterFx, IndiaScene, JourneyScene, WordmarkSheen } from './Scenes'
import ScaleScene from './ScaleScene'

// Desktop landing, built on the Figma's 1920 x 6090 canvas (+800 for the scale scene) (see u.tsx). Anchors for the 3D orb:
//   the Eclipse (components/Eclipse) opens the page    #orb-core  the finism circle in "What makes Finism different"
//   #dot-end   the dot of the big finism logo in the footer, where the orb finally docks


// the fourth card's wave (Figma "Group 205")
import diff04 from '../../assets/landing/diff-04.webp'
// What makes Finism different: the Figma's 2 x 2 (wide, narrow / narrow, wide), each card its own colour
const DIFF = [
  { ...deck[0], x: 200, y: 1163, w: 914, bg: 'linear-gradient(113deg, #3b1f70 9%, #6d3fc0 58%, #a98ddd 100%)', ink: '#ffffff', num: 'rgba(255,255,255,.28)' },
  { ...deck[2], x: 1134, y: 1163, w: 584, bg: '#ebe8f6', border: '1.5px solid rgba(169,141,221,.7)', ink: '#726887', num: 'rgba(114,104,135,.3)' },
  { ...deck[1], x: 200, y: 1583, w: 584, bg: '#fdf5e1', border: '1.5px solid rgba(255,209,102,.45)', ink: '#726887', num: 'rgba(114,104,135,.28)' },
  { ...deck[3], x: 804, y: 1583, w: 914, bg: `#141032 url(${diff04}) center / cover no-repeat`, ink: '#ffffff', num: 'rgba(255,255,255,.25)' },
] as { t: string; d: string; x: number; y: number; w: number; bg: string; border?: string; ink: string; num: string }[]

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

  return (
    <div className="w-full overflow-x-clip bg-pale">
    <div ref={root} id="journey-root" className="landing relative mx-auto" style={{ width: 'min(100%, 213vh)', height: u(PAGE_H + (rich ? HOLD_TOTAL + HERO_L + FREEZE_TOTAL : 0)), ['--u' as string]: 'calc(min(100vw, 213vh) / 1920)' }}>
      {/* its own layer: during a hold the whole canvas is carried down against the scroll, so it is moved, not repainted */}
      <motion.div ref={layer} className="absolute left-0 top-0 w-full" style={{ height: u(PAGE_H), willChange: 'transform' }}>
      {/* ---------- backgrounds (below the 3D orb) ---------- */}
      <A z={false} y={4260} h={2630} w={1920} className="rounded-t-[40px] bg-ink" style={{ left: 'calc((100% - 100vw) / 2)', width: '100vw', borderTopLeftRadius: u(40), borderTopRightRadius: u(40) }} />
      <FooterFx />
      {/* ---------- the opening (Figma "Homel_transition"): deep violet fading to near black, a faint grid ---------- */}
      <A z={false} y={0} w={1920} h={932} style={{ left: 'calc((100% - 100vw) / 2)', width: '100vw', background: 'linear-gradient(180deg, #4a2c82 0%, #34205f 26%, #170d2b 58%, #07040d 73%, #150c28 88%, #2a1a4f 100%)' }}>
        <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(205,184,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(205,184,255,.07) 1px, transparent 1px)', backgroundSize: `${u(58)} ${u(58)}`, WebkitMaskImage: 'radial-gradient(60% 55% at 50% 35%, #000 20%, transparent 75%)', maskImage: 'radial-gradient(60% 55% at 50% 35%, #000 20%, transparent 75%)' }} />
      </A>
      {heroGo && (<>
      <A x={160} y={262} w={1600} reveal delay={INTRO_DELAY + 0.1} className="text-center">
        <h1 className="!font-sans font-bold !tracking-[-0.01em] !text-white" style={{ fontSize: fs(80, 38), lineHeight: 1.3 }}>
          <span className="block">Build your <span className="hero-title-gradient">Global Capability Centre</span></span>
          <span className="block">right the first time.</span>
        </h1>
      </A>
      <A x={460} y={492} w={1000} className="text-center font-body font-normal text-white/90" style={{ fontSize: fs(21), lineHeight: 1.45 }} reveal delay={INTRO_DELAY + 0.3}>
        A launch is a milestone. A centre that keeps delivering business value is the outcome. Finism designs it around your operating objectives and stays accountable from first decision to scale.
      </A>
      </>)}
      {/* the challenges: one ruled row, the label on the left, the four problems on the right */}
      <A x={200} y={747} w={1518} h={88} reveal delay={INTRO_DELAY + 0.45}>
        <div className="flex h-full items-center justify-between border-y border-solid border-white/15" style={{ paddingLeft: u(30), paddingRight: u(30) }}>
          <p className="whitespace-nowrap font-sans font-semibold text-white" style={{ fontSize: fs(30, 18) }}><span className="hero-title-gradient">The challenges</span> we solve.</p>
          <ul className="flex items-center" style={{ gap: u(40) }}>
            {['Fragmented delivery', 'Not delivering what was planned', 'Unclear accountability', 'Difficulty scaling'].map((t) => (
              <li key={t} className="flex items-center whitespace-nowrap font-body text-white/90" style={{ gap: u(14), fontSize: fs(20, 12) }}>
                <span className="rounded-full bg-[#a98ddd]" style={{ width: u(9), height: u(9) }} />{t}
              </li>
            ))}
          </ul>
        </div>
      </A>

      {/* ---------- what makes Finism different: four cards, two to a row ---------- */}
      <A x={360} y={1012} w={1200} reveal className="text-center">
        <h2 className="!font-sans font-medium !tracking-normal !text-deep" style={{ fontSize: fs(48, 30), lineHeight: 1.2 }}>What makes Finism different?</h2>
        <p className="font-body text-muted" style={{ fontSize: fs(22, 14), marginTop: u(14) }}>Building new or already running a centre, we help it keep delivering.</p>
      </A>
      {DIFF.map((c, i) => (
        <A key={c.t} x={c.x} y={c.y} w={c.w} h={399} reveal delay={0.08 * i}>
          <div className="group relative h-full overflow-hidden transition-transform duration-500 hover:-translate-y-1" style={{ borderRadius: u(20), background: c.bg, border: c.border ?? 'none' }}>
            <span aria-hidden className="absolute font-sans font-bold leading-none" style={{ right: u(34), top: u(26), fontSize: fs(92, 40), color: c.num }}>0{i + 1}</span>
            <div className="absolute" style={{ left: u(46), right: u(46), bottom: u(42) }}>
              <h3 className="!font-sans font-medium !tracking-normal" style={{ color: c.ink, fontSize: fs(46, 24), lineHeight: 1.18, maxWidth: u(380) }}>{c.t}</h3>
              <p className="font-body" style={{ color: c.ink, opacity: 0.9, fontSize: fs(22, 14), lineHeight: 1.45, marginTop: u(22), maxWidth: u(460) }}>{c.d}</p>
            </div>
          </div>
        </A>
      ))}

      {/* ---------- why companies build a GCC: its own dark band, edge to edge ---------- */}
      <A z={false} y={2200} w={1920} h={1060} style={{ left: 'calc((100% - 100vw) / 2)', width: '100vw', background: 'linear-gradient(180deg, #241640 0%, #2e1b55 55%, #3b1f70 100%)', borderRadius: u(40) }} />
      <A x={622} y={2289} w={676} reveal className="text-center">
        <h2 className="!font-sans font-medium !tracking-normal" style={{ fontSize: fs(48, 30), lineHeight: 1.264 }}>
          <span className="!text-white">Why companies build a GCC, </span><br /><span className="!text-[#cdb8ff]">and what they must get right</span>
        </h2>
      </A>
      <A x={511} y={2426} w={898} reveal className="text-center font-body font-normal text-white/70" style={{ fontSize: fs(20), lineHeight: 'normal' }}>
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
      <ScrollDot />
    </div>
    </div>
  )
}
