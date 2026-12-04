import { Link } from 'react-router-dom'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { motion, useAnimationFrame, useMotionValue, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react'
import { CoreCircle, Deck, GLOW, SPHERE } from './Live'
import { CH_IMG, OfficePlan } from './Scenes'
import { STAGES } from './copy'
import { PlanBadge, SITEMAP } from './brand'
import { WordmarkSheen } from './Scenes'
import { CORE, view } from './journey'
import { rich } from '../../components/rich'
import { loaded } from '../../components/shimmer'
import { A as IMG } from './assets'
import { FIG_SHADOW } from './u'
import { deck, questions, journeyCopy, india } from './copy'
import { openContact } from '../../components/web3forms'

// Phones and tablets: the same story as the desktop design, stacked. Anchors for the 3D orb keep the same ids.
const glass = 'backdrop-blur-[8.7px] bg-[rgba(109,63,192,.4)] border-[1.2px] border-solid border-white/[.38]'
const rise = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '0px 0px -8% 0px' }, transition: { duration: 0.7 } }

const bandPos = ['50% 78%', '50% 60%', '50% 50%', '50% 50%', '50% 62%']
const bands = [IMG.bandTalent, IMG.bandBusiness, IMG.bandControl, IMG.bandIntegration, IMG.bandSuccess]

const m = (n: number) => `calc(var(--m) * ${n})`
// phones fetch the remote photos at a phone-sized width
const phoneImg = (src: string) => src.replace('w=1800', 'w=900')
// hero canvas: phones a 390-unit portrait canvas (max 640px wide); tablets (>=768px) a wider 768-unit canvas (max 1032px)
// with the buttons side by side and the tags spread along a bigger sphere's rim. The travelling sphere reads the same numbers.
const PHONE = { base: 390, cap: 640, H: 800, cy: 488, r: 232, h1: [18, 116, 37], p: [24, 272, 15.5], btn: [24, 424], btnF: 15.5, tagF: 13,
  tags: [[100, 612, -6], [286, 628, -2], [140, 694, 5], [300, 752, 7]] }
const TABLET = { base: 768, cap: 1032, H: 1040, cy: 700, r: 340, h1: [90, 140, 56], p: [140, 372, 19], btn: [0, 526], btnF: 17, tagF: 15,
  tags: [[205, 858, -6], [565, 846, -3], [300, 948, 5], [585, 975, 7]] }
const heroGeo = () => (window.innerWidth >= 768 ? TABLET : PHONE)
function HeroBtn({ to, label, cls, arrow }: { to: string; label: string; cls: string; arrow: string }) {
  return (
    <Link to={to} className={`flex items-center justify-center rounded-full font-body font-semibold ${cls}`} style={{ height: 'max(48px, calc(var(--m) * 50))', fontSize: m(heroGeo().btnF), gap: m(9), paddingLeft: m(30), paddingRight: m(30) }}>
      {label}<img alt="" src={arrow} style={{ width: m(16), height: m(16) }} />
    </Link>
  )
}
// a glass tag centred on (x, y) of the hero canvas; fades itself in (so its blur never pops), then floats
function Tag({ i, x, y, rot, text, dot, fade }: { i: number; x: number; y: number; rot: number; text: string; dot: string; fade: MotionValue<number> }) {
  return (
    <div className="absolute" style={{ left: m(x), top: m(y), transform: 'translate(-50%, -50%)' }}>
    <motion.div style={{ opacity: fade }}
      initial={rich ? { scale: 0.94 } : false} animate={rich ? { scale: 1, y: [0, -6, 0] } : undefined}
      transition={{ scale: { delay: 0.6 + i * 0.12, duration: 1.1, ease: [0.22, 1, 0.36, 1] }, y: { duration: 4.6 + i * 0.6, repeat: Infinity, ease: 'easeInOut', delay: 1.4 + i * 0.3 } }}>
      <motion.span className={`${glass} inline-flex items-center whitespace-nowrap rounded-full font-body text-white`}
        style={{ rotate: rot, fontSize: m(heroGeo().tagF), gap: m(7), paddingLeft: m(13), paddingRight: m(13), height: m(34), boxShadow: '0 7px 16px rgba(0,0,0,.1)' }}
        initial={rich ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ delay: 0.6 + i * 0.12, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}>
        <img alt="" src={dot} style={{ width: m(6), height: m(6) }} />{text}
      </motion.span>
    </motion.div>
    </div>
  )
}

// The desktop deck + circle, re-centred and scaled for a phone. The section pins (sticky) while its scroll progress is
// mapped onto the desktop timeline, so the cards rise, the gold bars fill and the stack collapses exactly as on desktop.
function DeckScene() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const P = useTransform(scrollYProgress, (t) => (rich ? 1450 + t * 990 : 2240)) // desktop P: before card 1 fills -> stack collapsed
  const [k, setK] = useState(0.5)
  useEffect(() => {
    const set = () => { const v = Math.min(window.innerWidth, 760) * 0.9 / 687; setK(v); view.u = v }
    set(); window.addEventListener('resize', set); return () => window.removeEventListener('resize', set)
  }, [])
  const pinned = useTransform(scrollYProgress, (t) => (!rich || t > 0.002 ? 1 : 0))
  const ringOp = useTransform(P, (p) => Math.min(1, Math.max(0, (p - 1385) / 40)) * (1 - Math.min(1, Math.max(0, (p - 2290) / 110))))

  // the hero sphere travels down into this section's circle: from its place in the hero (lower half lit, top hidden)
  // it sinks and shrinks onto the circle; the moment the section pins, the circle itself takes over
  // measured live (not cached): a stale measurement after a resize or toolbar change left the sphere parked in the wrong place
  const { scrollY } = useScroll()
  const tr = useMotionValue({ r: 0, y: 0, e: 0, o: 0 })
  useEffect(() => {
    const update = () => {
      const sec = ref.current, core = sec?.querySelector('#orb-core') as HTMLElement | null
      if (!sec || !core) return
      const sy = window.scrollY, top = sec.offsetTop
      if (sy > top + 2) { if (tr.get().o) tr.set({ ...tr.get(), o: 0 }); return }
      const G = heroGeo(), mm = Math.min(window.innerWidth, G.cap) / G.base, y0 = G.cy * mm, r0 = G.r * mm
      const c = core.getBoundingClientRect(), y1 = c.top + sy + c.height / 2, r1 = c.width / 2
      const e = rich ? Math.min(1, Math.max(0, sy / top)) : 1, ee = e * e * (3 - 2 * e)
      const yEnd = y1 - top, yStart = y0 - sy * (1 - ee) * 0.35
      tr.set({ r: r0 * Math.pow(r1 / r0, ee), y: yStart + (yEnd - yStart) * ee, e: ee, o: 1 })
    }
    const id = requestAnimationFrame(update)
    const off = scrollY.on('change', update)
    window.addEventListener('resize', update)
    return () => { cancelAnimationFrame(id); off(); window.removeEventListener('resize', update) }
  }, [k, scrollY, tr])
  const box = { left: useTransform(tr, (t) => `calc(50% - ${t.r}px)`), top: useTransform(tr, (t) => t.y - t.r), width: useTransform(tr, (t) => 2 * t.r), height: useTransform(tr, (t) => 2 * t.r), opacity: useTransform(tr, (t) => t.o) }
  const cut = 'linear-gradient(180deg, transparent 0%, transparent 22%, #000 60%)'
  // the glowing rim turns into the solid circle as it arrives, so the hand-over to the section's circle is exact
  const solidOp = useTransform(tr, (t) => Math.min(1, Math.max(0, (t.e - 0.62) / 0.36)))
  const rimOp = useTransform(tr, (t) => 1 - Math.min(1, Math.max(0, (t.e - 0.7) / 0.3)))
  return (
    <section ref={ref} data-deck className="relative bg-ink" style={{ height: rich ? '420vh' : 'auto' }}>
        <div aria-hidden className="pointer-events-none fixed inset-0 z-[44] overflow-hidden">
        <motion.div className="absolute" style={box}>
          <motion.div className="absolute" style={{ inset: '-9.23%', opacity: rimOp, mixBlendMode: 'screen', WebkitMaskImage: cut, maskImage: cut }}>
            <div className="absolute inset-0 rounded-full" style={{ background: GLOW }} />
            <div className="absolute rounded-full" style={{ left: '7.79%', top: '7.79%', width: '84.42%', height: '84.42%', background: SPHERE }} />
          </motion.div>
          <motion.img alt="" src={IMG.circleCore} className="absolute max-w-none" style={{ opacity: solidOp, left: `${-1 / 3.74}%`, top: `${-5 / 3.74}%`, width: `${398 / 3.74}%`, height: `${388 / 3.74}%` }} />
        </motion.div>
        </div>
      <div className="sticky top-0 z-[45] flex flex-col items-center overflow-hidden" style={{ height: '100dvh' }}>
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgb(255 255 255 / .07) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / .07) 1px, transparent 1px)', backgroundSize: '34px 34px', WebkitMaskImage: 'radial-gradient(ellipse 85% 60% at 50% 58%, #000 30%, transparent 75%)', maskImage: 'radial-gradient(ellipse 85% 60% at 50% 58%, #000 30%, transparent 75%)' }} />
        <h2 className="relative z-[47] text-center !font-sans font-medium !tracking-normal !text-white" style={{ marginTop: 'max(84px, 10dvh)', fontSize: 'clamp(30px, 8.6vw, 44px)', lineHeight: 1.18 }}>What makes<br />Finism different?</h2>
        <div className="relative w-full flex-1" style={{ ['--u' as string]: `${k}px` }}>
          <div className="absolute" style={{ left: `calc(50% - ${CORE.x}px * ${k})`, top: `calc(38% - ${CORE.y}px * ${k})` }}>
            <motion.img alt="" src={IMG.ringDashed} className="pointer-events-none absolute max-w-none" style={{ left: `calc(var(--u) * ${CORE.x - 277})`, top: `calc(var(--u) * ${CORE.y - 277})`, width: 'calc(var(--u) * 554)', height: 'calc(var(--u) * 554)', opacity: ringOp }} />
            <motion.div style={{ opacity: pinned }}><CoreCircle P={P} /></motion.div>
            <Deck P={P} items={deck} />
          </div>
        </div>
      </div>
    </section>
  )
}

// Why companies build a GCC: the section pins and scroll walks the row through all five cards (the active one grows),
// as on desktop.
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
    <section ref={ref} className="relative bg-pale" style={{ height: rich ? '360vh' : 'auto' }}>
      <div className={rich ? 'sticky top-0 flex flex-col justify-center overflow-hidden' : 'py-16'} style={{ height: rich ? '100dvh' : 'auto', paddingTop: rich ? 72 : undefined }}>
        <h2 className="mx-auto max-w-md px-6 text-center !font-sans font-medium !tracking-normal" style={{ fontSize: 'clamp(26px, 7.4vw, 36px)', lineHeight: 1.18 }}><span className="!text-black">Why companies build a GCC, </span><span className="!text-deep">and what they must get right</span></h2>
        <p className="mx-auto mt-3 max-w-sm px-6 text-center font-body text-[15px] text-muted">Five questions every leadership team asks. We connect each to what happens at setup, stabilisation and scale.</p>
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
          {questions.map((q, i) => <span key={q.label} className="h-1.5 rounded-full transition-all duration-300" style={{ width: active === i ? 18 : 6, background: active === i ? '#6d3fc0' : '#c9bde6' }} />)}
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
  const w = (a: number, b: number) => (v: number) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x) }
  const a2 = useTransform(t, (v) => (rich ? w(0.3, 0.5)(v) : 1)), a3 = useTransform(t, (v) => (rich ? w(0.64, 0.82)(v) : 1))
  const cap = useTransform(t, (v) => (rich ? w(0.84, 0.95)(v) : 1))
  const draw = useTransform(t, (v) => (rich ? Math.min(1, v / 0.22) : 1)), labels = useTransform(draw, (d) => Math.max(0, (d - 0.7) / 0.3))
  const blue = useTransform([a2, a3] as MotionValue<number>[], ([b, c]: number[]) => 1 - 0.55 * b - 0.45 * c)
  const soft = useTransform(a2, (b) => 1 - b) // a soft grey copy fades off a sharp one: fixed filters, only opacity moves
  const clip2 = useTransform(a2, (b) => `circle(${b * 150}% at 50% 55%)`), clip3 = useTransform(a3, (c) => `circle(${c * 150}% at 50% 55%)`)
  const e1 = useTransform(a2, (b) => 1 - b), e2 = useTransform([a2, a3] as MotionValue<number>[], ([b, c]: number[]) => b * (1 - c))
  const on = [e1, e2, a3], STAGE = ['Exploring', 'Setting up', 'Already running']
  const bars = [useTransform(t, (v) => w(0, 0.3)(v)), useTransform(t, (v) => w(0.34, 0.62)(v)), useTransform(t, (v) => w(0.66, 0.9)(v))]
  const card = (e: MotionValue<number>) => ({ opacity: useTransform(e, (v) => 0.45 + 0.55 * v), filter: useTransform(e, (v) => `saturate(${0.45 + 0.55 * v})`), bar: useTransform(e, (v) => `${v * 100}%`) }) // eslint-disable-line react-hooks/rules-of-hooks
  const c1 = card(e1), c2 = card(e2)
  return (
    <section ref={ref} className="relative bg-pale" style={{ height: rich ? '420vh' : 'auto' }}>
      <div className={`${rich ? 'sticky top-0 flex flex-col overflow-hidden sm:justify-center' : 'py-14'} px-[max(0px,calc((100%-880px)/2))]`} style={{ height: rich ? '100dvh' : 'auto', paddingTop: rich ? 'max(78px, 9dvh)' : undefined }}>
        <h2 className="px-5 text-center !font-sans font-medium !tracking-normal" style={{ fontSize: 'clamp(26px, 7.4vw, 36px)', lineHeight: 1.15 }}><span className="!text-black">Where are you on </span><span className="!text-deep">the journey?</span></h2>
        {/* stage cards */}
        <div className="mx-4 mt-4 grid grid-cols-2 gap-3">
          {[{ c: c1, i: 0, bg: 'rgba(109,63,192,.2)', to: '/plan-your-gcc/readiness-check', ink: 'text-black' }, { c: c2, i: 1, bg: 'rgba(255,209,102,.22)', to: '/plan-your-gcc/business-case', ink: 'text-deep' }].map(({ c, i, bg, to, ink }) => (
            <motion.div key={i} className="relative overflow-hidden rounded-[16px]" style={{ background: bg, opacity: c.opacity, filter: c.filter, minHeight: 'min(26dvh, 220px)' }}>
              <motion.div aria-hidden className="absolute left-0 top-0 w-[4px] bg-[#6d3fc0]" style={{ height: c.bar }} />
              <Link to={to} className="block p-4 sm:p-6">
                <p className={`font-sans text-[20px] font-medium sm:text-[26px] ${ink}`}>{journeyCopy[i].t}</p>
                <p className={`mt-1.5 font-body text-[13px] leading-snug sm:text-[16px] ${ink}`}>{journeyCopy[i].d}</p>
                <p className="mt-3 inline-flex items-center gap-1.5 font-sans text-[13px] font-medium text-muted sm:text-[15px]">{journeyCopy[i].link}<img alt="" src={IMG.arrowRightMuted} className="h-3.5 w-3.5" /></p>
              </Link>
            </motion.div>
          ))}
        </div>
        {/* story panel */}
        <Link to="/plan-your-gcc/strategy-session" className="relative mx-4 mt-3 block overflow-hidden rounded-[18px] border border-solid border-[#ffd166] bg-[#241640]" style={{ height: 'min(42dvh, max(360px, 60vw))' }}>
          <motion.img alt="" src={phoneImg(CH_IMG[0])} loading="lazy" decoding="async" onLoad={loaded} className="shimmer-dark absolute inset-0 h-full w-full max-w-none object-cover" style={{ filter: 'grayscale(1) brightness(.9)', scale: 1.08 }} />
          <motion.img alt="" src={phoneImg(CH_IMG[0])} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full max-w-none object-cover" style={{ filter: 'grayscale(1) blur(6px) brightness(.75)', scale: 1.08, opacity: soft, willChange: 'opacity' }} />
          <motion.div aria-hidden className="absolute inset-0" style={{ opacity: blue, background: 'linear-gradient(rgba(59,31,112,.55), rgba(36,22,64,.55))' }}>
            <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(205,184,255,.22) 1px, transparent 1px), linear-gradient(90deg, rgba(205,184,255,.22) 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
            <OfficePlan draw={draw} labels={labels} />
          </motion.div>
          <motion.img alt="" src={phoneImg(CH_IMG[1])} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full max-w-none object-cover" style={{ clipPath: clip2, filter: 'grayscale(1) brightness(.85)' }} />
          <motion.img alt="An office team area" src={IMG.journeyPhoto} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full max-w-none object-cover" style={{ clipPath: clip3 }} />
          <motion.div className="absolute inset-0" style={{ opacity: cap, background: 'linear-gradient(20deg, #000 10%, transparent 60%)' }} />
          <div className="absolute left-3 top-3 flex items-center gap-2">
            <div className="relative h-8 w-[152px] overflow-hidden rounded-full border border-solid border-white/35 bg-white/10 backdrop-blur-md">
              {STAGE.map((s2, i) => <motion.span key={s2} className="absolute inset-0 flex items-center gap-2 whitespace-nowrap pl-3 font-body text-[13px] font-medium text-white" style={{ opacity: on[i] }}><span className="tabular-nums text-[#ffd166]">0{i + 1}</span>{s2}</motion.span>)}
            </div>
            <div className="flex gap-1">{bars.map((b, i) => <div key={i} className="h-[3px] w-7 overflow-hidden rounded-full bg-white/25"><motion.div className="h-full bg-[#ffd166]" style={{ width: useTransform(b, (v) => `${v * 100}%`) }} /></div>)}</div>
          </div>
          <motion.div className="absolute inset-x-4 bottom-4 text-white" style={{ opacity: cap, y: useTransform(cap, (v) => (1 - v) * 14) }}>
            <p className="font-sans text-[22px] font-medium leading-tight">{journeyCopy[2].t}</p>
            <p className="mt-1 font-body text-[13px] leading-snug text-white/90">{journeyCopy[2].d}</p>
            <p className="mt-2 inline-flex items-center gap-2 font-sans text-[14px] font-medium text-[#ffd166]">{journeyCopy[2].link}<img alt="" src={IMG.arrowRightWhite} className="h-4 w-4" /></p>
          </motion.div>
        </Link>
      </div>
    </section>
  )
}

// the deck's circle hands over to the travelling orb at this point of the deck section's progress
const HAND = 0.955
const orbFrom = { x: 0, y: 0, r: 0, set: false }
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
      <motion.div className="h-full" initial={rich ? { opacity: 0, y: 16, filter: 'blur(6px)' } : false} whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }} viewport={v} transition={{ duration: 0.8, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>
    </motion.div>
  )
}

// Enterprise-grade delivery, sized to your scale (phone): the same 3D sphere field as desktop, full width, the section
// pins and scroll moves it one centre -> five centres -> one globe; the 01/02/03 list and its line follow.
const ScaleCanvasM = lazy(() => import('./ScaleCanvasM'))
// while the 3D field's code loads: a soft shimmering sphere where it will appear
function FieldShimmer() {
  return <div aria-hidden className="shimmer-dark absolute left-1/2 top-1/2 aspect-square w-[58%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70" />
}

function ScaleM() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: t } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const u2 = useTransform(t, (v) => Math.min(1, (v - 0.22) / 0.78)) // 0 when the section reaches the top (negative while it scrolls in)
  // three.js loads once the section is a screen or two away and then stays (no GL context churn); it only renders
  // frames while the section is actually on screen
  const [near, setNear] = useState(false), [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const pre = new IntersectionObserver(([en]) => { if (en.isIntersecting) { setNear(true); pre.disconnect() } }, { rootMargin: '1500px 0px' })
    const vis = new IntersectionObserver(([en]) => setSeen(en.isIntersecting))
    pre.observe(el); vis.observe(el)
    return () => { pre.disconnect(); vis.disconnect() }
  }, [])
  const w = (a: number, b: number) => (v: number) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x) }
  const e = [useTransform(u2, (v) => (rich ? 1 - w(0.34, 0.46)(v) : 1)), useTransform(u2, (v) => (rich ? w(0.34, 0.46)(v) * (1 - w(0.64, 0.76)(v)) : 0)), useTransform(u2, (v) => (rich ? w(0.64, 0.76)(v) : 0))]
  const closing = useTransform(u2, (v) => (rich ? w(0.86, 0.97)(v) : 1))
  return (
    <section ref={ref} className="relative bg-ink" style={{ height: rich ? '380vh' : 'auto' }}>
      <div className={rich ? 'sticky top-0 flex flex-col overflow-hidden sm:justify-center px-[max(24px,calc((100%-880px)/2))]' : 'px-[max(24px,calc((100%-880px)/2))] py-14'} style={{ height: rich ? '100dvh' : 'auto', paddingTop: rich ? 'max(84px, 10dvh)' : undefined }}>
        <h2 className="!font-sans font-medium !tracking-normal leading-[1.15]" style={{ fontSize: 'clamp(26px, 7.6vw, 34px)' }}><span className="!text-white">Enterprise-grade delivery, sized </span><span className="!text-purple">to your scale</span></h2>
        <div className="relative -mx-6 mt-2" style={{ height: 'min(46dvh, 100vw)' }}>
          {near ? (
            <Suspense fallback={<FieldShimmer />}><ScaleCanvasM prog={u2} run={seen} /></Suspense>
          ) : <FieldShimmer />}
        </div>
        <div className="mt-1">
          {STAGES.map((st, i) => (
            <motion.div key={st.t} className="flex items-baseline gap-3" style={{ opacity: useTransform(e[i], (v) => 0.32 + 0.68 * v) }}>
              <span className="tabular-nums font-body text-[12px] font-medium text-[#ffd166]">0{i + 1}</span>
              <span className="font-sans text-[22px] font-medium leading-[1.5] text-white">{st.t}</span>
            </motion.div>
          ))}
        </div>
        <motion.div className="mt-4" style={{ opacity: closing }}>
          <Link to="/solutions/who-we-help" className="inline-flex items-center gap-2 font-sans text-[16px] font-medium text-[#ffd166]"><span className="h-2 w-2 rounded-full bg-[#ffd166]" />Who We Help <span aria-hidden>→</span></Link>
        </motion.div>
      </div>
    </section>
  )
}

function OrbRider() {
  // read every frame (not on scroll events): the circle's own scale updates in the same frame, so reading on scroll
  // would use last frame's size
  const st = useMotionValue({ x: 0, y: 0, r: 0, o: 0 })
  // ...but only while something moves: it keeps going a few frames after the scroll settles (the circle's scale
  // catches up), then rests, so a still page costs nothing (it read layout every frame before)
  const idle = useRef({ sy: -1, w: 0, h: 0, quiet: 0 })
  useAnimationFrame(() => {
    const q = idle.current, sy = window.scrollY
    if (sy !== q.sy || window.innerWidth !== q.w || window.innerHeight !== q.h) { q.sy = sy; q.w = window.innerWidth; q.h = window.innerHeight; q.quiet = 0 }
    else if (++q.quiet > 8) return
    st.set(calc(sy))
  })
  const calc = (sy: number) => {
    if (!rich) return { x: 0, y: 0, r: 0, o: 0 }
    const deck = document.querySelector('[data-deck]') as HTMLElement | null, core = document.getElementById('orb-core'), end = document.getElementById('dot-end')
    if (!deck || !core) return { x: 0, y: 0, r: 0, o: 0 }
    const vw = window.innerWidth, vh = window.innerHeight
    const t0 = deck.offsetTop + HAND * (deck.offsetHeight - vh) // same instant the deck's circle hides
    // one object: in the same frame the orb appears, the deck's circle is hidden (and shown again if you scroll back)
    if (sy >= t0) {
      if (!orbFrom.set) { const c0 = core.getBoundingClientRect(); orbFrom.x = c0.left + c0.width / 2; orbFrom.y = c0.top + c0.height / 2; orbFrom.r = c0.width / 2; orbFrom.set = true }
      if (core.style.visibility !== 'hidden') core.style.visibility = 'hidden'
    } else { orbFrom.set = false; if (core.style.visibility) core.style.visibility = '' }
    if (sy < t0) return { x: 0, y: 0, r: 0, o: 0 }
    const cx = orbFrom.x, cy = orbFrom.y
    const lane = { x: vw - 12, y: vh * (0.25 + 0.5 * Math.min(1, Math.max(0, (sy - t0) / Math.max(1, document.documentElement.scrollHeight - vh - t0)))) }
    const k = Math.min(1, Math.max(0, (sy - t0) / (vh * 0.7))), e = k * k * (3 - 2 * k)
    let x = cx + (lane.x - cx) * e, y = cy + (lane.y - cy) * e + Math.sin(Math.PI * e) * vh * 0.08, r = orbFrom.r + (7.5 - orbFrom.r) * e
    if (end) {
      const left = document.documentElement.scrollHeight - vh - sy, d0 = Math.min(1, Math.max(0, 1 - left / (vh * 0.7))), d = d0 * d0 * (3 - 2 * d0)
      const er = end.getBoundingClientRect()
      x += (er.left + er.width / 2 - x) * d; y += (er.top + er.height / 2 - y) * d; r += (er.width / 2 - r) * d
    }
    return { x, y, r, o: Math.min(1, (sy - t0) / (vh * 0.05)) }
  }
  const style = { left: useTransform(st, (v) => v.x - v.r), top: useTransform(st, (v) => v.y - v.r), width: useTransform(st, (v) => 2 * v.r), height: useTransform(st, (v) => 2 * v.r), opacity: useTransform(st, (v) => v.o) }
  return <motion.div aria-hidden className="pointer-events-none fixed z-[46] rounded-full" style={{ ...style, background: 'radial-gradient(circle at 35% 30%, #d9c8ff 0%, #8b62d8 28%, #5a33b0 62%, #2c1760 100%)', boxShadow: '0 0 14px rgba(169,141,221,.55)' }} />
}

export default function Mobile() {
  // hero scroll: the sphere sinks and shrinks as you leave the hero, the tags fade before the next section
  const { scrollY } = useScroll()
  const hp = useTransform(scrollY, (y) => (rich ? Math.min(1, y / (window.innerHeight * 0.9)) : 0))
  const sphY = useTransform(hp, (p) => `${p * 26}%`)
  const tagFade = useTransform(hp, (p) => 1 - Math.min(1, Math.max(0, (p - 0.06) * 4)))
  const [G, setG] = useState(heroGeo)
  useEffect(() => { const f = () => setG(heroGeo()); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f) }, [])
  const tab = G === TABLET
  return (
    <div className="landing overflow-x-clip bg-pale">
      {/* hero: the desktop hero on a 390-unit portrait canvas. The same sphere art (glow + sphere) at the desktop's
          proportions, the content-doc copy, both buttons, and the four glass tags straddling the sphere's rim. */}
      <section className="relative overflow-x-clip bg-black" style={{ ['--m' as string]: `calc(min(100vw, ${G.cap}px) / ${G.base})` }}>
        <div className="relative mx-auto" style={{ width: `min(100vw, ${G.cap}px)`, height: m(G.H) }}>
          <motion.h1 className="absolute z-[47] text-center font-sans font-bold" style={{ left: m(G.h1[0]), right: m(G.h1[0]), top: m(G.h1[1]), fontSize: m(G.h1[2]), lineHeight: 1.1, letterSpacing: '-0.015em' }}
            initial={rich ? { opacity: 0, y: 22 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}>
            <span className="bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(90deg, #d9cdf3 0%, #ffffff 50%, #ece6fa 100%)' }}>Build your Global Capability Centre, </span>
            <span className="bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(90deg, #b7a2e0 0%, #d6caf1 60%, #c4b2ea 100%)' }}>right the first time.</span>
          </motion.h1>
          <motion.p className="absolute z-[47] text-center font-body text-white/90" style={{ left: m(G.p[0]), right: m(G.p[0]), top: m(G.p[1]), fontSize: m(G.p[2]), lineHeight: 1.5 }}
            initial={rich ? { opacity: 0, y: 18 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}>
            A launch is a milestone. A centre that keeps delivering business value is the outcome. Finism designs it around your operating objectives and stays accountable from first decision to scale.
          </motion.p>
          <motion.div className={`absolute z-[47] flex ${tab ? 'flex-row justify-center' : 'flex-col'}`} style={{ left: m(G.btn[0]), right: m(G.btn[0]), top: m(G.btn[1]), gap: m(tab ? 14 : 10) }}
            initial={rich ? { opacity: 0, y: 18 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}>
            <HeroBtn to="/plan-your-gcc/readiness-check" label="Plan a new GCC" cls="bg-white text-deep" arrow={IMG.arrowInk} />
            <HeroBtn to="/plan-your-gcc/strategy-session" label="Optimise an existing centre" cls="border border-solid border-white/45 bg-white/[.08] text-white" arrow={IMG.arrowWhite} />
          </motion.div>
          <motion.div className="pointer-events-none absolute inset-0 z-[47]" style={{ y: sphY }}>
          {(['Fragmented delivery', 'Unclear accountability', 'Not delivering what was planned', 'Difficulty scaling'] as const).map((t, i) => (
            <Tag key={t} i={i} x={G.tags[i][0]} y={G.tags[i][1]} rot={G.tags[i][2]} text={t} dot={i % 2 ? IMG.chipDotB : IMG.chipDotA} fade={tagFade} />
          ))}
          </motion.div>
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[22%]" style={{ background: 'linear-gradient(180deg, transparent, #241640)' }} />
      </section>

      {/* what makes Finism different: the desktop deck scene itself, pinned while it plays (see DeckScene) */}
      <DeckScene />
      <OrbRider />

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
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <IndiaOpen i={0} className="aspect-[495/400] overflow-hidden bg-[#d9d9d9]">
            <motion.img alt="A person typing on a laptop" src={IMG.indiaPhoto} loading="lazy" decoding="async" onLoad={loaded} className="shimmer h-full w-full object-cover" style={{ objectPosition: '70% 50%', transformOrigin: '60% 70%' }}
              initial={rich ? { scale: 1.2, filter: 'blur(8px)' } : false} whileInView={{ scale: 1.04, filter: 'blur(0px)' }} viewport={{ once: true, margin: '0px 0px -12% 0px' }} transition={{ duration: 1.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }} />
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
          <motion.h2 {...rise} className="!font-sans font-medium !tracking-normal leading-[1.2]" style={{ fontSize: 'clamp(28px, 8vw, 36px)' }}><span className="bg-clip-text !text-transparent" style={{ backgroundImage: 'linear-gradient(90deg, #f9f8f5 0%, #f9f8f5 45%, #cdb8ff 80%, #ffd166 100%)' }}>Ready to build a centre that keeps delivering?</span></motion.h2>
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
          <a href="mailto:contact@finismsolutions.com" onClick={openContact} className="font-body text-[13px] text-white/85 underline-offset-4 hover:text-[#ffd166] hover:underline">contact@finismsolutions.com</a>
          <p className="mt-1.5 font-body text-[12px] text-[#d4d4d4]/70">© 2026 Finism Solutions Pvt Ltd</p>
        </div>
      </section>
    </div>
  )
}
