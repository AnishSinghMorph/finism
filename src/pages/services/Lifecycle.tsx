import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { rich } from '../../components/rich'
import { stages } from '../../content'
import heroGrid from '../../assets/solutions/hero-grid.svg'
import { A as IMG } from '../landing/assets'

// Solutions (Figma "Solutions", node 143:2), told as one journey:
//   1. opening: the purple light comes down, the title rises, then a gold dot drops from the buttons onto the path
//   2. the dot travels the winding path; the stage beside it lights up (the white card in the design)
//   3. it leaves the purple block and falls into the light page, where it becomes the GCC core the blueprint builds on
// Performance rules: no CSS/SVG blur filters on anything large or anything that changes while scrolling; scroll work
// is transforms, opacity and SVG attributes only.

const ease = [0.22, 1, 0.36, 1] as const
const enter = (d: number) => (rich ? { initial: { opacity: 0, y: 26 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1, delay: d, ease } } : {})

// the block: background and the glow/grid live here (not in the hero), so nothing clips them into a hard edge.
// The glow is a plain radial gradient (the design's blurred 2283px circle, centre far above the page): cheap to paint.
export function DarkBlock({ children }: { children: ReactNode }) {
  return (
    <div className="relative overflow-clip rounded-b-[40px] bg-[#241640]">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0" style={{ height: 'max(70vw, 980px)', background: 'linear-gradient(180deg, #000 0%, #000 62%, #100a1d 71%, #180f2b 81%, rgba(31,19,56,.84) 88%, rgba(36,22,64,0) 100%)' }} />
      <motion.div aria-hidden className="pointer-events-none absolute left-1/2 rounded-full"
        style={{ width: 'max(170vw, 1400px)', aspectRatio: '1', top: 'calc(max(170vw, 1400px) * -0.71)', x: '-50%', background: 'radial-gradient(closest-side, #5b3899 0%, #5b3899 50%, rgba(91,56,153,.82) 62%, rgba(75,45,128,.45) 78%, rgba(59,31,112,.12) 90%, rgba(59,31,112,0) 100%)' }}
        initial={rich ? { opacity: 0, y: '-8%' } : false} animate={{ opacity: 1, y: '0%' }} transition={{ duration: 1.8, ease }} />
      <motion.img aria-hidden alt="" src={heroGrid} className="pointer-events-none absolute left-1/2 top-[1.8vw] w-[77.5vw] min-w-[700px] max-w-none -translate-x-1/2 [mask-image:radial-gradient(ellipse_62%_75%_at_50%_28%,#000_25%,transparent_78%)]"
        initial={rich ? { opacity: 0 } : false} animate={{ opacity: 0.75 }} transition={{ duration: 1.6, delay: 0.3, ease }} />
      <div className="relative">{children}</div>
    </div>
  )
}

export function SolutionsHero() {
  return (
    <section className="relative px-6 pb-20 pt-36 text-center lg:flex lg:min-h-[43.23vw] lg:flex-col lg:items-center lg:pb-0 lg:pt-[13.5vw]">
      <h1 className="mx-auto max-w-[760px] !font-sans font-bold !tracking-normal !text-white" style={{ fontSize: 'clamp(40px, 3.9vw, 75px)', lineHeight: 1.14 }}>
        {['Finism', 'across', 'the'].map((w, i) => <motion.span key={w} className="inline-block" {...enter(0.25 + i * 0.07)}>{w}&nbsp;</motion.span>)}
        <br />
        {['whole', 'GCC'].map((w, i) => <motion.span key={w} className="inline-block" {...enter(0.46 + i * 0.07)}>{w}&nbsp;</motion.span>)}
        <motion.span className="inline-block bg-clip-text text-transparent" {...enter(0.62)}
          style={{ backgroundImage: 'linear-gradient(100deg, #fff 0%, #e3d8ff 22%, #a98ddd 55%, #6d3fc0 100%)' }}>lifecycle</motion.span>
      </h1>
      <motion.p {...enter(0.8)} className="mx-auto mt-6 max-w-[582px] font-body text-[17px] leading-[1.45] text-white/90 lg:text-[clamp(17px,1.05vw,20px)]">Three stages, six capabilities. Each stage ends in an outcome you can measure.</motion.p>
      <motion.div {...enter(0.92)} className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link to="/plan-your-gcc/readiness-check" className="group inline-flex h-[53px] items-center gap-2 rounded-full bg-white px-7 font-sans text-[16px] font-bold text-deep transition-transform duration-300 hover:-translate-y-0.5">Plan a new GCC<img alt="" src={IMG.arrowInk} className="h-5 w-5 transition-transform duration-300 group-hover:rotate-45" /></Link>
        <Link to="/plan-your-gcc/strategy-session" className="group inline-flex h-[53px] items-center gap-2 rounded-full border border-solid border-white px-7 font-sans text-[16px] font-bold text-white transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-white/10">Optimise an existing centre<img alt="" src={IMG.arrowWhite} className="h-5 w-5 transition-transform duration-300 group-hover:rotate-45" /></Link>
      </motion.div>
    </section>
  )
}

// ---------- the stage path ----------
// The design's path on a 1600 x 1642 canvas whose origin is the page's (200, 830). Card boxes and radii from the design.
const W = 1600, H = 1642
const PATH = 'M2.5 0 V484.5 A168.5 168.5 0 0 0 171 653 H712.5 A168.25 168.25 0 0 1 712.5 989.5 H171 A168.5 168.5 0 0 0 2.5 1158 V1641.5'
const CARDS = [
  { x: 32, y: 266, r: [20, 20, 20, 155], pad: [43, 40] },
  { x: 911, y: 642, r: [175, 20, 20, 175], pad: [92, 87] },
  { x: 32, y: 1022, r: [155, 20, 20, 20], pad: [88, 56] },
] as const
const u = (n: number) => `calc(${n} * 100cqw / ${W})`
// the stage beside the dot, from how far along the path it is (path units)
const activeAt = (L: number) => (L < 180 ? -1 : L < 1000 ? 0 : L < 2000 ? 1 : 2)

function StageCard({ i, on, seen, style, className = '' }: { i: number; on: boolean; seen: boolean; style?: React.CSSProperties; className?: string }) {
  const st = stages[i]
  return (
    <motion.div style={style}
      initial={rich ? { opacity: 0, y: 40 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -10% 0px' }} transition={{ duration: 0.9, ease }}
      className={`overflow-hidden border border-solid transition-[background-color,box-shadow,border-color,translate] duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${on ? '-translate-y-1 border-white bg-white shadow-[0_0_0_3px_rgba(255,255,255,.28),0_0_40px_rgba(255,255,255,.38),0_34px_60px_-24px_rgba(0,0,0,.55)]' : `bg-[#2e1e52]/80 ${seen ? 'border-[#ffd166]/30 shadow-[0_0_0_1px_rgba(255,209,102,.18),0_0_18px_rgba(186,162,229,.22),0_30px_60px_-26px_rgba(0,0,0,.5)]' : 'border-white/10 shadow-[0_0_0_2px_rgba(186,162,229,.3),0_0_20px_rgba(186,162,229,.28),0_30px_60px_-26px_rgba(0,0,0,.5)]'}`} ${className}`}>
      <span className={`absolute right-[4.5%] top-[3.4%] font-body font-semibold leading-none transition-colors duration-700 ${on ? 'text-[#3b1f70]/20' : 'text-white/20'}`} style={{ fontSize: 'var(--num)' }}>0{i + 1}</span>
      <p className="flex items-center gap-2 font-sans font-medium text-[#8a5fe0]" style={{ fontSize: 'var(--lbl)' }}>
        Stage {i + 1}
        <span aria-hidden className={`h-[.4em] w-[.4em] rounded-full bg-[#ffd166] transition-[opacity,scale] duration-500 ${on ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`} />
      </p>
      <h3 className={`mt-[.45em] font-sans font-bold uppercase !tracking-normal transition-colors duration-700 ${on ? '!text-black' : '!text-white'}`} style={{ fontSize: 'var(--ttl)' }}>{st.title}</h3>
      <p className={`mt-[.6em] max-w-[22em] font-body leading-[1.2] transition-colors duration-700 ${on ? 'text-black/75' : 'text-white/85'}`} style={{ fontSize: 'var(--txt)' }}>{st.body}</p>
      <div className={`relative my-[1em] h-px max-w-[30em] overflow-hidden transition-colors duration-700 ${on ? 'bg-black/15' : 'bg-white/20'}`} style={{ fontSize: 'var(--txt)' }}>
        <span className={`absolute inset-y-0 left-0 w-full origin-left bg-[#6d3fc0] transition-[scale] duration-[1200ms] ease-[cubic-bezier(.22,1,.36,1)] ${on ? 'scale-x-100' : 'scale-x-0'}`} />
      </div>
      <p className={`max-w-[28em] font-body leading-[1.2] transition-colors duration-700 ${on ? 'text-black' : 'text-white'}`} style={{ fontSize: 'var(--txt)' }}><span className="font-semibold">Outcome:</span> {st.outcome}</p>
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
  useMotionValueEvent(len, 'change', (v) => {
    const p = path.current, d = dot.current; if (!p || !d) return
    const L = v * p.getTotalLength(), pt = p.getPointAtLength(L)
    d.setAttribute('transform', `translate(${pt.x} ${pt.y})`)
    d.style.opacity = v > 0.002 && v < 0.999 ? '1' : '0' // at the very end the hand-off dot takes over
    const a = activeAt(L); setAct((o) => (o === a ? o : a))
  })
  return (
    <div ref={box} className="relative hidden [container-type:inline-size] lg:block"
      style={{ width: 'min(83.333%, 1600px)', marginLeft: 'max(10.417%, calc(50% - 760px))', aspectRatio: `${W} / ${H}`, ['--num' as string]: `max(54px, ${u(96)})`, ['--lbl' as string]: `max(14px, ${u(20)})`, ['--ttl' as string]: `max(18px, ${u(28)})`, ['--txt' as string]: `max(13px, ${u(16)})` }}>
      <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible" fill="none">
        <defs>
          <radialGradient id="sol-bead" cx=".5" cy=".5" r=".5" fx=".34" fy=".28"><stop offset="0" stopColor="#fff" /><stop offset=".12" stopColor="#e7dcfb" /><stop offset=".34" stopColor="#b69af0" /><stop offset=".62" stopColor="#7c4fd6" /><stop offset=".88" stopColor="#4a2a8c" /><stop offset="1" stopColor="#321b62" /></radialGradient>
          <linearGradient id="sol-trail" x1="0" y1="0" x2="0" y2={H} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#6a4fb8" /><stop offset=".5" stopColor="#8b5cf6" /><stop offset="1" stopColor="#b79cf0" /></linearGradient>
        </defs>
        <path d={PATH} stroke="#fff" strokeOpacity=".22" strokeWidth="5" />
        {/* the lit trail: a wide soft stroke under a sharp one (no blur filter: nothing to re-rasterise each frame) */}
        <motion.path d={PATH} stroke="#8b5cf6" strokeOpacity=".22" strokeWidth="22" strokeLinecap="round" style={{ pathLength: len }} />
        <motion.path ref={path} d={PATH} stroke="url(#sol-trail)" strokeWidth="6" strokeLinecap="round" style={{ pathLength: len }} />
        <Drop />
        <g ref={dot} style={{ opacity: 0, transition: 'opacity .25s' }} transform="translate(2.5 0)">
          <circle r="18" fill="#a98ddd" opacity=".22" />
          <circle r="11" fill="url(#sol-bead)" />
        </g>
      </svg>
      {CARDS.map((c, i) => (
        <StageCard key={i} i={i} on={act === i} seen={act > i} className="absolute"
          style={{ left: u(c.x), top: u(c.y), width: u(687), height: u(355), borderRadius: c.r.map(u).join(' '), paddingTop: u(c.pad[0]), paddingLeft: u(c.pad[1]), paddingRight: u(40) }} />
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
    <div ref={box} className="relative mx-auto max-w-[687px] pl-9 lg:hidden" style={{ ['--num' as string]: '52px', ['--lbl' as string]: '15px', ['--ttl' as string]: '19px', ['--txt' as string]: '14.5px' }}>
      <div aria-hidden className="absolute bottom-0 left-[9px] top-0 w-[3px] rounded-full bg-white/20" />
      <motion.div aria-hidden className="absolute left-[9px] top-0 w-[3px] rounded-full bg-gradient-to-b from-[#6a4fb8] via-[#8b5cf6] to-[#b79cf0] shadow-[0_0_12px_rgba(139,92,246,.7)]" style={{ height: top }} />
      <motion.span aria-hidden className="bead absolute left-[10.5px] h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2" style={{ top, opacity: dotO }} />
      <div className="flex flex-col gap-6">
        {[0, 1, 2].map((i) => (
          <div key={i} ref={(el) => { cards.current[i] = el }}>
            <StageCard i={i} on={rich ? act === i : false} seen={act > i} className="relative p-6 pr-5"
              style={{ borderRadius: ['20px 20px 20px 64px', '64px 20px 20px 64px', '64px 20px 20px 20px'][i], paddingLeft: i === 1 ? 36 : 24, paddingTop: i === 0 ? 24 : 34 }} />
          </div>
        ))}
      </div>
      <i data-path-end aria-hidden className="absolute bottom-0 left-[10.5px]" />
    </div>
  )
}

export function StagePath() {
  return (
    <section className="relative px-5 pb-24 sm:px-8 lg:px-0 lg:pb-0">
      <DesktopPath />
      <StackedPath />
    </section>
  )
}

// ---------- the hand-off ----------
// One gold dot, fixed on screen: it leaves the end of the stage path (live position of the visible [data-path-end])
// and falls in an arc onto the top of the blueprint's axis (live position of [data-bp-stage]), where it becomes the
// pen that draws the blueprint. Driven by where the path end is on screen; hidden outside the hand-off. Sets --bp-dot so the blueprint's own
// centre point appears only once the dot has landed.
export function HandOff() {
  const el = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = document.documentElement
    if (!rich) { root.style.setProperty('--bp-dot', '1'); return }
    let raf = 0
    const tick = () => {
      raf = 0
      const d = el.current
      const end = [...document.querySelectorAll<HTMLElement>('[data-path-end]')].find((n) => n.offsetParent)
      const bp = document.querySelector<HTMLElement>('[data-bp-stage]')
      if (!d || !end || !bp) return
      const vh = window.innerHeight, a = end.getBoundingClientRect(), b = bp.getBoundingClientRect()
      const top = (bp.closest('[data-no-dot]') as HTMLElement | null)?.getBoundingClientRect().top ?? 0
      const ax = a.left, ay = a.top, bx = b.left + b.width / 2, by = b.top + b.height * 0.048 // the top of the blueprint's axis
      // 0 when the path end is at the middle of the screen (the path is complete), 1 when the blueprint pins
      const gone = vh * 0.5 - ay, s = Math.min(1, Math.max(0, gone / Math.max(1, gone + Math.max(0, top))))
      // a fall: it drifts across early (ease-out) and drops late (ease-in), like something let go of
      const x = ax + (bx - ax) * (1 - (1 - s) * (1 - s)), y = ay + (by - ay) * s * s
      const live = s > 0 && s < 1
      d.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
      d.style.opacity = live ? '1' : '0'
      root.style.setProperty('--bp-dot', s >= 1 ? '1' : '0')
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(tick) }
    tick()
    window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on); root.style.removeProperty('--bp-dot') }
  }, [])
  return (
    <div ref={el} aria-hidden className="bead pointer-events-none fixed left-0 top-0 z-40 h-4 w-4 opacity-0" />
  )
}
