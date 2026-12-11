import { Link } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { StagePhotos } from './Scenes'
import { WHO } from './JourneyArc'
import scaleMid from '../../assets/landing/scale-mid.webp'
import scalePe from '../../assets/landing/scale-pe.webp'
import scaleEnt from '../../assets/landing/scale-enterprise.webp'
import { PlanBadge, SITEMAP } from './brand'
import { WordmarkSheen } from './Scenes'
import { rich } from '../../components/rich'
import ScrollDot from '../../components/ScrollDot'
import { INTRO_DELAY } from '../../components/Splash'
import { loaded } from '../../components/shimmer'
import { A as IMG } from './assets'
import { FIG_SHADOW } from './u'
import { deck, questions, journeyCopy, india } from './copy'

// Phones and tablets: the same story as the desktop design, stacked. Anchors for the 3D orb keep the same ids.
const rise = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '0px 0px -8% 0px' }, transition: { duration: 0.7 } }

const bandPos = ['50% 78%', '50% 60%', '50% 50%', '50% 50%', '50% 62%']
const bands = [IMG.bandTalent, IMG.bandBusiness, IMG.bandControl, IMG.bandIntegration, IMG.bandSuccess]

const smt = (t: number, a: number, b: number) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
const heroGeo = () => (window.innerWidth >= 768 ? 'tablet' : 'phone')
// the fourth card's wave (Figma "Group 205")
import diff04 from '../../assets/landing/diff-04.webp'
// THE OPENING (phones and tablets), as the desktop (Figma "Homel_transition"): deep violet fading to near black with a
// faint grid, the headline and paragraph, then the challenges as a ruled list. Then the four cards, stacked.
const DIFF_M = [
  { ...deck[0], bg: 'linear-gradient(113deg, #3b1f70 9%, #6d3fc0 58%, #a98ddd 100%)', ink: '#ffffff', num: 'rgba(255,255,255,.28)' },
  { ...deck[2], bg: '#ebe8f6', border: '1.5px solid rgba(169,141,221,.7)', ink: '#726887', num: 'rgba(114,104,135,.3)' },
  { ...deck[1], bg: '#fdf5e1', border: '1.5px solid rgba(255,209,102,.45)', ink: '#726887', num: 'rgba(114,104,135,.28)' },
  { ...deck[3], bg: `#141032 url(${diff04}) center / cover no-repeat`, ink: '#ffffff', num: 'rgba(255,255,255,.25)' },
] as { t: string; d: string; bg: string; border?: string; ink: string; num: string }[]
function OpeningM({ tab }: { tab: boolean }) {
  const enter = (d: number) => (rich ? { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: INTRO_DELAY + d, ease: [0.22, 1, 0.36, 1] as const } } : {})
  return (
    <>
      <section className="relative overflow-hidden px-5 pb-12 pt-32 text-center" style={{ background: 'linear-gradient(180deg, #4a2c82 0%, #34205f 26%, #170d2b 62%, #07040d 76%, #150c28 90%, #2a1a4f 100%)' }}>
        <div aria-hidden className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(205,184,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(205,184,255,.07) 1px, transparent 1px)', backgroundSize: '36px 36px', WebkitMaskImage: 'radial-gradient(80% 50% at 50% 30%, #000 20%, transparent 75%)', maskImage: 'radial-gradient(80% 50% at 50% 30%, #000 20%, transparent 75%)' }} />
        <motion.h1 {...enter(0.1)} className="relative !font-sans font-bold !tracking-[-0.01em] !text-white" style={{ fontSize: tab ? 'clamp(40px, 6.4vw, 60px)' : 'clamp(32px, 9.4vw, 44px)', lineHeight: 1.2 }}>
          Build your <span className="hero-title-gradient">Global Capability Centre</span> right the first time.
        </motion.h1>
        <motion.p {...enter(0.3)} className="relative mx-auto mt-5 max-w-[600px] font-body text-white/90" style={{ fontSize: tab ? 19 : 15.5, lineHeight: 1.5 }}>
          A launch is a milestone. A centre that keeps delivering business value is the outcome. Finism designs it around your operating objectives and stays accountable from first decision to scale.
        </motion.p>
        <motion.div {...enter(0.45)} className="relative mx-auto mt-14 max-w-[620px] border-y border-solid border-white/15 py-6 text-left">
          <p className="font-sans text-[22px] font-semibold text-white"><span className="hero-title-gradient">The challenges</span> we solve</p>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {['Fragmented delivery', 'Not delivering what was planned', 'Unclear accountability', 'Difficulty scaling'].map((t) => (
              <li key={t} className="flex items-center gap-3 font-body text-[15px] text-white/90"><span className="h-2 w-2 shrink-0 rounded-full bg-[#a98ddd]" />{t}</li>
            ))}
          </ul>
        </motion.div>
      </section>
      <section className="px-5 pb-6 pt-14 text-center">
        <motion.h2 {...rise} className="!font-sans text-[30px] font-medium leading-tight !tracking-normal !text-deep">What makes Finism different?</motion.h2>
        <motion.p {...rise} className="mx-auto mt-3 max-w-[520px] font-body text-[15px] text-muted">Building new or already running a centre, we help it keep delivering.</motion.p>
        <div className="mx-auto mt-8 grid max-w-[880px] gap-3 text-left sm:grid-cols-2">
          {DIFF_M.map((c, i) => (
            <motion.div key={c.t} {...rise} className="relative min-h-[220px] overflow-hidden rounded-[18px] p-6" style={{ background: c.bg, border: c.border ?? 'none' }}>
              <span aria-hidden className="absolute right-5 top-4 font-sans text-[48px] font-bold leading-none" style={{ color: c.num }}>0{i + 1}</span>
              <div className="absolute bottom-6 left-6 right-6">
                <h3 className="!font-sans text-[26px] font-medium leading-tight !tracking-normal" style={{ color: c.ink }}>{c.t}</h3>
                <p className="mt-2 font-body text-[15px] leading-snug" style={{ color: c.ink, opacity: 0.9 }}>{c.d}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </>
  )
}

function QuestionsScene() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [vw, setVw] = useState(390)
  useEffect(() => { const f = () => setVw(Math.min(window.innerWidth, 880)); f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f) }, [])
  const cw = vw * 0.74, gap = 14 // vw is the column width (capped on tablets)
  const a = useTransform(scrollYProgress, (t) => { const v = Math.min(1, Math.max(0, (t - 0.06) / 0.88)) * 4; const k = Math.floor(Math.min(v, 3.999)), f = v - k; return k + (f < 0.25 ? 0 : f > 0.75 ? 1 : (f - 0.25) / 0.5) })
  const x = useTransform(a, (v) => (vw - cw) / 2 - v * (cw + gap))
  const [active, setActive] = useState(0)
  useMotionValueEvent(a, 'change', (v) => { const r = Math.round(v); setActive((p) => (p === r ? p : r)) })
  return (
    <section ref={ref} className="relative" style={{ height: rich ? '360vh' : 'auto', background: 'linear-gradient(180deg, #241640 0%, #2e1b55 55%, #3b1f70 100%)' }}>
      <div className={rich ? 'sticky top-0 flex flex-col justify-start overflow-hidden' : 'py-16'} style={{ height: rich ? '100dvh' : 'auto', paddingTop: rich ? 'max(84px, 11dvh)' : undefined }}>
        <h2 className="mx-auto max-w-md px-6 text-center !font-sans font-medium !tracking-normal" style={{ fontSize: 'clamp(26px, 7.4vw, 36px)', lineHeight: 1.18 }}><span className="!text-white">Why companies build a GCC, </span><span className="!text-[#cdb8ff]">and what they must get right</span></h2>
        <p className="mx-auto mt-3 max-w-sm px-6 text-center font-body text-[15px] text-white/70">Five questions every leadership team asks. We connect each to what happens at setup, stabilisation and scale.</p>
        <div className="mx-auto w-full max-w-[880px]">
        <motion.div className="mt-7 flex items-center" style={{ x: rich ? x : 0, gap }}>
          {questions.map((q, i) => {
            const on = active === i
            return (
              <Link key={q.label} to={q.to} className="relative flex shrink-0 flex-col overflow-hidden rounded-[20px] bg-white transition-[transform,box-shadow,opacity] duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
                style={{ width: cw, height: 'min(52dvh, 560px)', transform: `scale(${on ? 1 : 0.92})`, opacity: on ? 1 : 0.6, boxShadow: on ? `${FIG_SHADOW}, 0 0 0 1.5px rgba(169,141,221,.8), 0 24px 54px rgba(109,63,192,.3)` : FIG_SHADOW }}>
                <div className="relative flex-1 p-6">
                  <p className="font-sans text-sm font-medium uppercase text-deep">{q.label}</p>
                  <p className="mt-3 font-body font-medium leading-[1.18] text-black" style={{ fontSize: 'clamp(22px, 6.6vw, 28px)' }}>{q.q}</p>
                  <span className="absolute bottom-5 right-5 grid h-11 w-11 place-items-center rounded-full bg-deep"><img alt="" src={IMG.arrowWhite} className="h-6 w-6" /></span>
                </div>
                <img alt="" src={bands[i]} loading="lazy" decoding="async" onLoad={loaded} className="shimmer w-full object-cover" style={{ height: '28%', objectPosition: bandPos[i] }} />
              </Link>
            )
          })}
        </motion.div>
        </div>
        <div className="mt-5 flex justify-center gap-1.5">
          {questions.map((q, i) => <span key={q.label} className="h-1.5 rounded-full transition-all duration-300" style={{ width: active === i ? 18 : 6, background: active === i ? '#cdb8ff' : 'rgba(255,255,255,.25)' }} />)}
        </div>
      </div>
    </section>
  )
}

// Where are you on the journey? (phone): the section pins; the story panel (blueprint -> team -> running office) on top,
// the two stage cards below lighting up in turn, the same three chapters as desktop.
function JourneyM() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: t } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const a2 = useTransform(t, (v) => rich ? smt(v, 0.3, 0.5) : 0), a3 = useTransform(t, (v) => rich ? smt(v, 0.64, 0.82) : 0)
  const on = [useTransform(a2, (v) => 1 - v), useTransform([a2, a3], ([a, b]: number[]) => a - b), a3]
  // every stage is told inside the picture, one at a time; the panel links to the open stage
  const [st, setSt] = useState(0)
  useMotionValueEvent(t, 'change', (v) => { const i = !rich || v < 0.4 ? 0 : v < 0.73 ? 1 : 2; setSt((x) => (x === i ? x : i)) })
  const TO = ['/plan-your-gcc/readiness-check', '/plan-your-gcc/business-case', '/plan-your-gcc/strategy-session']
  return (
    <section ref={ref} className="relative bg-pale" style={{ height: rich ? '420vh' : 'auto' }}>
      <div className={`${rich ? 'sticky top-0 flex flex-col overflow-hidden sm:justify-center' : 'py-14'} px-[max(0px,calc((100%-880px)/2))]`} style={{ height: rich ? '100dvh' : 'auto', paddingTop: rich ? 'max(78px, 9dvh)' : undefined }}>
        <h2 className="px-5 text-center !font-sans font-medium !tracking-normal" style={{ fontSize: 'clamp(26px, 7.4vw, 36px)', lineHeight: 1.15 }}><span className="!text-black">Where are you on </span><span className="!text-deep">the journey?</span></h2>
        {/* the three stages as boxes, coloured as on desktop (lavender, cream, slate) with their drawings in the corner;
            the open one is full colour and its edge fills */}
        <div className="mx-4 mt-4 grid grid-cols-3 gap-2">
          {([['rgba(109,63,192,.2)', 'text-black', IMG.stageExploring], ['rgba(255,209,102,.2)', 'text-deep', IMG.stageSettingUp], ['#726887', 'text-white', IMG.stageRunning]] as const).map(([bg, ink, art], i) => (
            <motion.div key={i} className="relative overflow-hidden rounded-[14px]" style={{ background: bg, opacity: useTransform(on[i], (v) => (rich ? 0.45 + 0.55 * v : 1)) }}>
              <motion.div aria-hidden className="absolute left-0 top-0 z-[1] w-[3px] bg-[#6d3fc0]" style={{ height: useTransform(on[i], (v) => `${v * 100}%`) }} />
              <img alt="" src={art} className="pointer-events-none absolute bottom-0 right-0 h-[58%] w-auto max-w-none" />
              <Link to={TO[i]} className="relative flex h-full min-h-[96px] flex-col p-3 sm:min-h-[120px]">
                <p className={`font-sans text-[13.5px] font-medium leading-tight sm:text-[17px] ${ink}`}>{journeyCopy[i].t}</p>
              </Link>
            </motion.div>
          ))}
        </div>
        {/* story panel */}
        <Link to={TO[st]} aria-label={journeyCopy[st].link} className="relative mx-4 mt-3 block overflow-hidden rounded-[18px] border border-solid border-[#ffd166] bg-[#241640]" style={{ height: 'min(52dvh, max(340px, 80vw))' }}>
          <StagePhotos settingUp={a2} running={a3} />
          <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(20,12,36,.45) 0%, rgba(20,12,36,0) 26%, rgba(20,12,36,0) 40%, rgba(20,12,36,.9) 100%)' }} />
          {[0, 1, 2].map((i) => (
            <motion.div key={i} className="absolute inset-x-4 bottom-4 text-white" style={{ opacity: on[i], y: useTransform(on[i], (v) => (1 - v) * 14) }}>
              <p className="font-sans text-[18px] leading-snug text-white sm:text-[22px]">{journeyCopy[i].d}</p>
              <p className="mt-2 inline-flex items-center gap-2 font-sans text-[14px] font-medium text-[#ffd166]">{journeyCopy[i].link}<img alt="" src={IMG.arrowRightWhite} className="h-4 w-4" /></p>
            </motion.div>
          ))}
        </Link>
      </div>
    </section>
  )
}

// a Why India card that opens upward from its bottom edge when it enters (clip-path), content following; outlined
// cards draw their border clockwise
function IndiaOpen({ i, className = '', style, border, children }: { i: number; className?: string; style?: React.CSSProperties; border?: boolean; children: React.ReactNode }) {
  const v = { once: true, margin: '0px 0px -12% 0px' } as const
  return (
    <motion.div className={`relative rounded-[21px] ${className}`} style={style}
      initial={rich ? { clipPath: 'inset(100% 0% 0% 0% round 21px)', y: 30 } : false} whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 21px)', y: 0 }} viewport={v} transition={{ duration: 0.9, delay: 0.1 + (i % 2) * 0.08, ease: [0.22, 1, 0.36, 1] }}>
      {border && (
        <svg aria-hidden className="pointer-events-none absolute overflow-visible" style={{ left: 1, top: 1, width: 'calc(100% - 2px)', height: 'calc(100% - 2px)' }} fill="none">
          <motion.rect x={0} y={0} width="100%" height="100%" rx={20} stroke="#7a57c8" strokeWidth={2} initial={rich ? { pathLength: 0 } : false} whileInView={{ pathLength: 1 }} viewport={v} transition={{ duration: 1.1, delay: 0.35, ease: 'easeInOut' }} />
        </svg>
      )}
      <motion.div className="h-full" initial={rich ? { opacity: 0, y: 16 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={v} transition={{ duration: 0.8, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>
    </motion.div>
  )
}

// ENTERPRISE-GRADE DELIVERY, SIZED TO YOUR SCALE (phone): the desktop's staircase, at phone size (columns ~1.5x taller than the desktop's
// proportions, so the narrow columns don't read as squat). The heading, its line and the gold
// button, then the three groups as rising glass columns (Mid & Small Scale, PE-backed, Enterprise), each with its pattern
// in the top-right corner and its name on one shared line; they rise in one after another.
const STAIR = [
  { label: <>Mid &amp;<br />Small Scale</>, img: scaleMid, w: 0.6, h: 0.95 },
  { label: <>PE-backed</>, img: scalePe, w: 0.64, h: 1.35 },
  { label: <>Enterprise</>, img: scaleEnt, w: 0.79, h: 1.85 },
] as const
function ScaleM() {
  return (
    <section className="relative z-[1] -my-px bg-ink px-5 pb-6 pt-10">{/* -my-px: overlaps its dark neighbours so Safari draws no hairline seam */}
      <motion.h2 {...rise} className="!font-sans text-[34px] font-medium !tracking-normal leading-[1.2]"><span className="!text-white">Enterprise-grade delivery, </span><span className="!text-[#b9a2ec]">sized to your scale.</span></motion.h2>
      <motion.p {...rise} className="mt-4 font-body text-[15px] leading-relaxed text-white/90">{WHO}</motion.p>
      <motion.div {...rise}>
        <Link to="/solutions/who-we-help" className="mt-5 inline-flex h-12 items-center gap-2 rounded-full bg-[#ffd166] px-6 font-sans text-[15px] font-bold text-deep">See who we help <span aria-hidden>↗</span></Link>
      </motion.div>
      <div className="mt-10 grid grid-cols-3 items-end">
        {STAIR.map((c, i) => (
          <motion.div key={i} initial={rich ? { opacity: 0, y: 40 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.8, delay: 0.1 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}>
            <Link to="/solutions/who-we-help" className="relative block overflow-hidden border-l border-solid border-white/25"
              style={{ containerType: 'inline-size', aspectRatio: `1 / ${c.h}`, borderTopLeftRadius: 12, borderTopRightRadius: i === 2 ? 12 : 0, background: 'linear-gradient(180deg, rgba(255,255,255,.14) 0%, rgba(255,255,255,.05) 35%, rgba(255,255,255,0) 80%)' }}>
              <img alt="" src={c.img} className="absolute right-0 top-0 max-w-none" style={{ width: `${c.w * 100}%` }} />
              {/* the names share one line across the staircase (their tops 40% of a column's width above the foot, as on desktop) */}
              <span className="absolute left-2.5 font-sans font-medium leading-[1.2] text-white" style={{ bottom: '40cqw', transform: 'translateY(100%)', fontSize: 'clamp(14px, 4vw, 22px)' }}>{c.label}</span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

export default function Mobile() {
  const [G, setG] = useState(heroGeo)
  useEffect(() => { const f = () => setG(heroGeo()); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f) }, [])
  const tab = G === 'tablet'
  return (
    <div className="landing overflow-x-clip bg-pale">
      <OpeningM tab={tab} />
      <ScrollDot />

      <QuestionsScene />

      <JourneyM />

      {/* why India + closing */}
      <section className="relative bg-ink px-[max(24px,calc((100%-880px)/2))] pb-12 pt-14" style={{ borderTopLeftRadius: 28, borderTopRightRadius: 28 }}>
        <h2 className="!font-sans text-[34px] font-medium !tracking-normal !text-white">
          {'Why India?'.split('').map((ch, i) => (
            <span key={i} className="inline-block overflow-hidden align-bottom" style={{ paddingBottom: '0.08em' }}>
              <motion.span className="inline-block" initial={rich ? { y: '105%' } : false} whileInView={{ y: '0%' }} viewport={{ once: true, margin: '0px 0px -12% 0px' }} transition={{ duration: 0.7, delay: i * 0.035, ease: [0.22, 1, 0.36, 1] }}>{ch === ' ' ? '\u00a0' : ch}</motion.span>
            </span>
          ))}
        </h2>
        <div className="mt-14 grid gap-4 sm:grid-cols-2">
          <IndiaOpen i={0} className="aspect-[495/400] overflow-hidden bg-[#d9d9d9]">
            <motion.img alt="A person typing on a laptop" src={IMG.indiaPhoto} loading="lazy" decoding="async" onLoad={loaded} className="shimmer h-full w-full object-cover" style={{ objectPosition: '70% 50%', transformOrigin: '60% 70%' }}
              initial={rich ? { scale: 1.2, opacity: 0.4 } : false} whileInView={{ scale: 1.04, opacity: 1 }} viewport={{ once: true, margin: '0px 0px -12% 0px' }} transition={{ duration: 1.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }} />
          </IndiaOpen>
          <IndiaOpen i={1} className="p-6" style={{ backgroundImage: 'linear-gradient(134.3deg, rgb(59,31,112) 7.22%, rgb(109,63,192) 70.66%, rgb(169,141,221) 98.12%)' }}>
            <img alt="" src={IMG.dotWhite} className="h-10 w-10" />
            <p className="mt-14 font-sans text-[26px] font-bold leading-tight text-white">{india[0].t}</p>
            <p className="mt-2 font-sans text-[16px] font-medium leading-snug text-white/95">{india[0].d}</p>
          </IndiaOpen>
          {[1, 2].map((k) => (
            <IndiaOpen key={k} i={k + 1} className="p-6" border>
              <img alt="" src={IMG.dotPurple} className="h-10 w-10" />
              <p className="mt-6 font-sans text-[24px] font-bold leading-tight text-white">{india[k].t}</p>
              <p className="mt-2 font-sans text-[16px] font-medium leading-snug text-white/95">{india[k].d}</p>
            </IndiaOpen>
          ))}
        </div>
      </section>
      <ScaleM />
      {/* closing + footer: the desktop closing block, stacked (gradient question, three CTAs, site map, wordmark with the
          rotating seal beside it, legal line), over the same drifting purple/gold glows */}
      <section className="relative overflow-hidden bg-ink px-[max(24px,calc((100%-880px)/2))] pb-8 pt-2">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <motion.div className="absolute rounded-full" style={{ left: '-30%', top: '8%', width: '120vw', height: '120vw', background: 'radial-gradient(circle closest-side, rgba(109,63,192,.5), rgba(109,63,192,0))' }} animate={rich ? { x: [0, 30, 0], y: [0, 20, 0] } : undefined} transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }} />
          <motion.div className="absolute rounded-full" style={{ right: '-35%', bottom: '4%', width: '110vw', height: '110vw', background: 'radial-gradient(circle closest-side, rgba(169,141,221,.24), rgba(169,141,221,0))' }} animate={rich ? { x: [0, -24, 0], y: [0, -16, 0] } : undefined} transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }} />
          <motion.div className="absolute rounded-full" style={{ right: '-10%', top: '40%', width: '70vw', height: '70vw', background: 'radial-gradient(circle closest-side, rgba(255,209,102,.13), rgba(255,209,102,0))' }} animate={rich ? { x: [0, -18, 0] } : undefined} transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }} />
        </div>
        <div className="relative border-t border-white/15 pt-12">
          <motion.h2 {...rise} className="!font-sans font-medium !tracking-normal leading-[1.2]" style={{ fontSize: 'clamp(28px, 8vw, 36px)' }}><span className="!text-white">Ready to build a centre that</span> <span className="!text-[#b9a2ec]">keeps delivering?</span></motion.h2>
          <motion.div {...rise} className="mt-7 flex flex-col gap-3 sm:flex-row">
            {[['/plan-your-gcc/readiness-check', 'Readiness Check', 'bg-[#ffd166] text-ink', IMG.arrowDark], ['/plan-your-gcc/business-case', 'Business Case', 'border border-solid border-white/70 text-white', IMG.arrowWhite], ['/plan-your-gcc/strategy-session', 'Strategy Session', 'border border-solid border-white/70 text-white', IMG.arrowWhite]].map(([to, l, c, a]) => (
              <Link key={l} to={to} className={`flex h-12 items-center justify-center gap-2 rounded-full sm:flex-1 font-body text-[15px] font-semibold ${c}`}>{l}<img alt="" src={a} className="h-4 w-4" /></Link>
            ))}
          </motion.div>
        </div>
        <div className="relative mt-14 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-4">
          {SITEMAP.map((col) => (
            <div key={col.h}>
              <p className="font-sans text-[17px] font-medium uppercase text-muted">{col.h}</p>
              <div className="mt-3 flex flex-col gap-3">{col.links.map(([l, to]) => <Link key={l} to={to} className="font-body text-[15px] font-medium text-white">{l}</Link>)}</div>
            </div>
          ))}
        </div>
        <div className="relative mt-14 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="relative w-[min(46vw,190px)]">
              <img alt="Finism" src={IMG.logoBig} className="w-full" />
              <WordmarkSheen src={IMG.logoBig} />
              <div id="dot-end" aria-hidden className="pointer-events-none absolute rounded-full" style={{ left: 0, top: '74%', width: '6.84%', aspectRatio: '1', background: rich ? undefined : 'linear-gradient(135deg,#3b1f70,#6d3fc0 70%,#a98ddd)' }} />
            </div>
            <p className="mt-2.5 font-body text-[15px] leading-snug text-[#d4d4d4]">Made to build.<br />Made to last.</p>
          </div>
          <div className="h-[min(27vw,112px)] w-[min(27vw,112px)] shrink-0"><PlanBadge core="40%" /></div>
        </div>
        <div className="relative mt-8 border-t border-white/15 pt-5">
          <Link to="/contact" className="font-body text-[13px] text-white/85 underline-offset-4 hover:text-[#ffd166] hover:underline">Contact us</Link>
          <p className="mt-1.5 font-body text-[12px] text-[#d4d4d4]/70">© 2026 Finism Solutions Pvt Ltd</p>
        </div>
      </section>
    </div>
  )
}
