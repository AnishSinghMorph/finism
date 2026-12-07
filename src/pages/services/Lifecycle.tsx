import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { rich } from '../../components/rich'
import { stages } from '../../content'
import linkOnLight from '../../assets/solutions/link-icon-on-light.svg'
import linkOnDark from '../../assets/solutions/link-icon-on-dark.svg'

// Solutions (Figma "Solutions", node 143:2), told as one journey:
//   1. opening: the purple light comes down, the title rises, then a gold dot drops from the buttons onto the path
//   2. the dot travels the winding path; the stage beside it lights up (the white card in the design)
//   3. the dot falls from the path's end onto the capability deck's orb
// Performance rules: no CSS/SVG blur filters on anything large or anything that changes while scrolling; scroll work
// is transforms, opacity and SVG attributes only.

export { DarkBlock } from '../../components/DarkHero'

const ease = [0.22, 1, 0.36, 1] as const
const enter = (d: number) => (rich ? { initial: { opacity: 0, y: 26 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1, delay: d, ease } } : {})

export function SolutionsHero() {
  return (
    <section className="relative px-6 pb-20 pt-36 text-center lg:flex lg:min-h-[36.46vw] lg:flex-col lg:items-center lg:pb-0 lg:pt-[13.5vw]">
      <h1 className="mx-auto max-w-[760px] !font-sans font-bold !tracking-normal !text-white" style={{ fontSize: 'clamp(40px, 3.9vw, 75px)', lineHeight: 1.14 }}>
        {/* normal spaces between the words (not non-breaking ones inside them), so a line never keeps a trailing space and stays centred */}
        {['Finism', 'across', 'the'].map((w, i) => <span key={w}>{i > 0 && ' '}<motion.span className="inline-block" {...enter(0.25 + i * 0.07)}>{w}</motion.span></span>)}
        <br />
        {['whole', 'GCC'].map((w, i) => <span key={w}>{i > 0 && ' '}<motion.span className="inline-block" {...enter(0.46 + i * 0.07)}>{w}</motion.span></span>)}
        {' '}
        <motion.span className="inline-block bg-clip-text text-transparent" {...enter(0.62)}
          style={{ backgroundImage: 'linear-gradient(100deg, #fff 0%, #e3d8ff 22%, #a98ddd 55%, #6d3fc0 100%)' }}>lifecycle</motion.span>
      </h1>
      <motion.p {...enter(0.8)} className="mx-auto mt-6 max-w-[582px] font-body text-[17px] leading-[1.45] text-white/90 lg:text-[clamp(17px,1.05vw,20px)]">Three stages, six capabilities. Each stage ends in an outcome you can measure.</motion.p>
    </section>
  )
}

// ---------- the stage path ----------
// The design's path on a 1600 x 1642 canvas whose origin is the page's (200, 700). Card boxes and radii from the design
// (Figma "Solutions", node 236:6): 612 x 318, one big corner each; card 1 reads right-aligned (its big corner is bottom-left).
const W = 1600, H = 1642
const PATH = 'M2.5 0 V484.5 A168.5 168.5 0 0 0 171 653 H712.5 A168.25 168.25 0 0 1 712.5 989.5 H171 A168.5 168.5 0 0 0 2.5 1158 V1641.5'
const CARDS = [
  { x: 32, y: 303, r: [20, 20, 20, 155], top: 54, side: 38, right: true },
  { x: 911, y: 642, r: [175, 20, 20, 20], top: 56, side: 72, right: false },
  { x: 32, y: 1022, r: [155, 20, 20, 20], top: 52, side: 56, right: false },
] as const
const u = (n: number) => `calc(${n} * 100cqw / ${W})`
// the stage beside the dot, from how far along the path it is (path units)
const activeAt = (L: number) => (L < 180 ? -1 : L < 1000 ? 0 : L < 2000 ? 1 : 2)
// each stage's capabilities as tags: the wireframe's list, split
const tags = (body: string) => body.replace(/\.$/, '').split(', ').map((t) => t[0].toUpperCase() + t.slice(1))

function StageCard({ i, on, seen, right = false, style, className = '' }: { i: number; on: boolean; seen: boolean; right?: boolean; style?: React.CSSProperties; className?: string }) {
  const st = stages[i]
  return (
    <motion.div style={style}
      initial={rich ? { opacity: 0, y: 40 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -10% 0px' }} transition={{ duration: 0.9, ease }}
      className={`flex flex-col overflow-hidden border border-solid transition-[background-color,box-shadow,border-color,translate] duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${right ? 'items-end text-right' : 'items-start'} ${on ? '-translate-y-1 border-white bg-white shadow-[0_0_0_3px_rgba(255,255,255,.28),0_0_40px_rgba(255,255,255,.38),0_34px_60px_-24px_rgba(0,0,0,.55)]' : `bg-[#2e1e52]/80 ${seen ? 'border-[#ffd166]/30 shadow-[0_0_0_1px_rgba(255,209,102,.18),0_0_18px_rgba(186,162,229,.22),0_30px_60px_-26px_rgba(0,0,0,.5)]' : 'border-white/10 shadow-[0_0_0_2px_rgba(186,162,229,.3),0_0_20px_rgba(186,162,229,.28),0_30px_60px_-26px_rgba(0,0,0,.5)]'}`} ${className}`}>
      <span className={`absolute top-[3.4%] font-body font-semibold leading-none transition-colors duration-700 ${right ? 'left-[4.5%]' : 'right-[4.5%]'} ${on ? 'text-[#3b1f70]/22' : 'text-white/22'}`} style={{ fontSize: 'var(--num)' }}>0{i + 1}</span>
      <p className="relative flex items-center gap-2 font-sans font-medium uppercase text-[#6d3fc0]" style={{ fontSize: 'var(--lbl)' }}>
        {right && <span aria-hidden className={`h-[.4em] w-[.4em] rounded-full bg-[#ffd166] transition-[opacity,scale] duration-500 ${on ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`} />}
        Stage {i + 1}
        {!right && <span aria-hidden className={`h-[.4em] w-[.4em] rounded-full bg-[#ffd166] transition-[opacity,scale] duration-500 ${on ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`} />}
      </p>
      <h3 className={`relative mt-[.3em] font-sans font-bold !tracking-normal transition-colors duration-700 ${on ? '!text-black' : '!text-white'}`} style={{ fontSize: 'var(--ttl)' }}>{st.title}</h3>
      <ul className={`relative mt-[.9em] flex max-w-[27.5em] flex-wrap gap-x-[.375em] gap-y-[.44em] ${right ? 'justify-end' : ''}`} style={{ fontSize: 'var(--txt)' }}>
        {tags(st.body).map((t, k) => (
          <li key={t} className={`rounded-full border-[1.5px] border-solid border-white/40 px-[1em] py-[.38em] font-body leading-[1.17] text-white transition-[background-color,opacity,translate] duration-500 ${on ? 'bg-[rgba(109,63,192,.6)]' : 'bg-[rgba(109,63,192,.4)]'}`}
            style={{ transitionDelay: on ? `${k * 45}ms` : '0ms' }}>{t}</li>
        ))}
      </ul>
      {/* what the stage ends with */}
      <p className={`relative mt-[.7em] max-w-[30em] font-body leading-[1.35] transition-colors duration-700 ${on ? 'text-black' : 'text-white'}`} style={{ fontSize: 'var(--txt)' }}>
        <span className={`mr-[.5em] font-semibold uppercase tracking-[0.08em] ${on ? 'text-[#6d3fc0]' : 'text-[#ffd166]'}`}>Outcome</span>{st.outcome}
      </p>
      <Link to={st.to} className={`group relative mt-auto flex items-center pt-[.75em] gap-[.5em] font-body font-medium transition-colors duration-700 ${on ? 'text-black' : 'text-white'}`} style={{ fontSize: 'var(--lnk)' }}>
        {st.cta}
        <img alt="" src={on ? linkOnLight : linkOnDark} className="h-[1.72em] w-[1.72em] transition-transform duration-300 group-hover:rotate-45" />
      </Link>
    </motion.div>
  )
}

// the opening clip's last beat: the dot drops onto the start of the path and lands with one ring
function Drop() {
  if (!rich) return null
  return (
    <g>
      <motion.circle r="11" fill="url(#sol-bead)" initial={{ cy: -150, opacity: 0 }} animate={{ cy: 0, opacity: [0, 1, 1, 0] }} transition={{ duration: 1.3, delay: 1.3, ease: [0.5, 0, 0.75, 0], opacity: { duration: 1.6, delay: 1.3, times: [0, 0.15, 0.8, 1] } }} />
      <motion.circle r="11" fill="none" stroke="#cdb8ff" strokeWidth="1.5" initial={{ scale: 1, opacity: 0 }} animate={{ scale: [1, 3], opacity: [0.7, 0] }} transition={{ duration: 1.1, delay: 2.6, ease: 'easeOut' }} />
    </g>
  )
}

function DesktopPath() {
  const box = useRef<HTMLDivElement>(null), path = useRef<SVGPathElement>(null), dot = useRef<SVGGElement>(null)
  const { scrollYProgress: t } = useScroll({ target: box, offset: ['start 50%', 'end 50%'] })
  const len = useTransform(t, (v) => (rich ? v : 1))
  const [act, setAct] = useState(-1)
  const total = useRef(0) // the path never changes: measure its length once, not on every scroll frame
  useMotionValueEvent(len, 'change', (v) => {
    const p = path.current, d = dot.current; if (!p || !d) return
    const L = v * (total.current ||= p.getTotalLength()), pt = p.getPointAtLength(L)
    d.setAttribute('transform', `translate(${pt.x} ${pt.y})`)
    d.style.opacity = v > 0.002 && v < 0.999 ? '1' : '0' // at the very end the hand-off dot takes over
    const a = activeAt(L); setAct((o) => (o === a ? o : a))
  })
  return (
    <div ref={box} className="relative ml-12 hidden w-[calc(100%-96px)] [container-type:inline-size] min-[1180px]:block min-[1440px]:ml-[max(10.417%,calc(50%-760px))] min-[1440px]:w-[min(83.333%,1600px)]"
      style={{ aspectRatio: `${W} / ${H}`, ['--num' as string]: u(96), ['--lbl' as string]: u(20), ['--ttl' as string]: u(28), ['--txt' as string]: u(16), ['--lnk' as string]: u(14) }}>
      <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible" fill="none">
        <defs>
          <radialGradient id="sol-bead" cx=".5" cy=".5" r=".5" fx=".35" fy=".3"><stop offset="0" stopColor="#7a52dc" /><stop offset=".3" stopColor="#5a33a8" /><stop offset=".7" stopColor="#36206e" /><stop offset="1" stopColor="#241248" /></radialGradient>
          <radialGradient id="sol-rim" cx=".5" cy=".5" r=".5"><stop offset=".72" stopColor="#a88cf2" stopOpacity="0" /><stop offset=".92" stopColor="#a88cf2" stopOpacity=".35" /><stop offset="1" stopColor="#c4b2fc" stopOpacity=".7" /></radialGradient>
          <radialGradient id="sol-glint" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset=".42" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
          <linearGradient id="sol-trail" x1="0" y1="0" x2="0" y2={H} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#6a4fb8" /><stop offset=".5" stopColor="#8b5cf6" /><stop offset="1" stopColor="#b79cf0" /></linearGradient>
        </defs>
        <path d={PATH} stroke="#fff" strokeOpacity=".22" strokeWidth="5" />
        {/* the lit trail: a wide soft stroke under a sharp one (no blur filter: nothing to re-rasterise each frame) */}
        <motion.path d={PATH} stroke="#8b5cf6" strokeOpacity=".22" strokeWidth="22" strokeLinecap="round" style={{ pathLength: len }} />
        <motion.path ref={path} d={PATH} stroke="url(#sol-trail)" strokeWidth="6" strokeLinecap="round" style={{ pathLength: len }} />
        <Drop />
        <g ref={dot} style={{ opacity: 0, transition: 'opacity .25s' }} transform="translate(2.5 0)">
          <circle r="11" fill="url(#sol-bead)" />
          <circle r="11" fill="url(#sol-rim)" />
          <circle cx="-4" cy="-4.8" r="3" fill="url(#sol-glint)" />
        </g>
      </svg>
      {CARDS.map((c, i) => (
        <StageCard key={i} i={i} on={act === i} seen={act > i} right={c.right} className="absolute"
          style={{ left: u(c.x), top: u(c.y), width: u(612), minHeight: u(318), borderRadius: c.r.map(u).join(' '), paddingTop: u(c.top), paddingBottom: u(20), [c.right ? 'paddingRight' : 'paddingLeft']: u(c.side), [c.right ? 'paddingLeft' : 'paddingRight']: u(40) }} />
      ))}
      <i data-path-end aria-hidden className="absolute bottom-0" style={{ left: u(2.5) }} />
    </div>
  )
}

// phones and tablets: the cards stacked along a straight line; the same draw, travelling dot and lit card
function StackedPath() {
  const box = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const { scrollYProgress: t } = useScroll({ target: box, offset: ['start 55%', 'end 55%'] })
  const [act, setAct] = useState(-1)
  useMotionValueEvent(t, 'change', () => {
    const mid = window.innerHeight * 0.55
    let a = -1
    cards.current.forEach((el, i) => { if (el && el.getBoundingClientRect().top < mid) a = i })
    setAct((o) => (o === a ? o : a))
  })
  const top = useTransform(t, (v) => `${(rich ? v : 1) * 100}%`)
  const dotO = useTransform(t, (v) => (v > 0.002 && v < 0.999 ? 1 : 0))
  return (
    <div ref={box} className="relative mx-auto max-w-[687px] pl-9 min-[1180px]:hidden" style={{ ['--num' as string]: '52px', ['--lbl' as string]: '15px', ['--ttl' as string]: '19px', ['--txt' as string]: '14px', ['--lnk' as string]: '14px' }}>
      <div aria-hidden className="absolute bottom-0 left-[9px] top-0 w-[3px] rounded-full bg-white/20" />
      <motion.div aria-hidden className="absolute left-[9px] top-0 w-[3px] rounded-full bg-gradient-to-b from-[#6a4fb8] via-[#8b5cf6] to-[#b79cf0] shadow-[0_0_12px_rgba(139,92,246,.7)]" style={{ height: top }} />
      <motion.span aria-hidden className="bead absolute left-[10.5px] h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2" style={{ top, opacity: dotO }} />
      <div className="flex flex-col gap-6">
        {[0, 1, 2].map((i) => (
          <div key={i} ref={(el) => { cards.current[i] = el }}>
            <StageCard i={i} on={rich ? act === i : false} seen={act > i} className="relative gap-0 p-6 pr-5 [&>a]:mt-5"
              style={{ borderRadius: ['20px 20px 20px 64px', '64px 20px 20px 20px', '64px 20px 20px 20px'][i], paddingLeft: i === 0 ? 24 : 36, paddingTop: 48, paddingBottom: i === 0 ? 40 : 24 }} />
          </div>
        ))}
      </div>
      <i data-path-end aria-hidden className="absolute bottom-0 left-[10.5px]" />
    </div>
  )
}

export function StagePath() {
  return (
    <section className="relative px-5 pb-24 sm:px-8 min-[1180px]:px-0 min-[1180px]:pb-0">
      <DesktopPath />
      <StackedPath />
    </section>
  )
}

// ---------- the hand-off ----------
// One orb, fixed on screen: it leaves the end of the path and falls onto the capability deck's orb ([data-cap-dot]),
// which shows only once it has landed (--cap-dot). Driven by where the path end is on screen; hidden outside the hand-off.
export function HandOff() {
  const el = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = document.documentElement
    if (!rich) return
    let raf = 0
    // the visible path end and deck orb (desktop and phone layouts each have one): looked up once and again on resize,
    // not on every scroll frame (that forced a layout per frame)
    let end: HTMLElement | undefined, bp: HTMLElement | undefined, dot = '', op = ''
    const find = () => {
      end = [...document.querySelectorAll<HTMLElement>('[data-path-end]')].find((n) => n.offsetParent)
      bp = [...document.querySelectorAll<HTMLElement>('[data-cap-dot]')].find((n) => n.offsetParent)
    }
    const tick = () => {
      raf = 0
      const d = el.current
      if (!end || !bp) find()
      if (!d || !end || !bp) return
      const vh = window.innerHeight, a = end.getBoundingClientRect(), b = bp.getBoundingClientRect()
      const sec = bp.closest('[data-cap]') as HTMLElement | null
      // it lands when the deck holds (desktop) or when the first card is a third of the way up (phones)
      const top = sec && sec.offsetHeight > vh * 2 ? sec.getBoundingClientRect().top : b.top - vh * 0.35
      const ax = a.left + 2, ay = a.top, bx = b.left + b.width / 2, by = b.top + b.height / 2
      // 0 when the path end is at the middle of the screen (the path is complete), 1 when it lands
      const gone = vh * 0.5 - ay, s = Math.min(1, Math.max(0, gone / Math.max(1, gone + Math.max(0, top))))
      // it drops first, then drifts across onto the orb
      const x = ax + (bx - ax) * s * s, y = ay + (by - ay) * (1 - (1 - s) * (1 - s))
      const live = s > 0 && s < 1
      d.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
      const o = live ? '1' : '0'
      if (o !== op) { d.style.opacity = o; op = o }
      // a custom property on <html> restyles the whole page, so it is written only when it actually changes
      const v = s >= 1 ? '1' : '0'
      if (v !== dot) { root.style.setProperty('--cap-dot', v); dot = v }
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(tick) }
    const resize = () => { find(); on() }
    tick()
    window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', resize)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', resize); root.style.removeProperty('--cap-dot') }
  }, [])
  return (
    <div ref={el} aria-hidden className="bead pointer-events-none fixed left-0 top-0 z-40 h-4 w-4 opacity-0" />
  )
}
