import { smooth } from '../../components/useSmoothScroll'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, motionValue, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react'
import { rich } from '../../components/rich'
import { jumpTo } from '../../components/useSmoothScroll'
import { A as IMG } from './assets'
import { A, R, u, fs, FIG_SHADOW } from './u'
import { deckC, deckD, deckFill, CORE, CARD_P, CARD_ORDER, CORE_OUT, LAND, LINE_AT, MARK, SCANNER_FADE, SCAN, jPhoto, jState, orbs, qLayout, scanA, sm, surface, view, win, holdPx, heroLen, HOLD_TOTAL, effY, rawY } from './journey'

// DOM that moves with the orb journey. Everything is a pure function of P (journey.ts); nothing here re-renders on scroll.
// With reduced motion (`rich` false) the functions are not evaluated and the static design shows.

// bumps whenever the window/canvas changes size, so every scroll-driven value recomputes immediately (not on next scroll)
export const viewVer = motionValue(0)
export function useP(): MotionValue<number> {
  const { scrollY } = useScroll()
  return useTransform([scrollY, viewVer] as MotionValue<number>[], ([y]: number[]) => Math.max(0, effY(y) / view.u - heroLen()) + view.vhd / 2)
}
// 0..1 through the hero's intro scroll (the page is held while it plays)
export function useHero(): MotionValue<number> {
  const { scrollY } = useScroll()
  return useTransform([scrollY, viewVer] as MotionValue<number>[], ([y]: number[]) => (heroLen() ? Math.min(1, Math.max(0, y / view.u / heroLen())) : 1))
}
// P -> value, or the static fallback when motion is reduced
export function useJ<T>(P: MotionValue<number>, fn: (p: number) => T, still: T): MotionValue<T> {
  return useTransform(P, (p) => (rich ? fn(p) : still))
}
export function useViewSync(root: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = root.current!
    let first = true, lastU = el.clientWidth / 1920, lastVhd = window.innerHeight / lastU
    const set = () => {
      // keep the reader at the same point of the story: remember the design position before the size changes
      // (lastU/lastVhd are tracked here; view.* is also written every frame by the orb canvas)
      const y0 = effY(window.scrollY) / lastU, P0 = Math.max(0, y0 - heroLen()) + lastVhd / 2
      const u = el.clientWidth / 1920, vhd = window.innerHeight / u
      const changed = Math.abs(u - lastU) > 1e-4 || Math.abs(vhd - lastVhd) > 0.5
      lastU = u; lastVhd = vhd
      view.u = u; view.left = el.getBoundingClientRect().left; view.vhd = vhd; view.holds = rich
      if (!first && changed && window.scrollY > 0) jumpTo(rawY(y0 < heroLen() ? y0 * u : (P0 - vhd / 2 + heroLen()) * u))
      first = false
      viewVer.set(viewVer.get() + 1)
    }
    let raf = 0
    const onResize = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(set) }
    set(); const ro = new ResizeObserver(onResize); ro.observe(el); window.addEventListener('resize', onResize)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('resize', onResize) }
  }, [root])
}
const px = (v: number) => `calc(var(--u) * ${v})`

// ---------- the hero's bowl, which stretches downward and becomes the orbit, then a horizontal trajectory ----------
// the sphere: the design's radial gradient (centre 1141.5,442, radius 1841 of the 2283 circle), as CSS so it is not an
// SVG re-rasterised at every scale while the bowl moves
export const SPHERE = 'radial-gradient(80.64% 80.64% at 50% 19.36%, #000 78.12%, #3b1f70 92.02%, #6d3fc0 100%)'
export const GLOW = 'radial-gradient(circle closest-side, rgba(91,56,153,1) 0%, rgba(91,56,153,.995) 64.1%, rgba(91,56,153,.964) 70.4%, rgba(91,56,153,.885) 75.1%, rgba(91,56,153,.726) 79.7%, rgba(91,56,153,.5) 84.4%, rgba(91,56,153,.274) 89.1%, rgba(91,56,153,.115) 93.8%, rgba(91,56,153,.036) 98.4%, rgba(91,56,153,0) 100%)'
export function Surface({ P, H }: { P: MotionValue<number>; H: MotionValue<number> }) {
  // the sphere follows both the journey (P) and the hero's held intro (H), which shrinks it into the ball
  const st = useTransform([P, H] as MotionValue<number>[], ([p, h]: number[]) => (rich ? surface(p, h) : null))
  const S = (f: (v: ReturnType<typeof surface>) => number | string, still: number | string) => useTransform(st, (v) => (v ? f(v) : still)) // eslint-disable-line react-hooks/rules-of-hooks
  const x = S((v) => `${(v.cx - 1141.5) * view.u}px`, '0px')
  const y = S((v) => `${(v.cy - v.R) * view.u}px`, '0px')
  const sx = S((v) => (v.R / 1141.5) * v.sx, 1), sy = S((v) => (v.R / 1141.5) * v.stretchY * v.sy, 1)
  const hero = S((v) => v.hero, 1), ring = S((v) => v.ring, 0), rot = S((v) => v.rot, 0)
  const line = S((v) => v.line, 0)
  const lineY = useJ(P, () => 2951 * view.u, 2951 * view.u)
  return (
    <>
      <motion.div aria-hidden className="pointer-events-none absolute left-0 top-0" style={{ width: px(2283), height: px(2283), x, y, scaleX: sx, scaleY: sy, transformOrigin: '50% 0', willChange: 'transform' }}>
        {/* the glow: the design's ellipse (r 1141.5, #5B3899) under a 105px Gaussian blur, drawn as the same falloff in a
            gradient. As an SVG filter it was re-blurred on every scroll frame while the bowl moved. */}
        {/* each part its own layer: the ring turns and the glow fades every frame, and inside one layer that repainted
            the whole 1,700px sphere each time (measured: frames ~2x as costly) */}
        <motion.div className="absolute rounded-full" style={{ left: px(-210.8), top: px(-210.8), width: px(2704.6), height: px(2704.6), opacity: hero, background: GLOW, willChange: 'opacity' }} />
        <motion.div className="absolute inset-0 rounded-full" style={{ opacity: hero, background: SPHERE, willChange: 'opacity' }} />
        <motion.div className="absolute inset-0" style={{ opacity: ring, rotate: rot, willChange: 'transform, opacity' }}><img alt="" src={IMG.ringDashed} className="h-full w-full max-w-none" /></motion.div>
      </motion.div>
      <motion.div aria-hidden className="pointer-events-none absolute left-0 z-[45] w-full" style={{ top: lineY, height: 2, opacity: line, background: 'linear-gradient(90deg, transparent, rgba(169,141,221,.7) 18%, rgba(109,63,192,.85) 50%, rgba(169,141,221,.7) 82%, transparent)' }} />
    </>
  )
}

// ---------- the orb (journey.ts orbs()[0]): a glossy purple ball fixed to the screen, placed from the scroll ----------
// Plain CSS (.bead), moved with transforms only: no WebGL canvas, nothing drawn while the page is still. Its screen
// position is its design position carried by the holds: x = o.x * u + left, y = o.y * u + holdPx(sy) - sy.
const BEAD = 100 // the element's own size; it is scaled to the orb's radius (always down, so it stays crisp)
export function OrbBead({ P }: { P: MotionValue<number> }) {
  void P
  const ref = useRef<HTMLDivElement>(null)
  // written in the scroll's own frame, like the held layer (useHeldLayer): through useScroll it trailed a frame and shook
  useScrollFrame(() => {
    const el = ref.current; if (!el) return
    const p = Math.max(0, effY(window.scrollY) / view.u - heroLen()) + view.vhd / 2
    const q = orbs(p)[0], sy = (p - view.vhd / 2) * view.u, r = q.r * view.u
    el.style.transform = `translate3d(${q.x * view.u + view.left - r}px, ${q.y * view.u + holdPx(sy) - sy - r}px, 0) scale(${(2 * r) / BEAD})`
    el.style.opacity = String(r < 0.4 ? 0 : q.vis)
  })
  if (!rich) return null
  return <div ref={ref} aria-hidden className="bead pointer-events-none fixed left-0 top-0 z-[46]" style={{ width: BEAD, height: BEAD, opacity: 0, transformOrigin: '0 0' }} />
}

// ---------- the finism circle: it is the orb once the orb has landed in it ----------
export function CoreCircle({ P }: { P: MotionValue<number> }) {
  const op = useJ(P, (p) => win(p, LAND - 50, LAND) * (1 - win(p, CORE_OUT[0], CORE_OUT[1])), 1)
  const scale = useJ(P, (p) => (1 + 0.06 * Math.sin(Math.PI * win(p, LAND, LAND + 90))) * (1 - 0.74 * win(p, 2290, 2395)), 1)
  const bright = useJ(P, (p) => { const b = Math.sin(Math.PI * win(p, LAND, LAND + 90)); return b > 0.001 ? `brightness(${1 + 0.3 * b})` : 'none' }, 'none')
  const shock = useJ(P, (p) => win(p, LAND + 2, LAND + 130), 1)
  return (
    <>
      <motion.div aria-hidden id="orb-core" className="pointer-events-none absolute" style={{ left: px(CORE.x - 187), top: px(CORE.y - 187), width: px(374), height: px(374), opacity: op, scale, filter: bright, willChange: 'transform' }}>
        <img alt="" src={IMG.circleCore} className="absolute max-w-none" style={{ left: px(-1), top: px(-5), width: px(398), height: px(388) }} />
      </motion.div>
      {rich && (
        <motion.div aria-hidden className="pointer-events-none absolute rounded-full border-2 border-[#a98ddd]" style={{ left: px(CORE.x - 187), top: px(CORE.y - 187), width: px(374), height: px(374), scale: useTransform(shock, (t) => 0.5 + 1.7 * t), opacity: useTransform(shock, (t) => (t > 0 && t < 1 ? 0.55 * (1 - t) : 0)) }} />
      )}
    </>
  )
}

// ---------- four capabilities around the core: pulses from the centre activate them one at a time; then everything is pulled in ----------
const RING_DOT = [[718, 1577], [737, 1877], [1136, 1926], [1217, 1607]]
export function Operating({ P, children }: { P: MotionValue<number>; children: (act: MotionValue<number>[]) => ReactNode }) {
  const c = useJ(P, (p) => win(p, 2290, 2400), 0)
  const acts = [0, 1, 2, 3].map((i) => {
    const k = CARD_ORDER.indexOf(i as 0 | 1 | 2 | 3), at = CARD_P[k]
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return useJ(P, (p) => win(p, at - 30, at + 30) * (k === 3 ? 1 : 1 - win(p, at + 110, at + 150)), 0)
  })
  const scale = useTransform(c, (v) => 1 - 0.7 * v), opacity = useTransform(c, (v) => 1 - v)
  return (
    <motion.div className="absolute left-0 top-0 z-[45] h-full w-full" style={{ scale, opacity, transformOrigin: `calc(var(--u) * ${CORE.x}) calc(var(--u) * ${CORE.y})`, pointerEvents: 'none' }}>
      <div className="pointer-events-auto">{children(acts)}</div>
      {rich && [0, 1, 2, 3].map((i) => <Pulse key={i} P={P} i={i} />)}
    </motion.div>
  )
}
function Pulse({ P, i }: { P: MotionValue<number>; i: number }) {
  const k = CARD_ORDER.indexOf(i as 0 | 1 | 2 | 3), at = CARD_P[k]
  const t = useJ(P, (p) => (p - (at - 120)) / 90, -1)
  const x = useTransform(t, (v) => (CORE.x + (RING_DOT[i][0] - CORE.x) * Math.min(1, Math.max(0, v)) - 8) * view.u)
  const y = useTransform(t, (v) => (CORE.y + (RING_DOT[i][1] - CORE.y) * Math.min(1, Math.max(0, v)) - 8) * view.u)
  const opacity = useTransform(t, (v) => (v > 0 && v < 1.05 ? Math.sin(Math.PI * Math.min(1, v)) : 0))
  return <motion.div aria-hidden className="pointer-events-none absolute left-0 top-0 rounded-full" style={{ width: px(16), height: px(16), x, y, opacity, background: 'radial-gradient(circle, #fff 0%, #a98ddd 45%, rgba(109,63,192,0) 72%)' }} />
}
// clockwise entrance: the cards come out of the core one after another (01, 04, 03, 02), sweeping round into place
export const ENTER_ORDER = [0, 3, 2, 1] as const
export function useEnter(P: MotionValue<number>, i: number, cx: number, cy: number) {
  const k = ENTER_ORDER.indexOf(i as 0 | 1 | 2 | 3), a = LAND + 10 + k * 55
  const e = useJ(P, (p) => win(p, a, a + 120), 1)
  const pos = useTransform(e, (t) => {
    const ang = -(1 - t) * 1.15 // swings clockwise into place
    const vx = (cx - CORE.x) * t, vy = (cy - CORE.y) * t
    return { x: (vx * Math.cos(ang) - vy * Math.sin(ang) + CORE.x - cx) * view.u, y: (vx * Math.sin(ang) + vy * Math.cos(ang) + CORE.y - cy) * view.u }
  })
  return {
    x: useTransform(pos, (v) => v.x), y: useTransform(pos, (v) => v.y),
    scale: useTransform(e, (t) => 0.3 + 0.7 * t), opacity: useTransform(e, (t) => Math.min(1, t * 2.2)),
  }
}
export function RingDot({ P, i, x, y }: { P: MotionValue<number>; i: number; x: number; y: number }) {
  const st = useEnter(P, i, x + 8, y + 8)
  return <motion.div className="absolute" style={{ left: px(x), top: px(y), width: px(16), height: px(16), ...st }}><img alt="" src={IMG.ringDot} className="h-full w-full max-w-none" /></motion.div>
}
export function cardActStyle(act: MotionValue<number>) {
  return {
    y: useTransform(act, (a) => `calc(var(--u) * ${-9 * a})`), // eslint-disable-line react-hooks/rules-of-hooks
    scale: useTransform(act, (a) => 1 + 0.016 * a), // eslint-disable-line react-hooks/rules-of-hooks
    boxShadow: useTransform(act, (a) => `${FIG_SHADOW}, 0 0 0 ${1.5 * a}px rgba(169,141,221,${0.85 * a}), 0 ${18 * a}px ${40 * a}px rgba(109,63,192,${0.5 * a})`), // eslint-disable-line react-hooks/rules-of-hooks
    filter: useTransform(act, (a) => `brightness(${1 + 0.05 * a}) contrast(${1 + 0.1 * a})`), // eslint-disable-line react-hooks/rules-of-hooks
  }
}

// ---------- the questions row: the orb is the scanner; the cards respond to it ----------
export function useScanState(P: MotionValue<number>, set: (i: number) => void) {
  useMotionValueEvent(P, 'change', (p) => {
    if (!rich) return
    const a = scanA(p)
    set(Math.round(a)) // first card before the scan, last card after it
  })
}
export function RowShift({ P, children }: { P: MotionValue<number>; children: ReactNode }) {
  const x = useJ(P, (p) => `${-qLayout(p).shift * view.u}px`, '0px')
  const dim = useJ(P, (p) => (p > SCAN[0] - 60 && p < SCANNER_FADE + 100 ? 0.62 : 1), 1)
  return <motion.div className="flex h-full w-max items-center" style={{ x, ['--dim' as string]: dim }}>{children}</motion.div>
}

// ---------- the journey: the orb marker moves between Exploring and Setting Up; the big card's imagery follows ----------
export function JourneyRail({ P }: { P: MotionValue<number> }) {
  const o = useJ(P, (p) => win(p, 4700, 4880) * (1 - win(p, 5420, 5560)), 0)
  const fill = useJ(P, (p) => jState(p), 0)
  return (
    <A z={false} x={MARK.x - 1} y={MARK.e} w={2} h={MARK.s - MARK.e}>
      <motion.div className="absolute inset-0 rounded-full bg-[#6d3fc0]/25" style={{ opacity: o }} />
      <motion.div className="absolute inset-x-0 top-0 origin-top rounded-full bg-[#6d3fc0]/60" style={{ height: '100%', scaleY: fill, opacity: o }} />
    </A>
  )
}
export function JourneyPhotos({ P, base }: { P: MotionValue<number>; base: string }) {
  const a = useJ(P, (p) => jPhoto(p).a, 0), b = useJ(P, (p) => jPhoto(p).b, 0)
  const ex = 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1800&q=70'
  const se = 'https://images.unsplash.com/photo-1568992687947-868a62a9f521?auto=format&fit=crop&w=1800&q=70'
  const img = 'absolute max-w-none object-cover'
  const st = { left: px(-17.5), bottom: 0, width: px(1044), height: px(696) }
  return (
    <>
      <img alt="" src={base} loading="lazy" className={img} style={st} />
      <motion.img alt="" src={ex} loading="lazy" className={img} style={{ ...st, opacity: a }} />
      <motion.img alt="" src={se} loading="lazy" className={img} style={{ ...st, opacity: b }} />
    </>
  )
}
export function tabActive(P: MotionValue<number>, which: 0 | 1) {
  return useJ(P, (p) => { const j = jState(p), on = win(p, 3440, 3520) * (1 - win(p, 4120, 4260)); return on * (which === 0 ? 1 - j : j) }, 0) // eslint-disable-line react-hooks/rules-of-hooks
}

// ---------- India: one orb became three nodes; faint connections form between them ----------

// small helper for the first closing pill: a soft glow when the orb settles beside it
export function ctaGlow(P: MotionValue<number>) {
  return useJ(P, (p) => { const t = win(p, 7160, 7260); return `0 0 0 ${5 * t}px rgba(255,209,102,${0.25 * t}), 0 0 ${30 * t}px rgba(255,209,102,${0.4 * t})` }, 'none') // eslint-disable-line react-hooks/rules-of-hooks
}
void sm; void R; void u

// the whole canvas is carried down by the holds so a scene stays on screen while its beats play
// During a hold the whole canvas is carried down against the scroll. It is written straight to the layer from Lenis's
// own scroll callback, in the same frame the page scrolls: going through useScroll lands one frame late, so held
// content shook while it should stand still. (Native scroll events cover no-Lenis and jumps; resizes via viewVer.)
const shiftAt = (sy: number) => { const L = heroLen() * view.u; return holdPx(Math.max(0, sy - L)) + Math.min(sy, L) }
// runs fn in the same frame the page scrolls (Lenis's scroll callback; native scroll and resizes as a fallback)
function useScrollFrame(fn: () => void) {
  const cb = useRef(fn); cb.current = fn
  useEffect(() => {
    const put = () => cb.current()
    put()
    let off: (() => void) | undefined, raf = 0, tries = 0
    const hook = () => { if (smooth.lenis) off = smooth.lenis.on('scroll', put); else if (tries++ < 120) raf = requestAnimationFrame(hook) } // Lenis starts after this page mounts
    hook()
    window.addEventListener('scroll', put, { passive: true })
    const offV = viewVer.on('change', put)
    return () => { off?.(); cancelAnimationFrame(raf); window.removeEventListener('scroll', put); offV() }
  }, [])
}
export function useHeldLayer(ref: React.RefObject<HTMLDivElement | null>) {
  useScrollFrame(() => { const el = ref.current; if (!el) return; const sy = window.scrollY, e = effY(sy); el.style.transform = `translate3d(0, ${shiftAt(e) + sy - e}px, 0)` })
}
export { HOLD_TOTAL }

// the Exploring / Setting Up cards arrive in a messy pile and sort themselves out into the layout as the section comes in
export function useSort(P: MotionValue<number>, which: 0 | 1) {
  const m = useJ(P, (p) => 1 - sm(win(p, 4420, 4860)), 0)
  const d = which === 0 ? { x: 210, y: 150, r: -9 } : { x: 170, y: -190, r: 7 }
  return {
    x: useTransform(m, (v) => d.x * v * view.u), y: useTransform(m, (v) => d.y * v * view.u),
    rotate: useTransform(m, (v) => d.r * v), scale: useTransform(m, (v) => 1 - 0.12 * v),
    opacity: useTransform(m, (v) => 1 - 0.6 * v),
  }
}

// ---------- the capability deck (Figma "What makes Finism different" stack) ----------
const DECK_CARD = { w: 687, h: 304 }
const STACK_ROT = [0, -4, 2.5, -3], QUEUE_ROT = [4, 4, -4, 4]
const PILL = 'bg-[rgba(109,63,192,0.4)] border border-solid border-[rgba(255,255,255,0.38)]'
const WHITE_SHADOW = '-3px 12px 27px rgba(0,0,0,.1), -11px 48px 49px rgba(0,0,0,.09), -26px 108px 67px rgba(0,0,0,.05), -46px 192px 79px rgba(0,0,0,.01)'
export type DeckItem = { n: string; t: string; d: string }
// the bar fills with gold liquid as you scroll: a rising level with a moving wave on top, and a soft glow once it is full.
// The wave and bubbles exist only while the bar is filling (no endless animations the rest of the time), and move by
// transform only. No frosted glass on the bar: on a 40px pill it was invisible, yet re-blurred every frame the cards moved.
const WAVE = 'M0 10 Q 10 0 20 10 T 40 10 T 60 10 T 80 10 V 20 H 0 Z'
const filling = (f: number) => rich && f > 0.01 && f < 0.99
function LiquidBar({ fill }: { fill: MotionValue<number> }) {
  const h = useTransform(fill, (f) => `${f * 100}%`)
  const glow = useTransform(fill, (f) => (f > 0.98 ? '0 0 18px rgba(255,209,102,.75), inset 0 0 8px rgba(255,255,255,.4)' : '0 0 0 rgba(0,0,0,0)'))
  const [live, setLive] = useState(() => filling(fill.get()))
  useMotionValueEvent(fill, 'change', (f) => { const on = filling(f); setLive((l) => (l === on ? l : on)) })
  return (
    <motion.div className={`absolute overflow-hidden ${PILL}`} style={{ left: px(8), top: px(7), width: px(40), height: px(290), borderRadius: px(34.5), boxShadow: glow }}>
      <motion.div className="absolute inset-x-0 bottom-0 overflow-visible" style={{ height: h, background: 'linear-gradient(180deg, #ffe39a 0%, #ffd166 45%, #f4b73f 100%)' }}>
        {live && (<>
          <motion.svg aria-hidden viewBox="0 0 80 20" preserveAspectRatio="none" className="absolute left-0 max-w-none" style={{ top: px(-11), width: '200%', height: px(12) }}
            animate={{ x: ['0%', '-50%'] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}>
            <path d={WAVE} fill="#ffe39a" />
          </motion.svg>
          {/* bubbles: each rides a layer the height of the liquid, so a translate in % of that layer is a rise through it */}
          <motion.div aria-hidden className="absolute inset-0" animate={{ y: ['-5%', '-85%'], opacity: [0, 0.9, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}>
            <span className="absolute bottom-0 rounded-full bg-white/60" style={{ left: '30%', width: px(5), height: px(5) }} />
          </motion.div>
          <motion.div aria-hidden className="absolute inset-0" animate={{ y: ['0%', '-70%'], opacity: [0, 0.8, 0] }} transition={{ duration: 1.3, repeat: Infinity, ease: 'easeOut', delay: 0.6 }}>
            <span className="absolute bottom-0 rounded-full bg-white/50" style={{ left: '58%', width: px(3.5), height: px(3.5) }} />
          </motion.div>
        </>)}
      </motion.div>
    </motion.div>
  )
}
function DeckFace({ item, white, fill }: { item: DeckItem; white: boolean; fill: MotionValue<number> }) {
  const ink = white ? 'text-deep' : 'text-white'
  return (
    <>
      <LiquidBar fill={fill} />
      <img alt="" src={IMG.deckGrip} className="absolute max-w-none" style={{ left: px(18.25), top: px(268), width: px(19.5), height: px(14) }} />
      <p className={`absolute right-0 font-body font-semibold opacity-[.22] ${ink}`} style={{ right: px(30), top: px(8), fontSize: fs(96, 40), lineHeight: 'normal' }}>{item.n}</p>
      <p className={`absolute whitespace-nowrap font-sans font-bold uppercase ${ink}`} style={{ left: px(104), top: px(176), fontSize: fs(28, 16), lineHeight: 'normal' }}>{item.t}</p>
      <p className={`absolute font-body font-normal ${ink}`} style={{ left: px(104), top: px(226), width: px(535), fontSize: fs(16, 10), lineHeight: 1.171 }}>{item.d}</p>
    </>
  )
}
function DeckCard({ item, i, d, c, P, e }: { item: DeckItem; i: number; d: MotionValue<number>; c: MotionValue<number>; P: MotionValue<number>; e: MotionValue<number> }) {
  const fill = useJ(P, (p) => deckFill(p, i), 0)
  // j > 0: still in the queue below the stack (j = 1 is the next one up); j <= 0: on the stack, -j cards deep
  const j = useTransform(d, (v) => i - v)
  const arrive = useTransform(j, (v) => Math.min(1, Math.max(0, 1 - v)))
  const darkVis = useTransform(arrive, (a) => (a > 0.999 ? 'hidden' : 'visible')) // under a fully white face: nothing to draw
  const y = useTransform([j, c, e], ([v, k, n]: number[]) => ((v > 0 ? 430 * v : 14 * Math.min(3, -v)) * (1 - k) + 160 * (1 - n)) * view.u)
  const rotate = useTransform(j, (v) => {
    if (v >= 1) return QUEUE_ROT[i]
    if (v > 0) return QUEUE_ROT[i] + (STACK_ROT[i] - QUEUE_ROT[i]) * (1 - v)
    return STACK_ROT[i]
  })
  const scale = useTransform([j, c], ([v, k]: number[]) => (v > 0 ? 1 + 0.04 * Math.sin(Math.PI * Math.min(1, v)) : 1 - 0.035 * Math.min(3, -v)) * (1 - 0.75 * k))
  const opacity = useTransform([j, c, e], ([v, k, n]: number[]) => (v > 1 ? Math.max(0, 2 - v) : 1) * (1 - k) * n)
  return (
    <motion.div className="absolute z-[45]" style={{ left: px(CORE.x - DECK_CARD.w / 2), top: px(CORE.y - DECK_CARD.h / 2), width: px(DECK_CARD.w), height: px(DECK_CARD.h), zIndex: 45 + i, y, rotate, scale, opacity, willChange: 'transform' }}>
      <motion.div className="absolute inset-0 border border-solid border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.06)]" style={{ borderRadius: px(20), visibility: darkVis }}>
        <DeckFace item={item} white={false} fill={fill} />
      </motion.div>
      <motion.div className="absolute inset-0 bg-white" style={{ borderRadius: px(20), boxShadow: WHITE_SHADOW, opacity: arrive }}>
        <DeckFace item={item} white fill={fill} />
      </motion.div>
    </motion.div>
  )
}
export function Deck({ P, items }: { P: MotionValue<number>; items: DeckItem[] }) {
  const d = useJ(P, deckD, 3), c = useJ(P, deckC, 0)
  // the deck rises in only once the closing line has lifted away (the ball sits here, alone, while the line is read)
  const e = useJ(P, (p) => win(p, LINE_AT + 120, LAND - 20), 1)
  return <>{items.map((it, i) => <DeckCard key={it.n} item={it} i={i} d={d} c={c} P={P} e={e} />)}</>
}
