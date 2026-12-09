import { smooth, wheelGate } from '../../components/useSmoothScroll'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'
import { rich } from '../../components/rich'
import { models } from '../../content'
import ModelArt from './ModelArt'

// Operating Models (Figma 247:287), the whole page. Held in the middle of the screen while you scroll: the model as a
// card on the left (it fades from one model to the next), its illustration on the right (ModelArt: it builds itself
// each time the model changes), and under it the control reading, from least (Employer of Record) to most
// (Company-owned): Hybrid's varies, Build-Operate-Transfer's rises as you scroll.

const ease = [0.22, 1, 0.36, 1] as const
const byName = (n: string) => models.find((m) => m.name === n)!
export const ORDER = ['Employer of Record', 'Managed GCC', 'Hybrid', 'Build-Operate-Transfer', 'Company-owned'].map(byName)
const N = ORDER.length, DESKS = 40
const COUNT = { 1: 8, 2: 16, 3: 24, 5: 40 } as Record<number, number>

// one model's content on the card
function Body({ i }: { i: number }) {
  const m = ORDER[i]
  return (
    <>
              <div className="relative mt-4 flex items-center gap-3 lg:mt-6">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[#f1ecfb] text-[#6d3fc0]"><Icon i={i} /></span>
                <span className="font-body text-[12px] font-semibold uppercase tracking-[.2em] text-purple">Model 0{i + 1} <span className="text-[#3b1f70]/35">/ 0{N}</span></span>
              </div>
              <h2 className="relative mt-4 !font-sans lg:mt-5 font-bold !tracking-normal !text-deep" style={{ fontSize: 'clamp(28px, 2.5vw, 44px)', lineHeight: 1.1 }}>{m.name}</h2>
              <p className="relative mt-2 max-w-[30em] font-body text-[15px] lg:mt-3 lg:text-[16px] leading-[1.6] text-ink/75 lg:text-[17px]">{m.how}</p>
              <div className="relative mt-auto grid grid-cols-2 gap-3 pt-4 lg:pt-6">
                <div className="rounded-[16px] bg-pale px-4 py-3.5">
                  <p className="font-body text-[11px] font-semibold uppercase tracking-[.16em] text-muted">Best for</p>
                  <p className="mt-1 font-sans text-[15px] font-bold leading-snug text-deep lg:text-[16px]">{m.best}</p>
                </div>
                <div className="rounded-[16px] bg-pale px-4 py-3.5">
                  <p className="font-body text-[11px] font-semibold uppercase tracking-[.16em] text-muted">Control</p>
                  <p className="mt-1 font-sans text-[15px] font-bold leading-snug text-deep lg:text-[16px]">{m.label}</p>
                  <span className="mt-2 flex gap-1" aria-hidden>
                    {[1, 2, 3, 4, 5].map((n) => <span key={n} className={`h-1.5 flex-1 rounded-full ${m.varies ? (n >= 2 && n <= 4 ? 'bg-[#a98ddd]' : 'bg-[#3b1f70]/10') : n <= m.control ? 'bg-[#6d3fc0]' : 'bg-[#3b1f70]/10'}`} />)}
                  </span>
                </div>
              </div>
    </>
  )
}

export default function ControlScene() {
  const ref = useRef<HTMLElement>(null)
  // scroll drives it: the section holds the two cards still in the middle of the screen while you scroll through the
  // five models; each step swaps the card, its line fills with the scroll, Build-Operate-Transfer fills desk by desk
  // the progress runs exactly over the stretch where the section is pinned (it fills the screen, so start start -> end
  // end), each model getting an equal share: the model shown is always the one the scroll is on
  const { scrollYProgress: t } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const x = useTransform(t, (v) => Math.min(N - 0.0001, Math.max(0, v * N)))
  const [k, setK] = useState(0), [lit, setLit] = useState(COUNT[1])
  useMotionValueEvent(x, 'change', (v) => {
    const i = Math.floor(v), f = v - i, m = ORDER[i]
    setK((o) => (o === i ? o : i))
    // (Build-Operate-Transfer hands over desk by desk on the way in: full by the time it is centred)
    const n = m.rising ? Math.round(COUNT[2] + (DESKS - COUNT[2]) * Math.min(1, Math.max(0, f / 0.5))) : COUNT[m.control]
    setLit((o) => (o === n ? o : n))
  })
  const fills = ORDER.map((_, i) => useTransform(x, (v) => Math.min(1, Math.max(0, (v - i) / 0.5))))
  // the lines are buttons: scroll to that model
  // each model rests at the middle of its share of the scroll
  const stepY = (i: number) => { const el = ref.current!; return el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * ((i + 0.5) / N) }
  const lock = useRef({ on: false, done: true, last: 0 })
  const glide = (y: number) => {
    const L = lock.current; L.on = true; L.done = false
    if (smooth.lenis) smooth.lenis.scrollTo(y, { duration: 0.85, onComplete: () => { L.done = true } })
    else { window.scrollTo({ top: y, behavior: 'smooth' }); setTimeout(() => { L.done = true }, 850) }
  }
  const go = (i: number) => { if (ref.current) glide(stepY(i)) }
  // one wheel gesture = one model: while the section is pinned the wheel is taken over, each gesture glides to the
  // next (or previous) model and the rest of that gesture (trackpad momentum) is swallowed; past the first or last
  // model the page scrolls on as normal
  useEffect(() => {
    if (!rich) return
    wheelGate.fn = (d) => {
      const el = ref.current, ln = smooth.lenis
      if (!el || !ln || !(d.event instanceof WheelEvent) || !d.deltaY) return true
      const L = lock.current, now = performance.now(), quiet = now - L.last > 240
      if (L.on) { L.last = now; if (!(L.done && quiet)) return false; L.on = false }
      const y = ln.scroll, dir = Math.sign(d.deltaY), a = stepY(0), b = stepY(N - 1), gap = (b - a) / (N - 1)
      if (y < a - 2) { if (dir > 0 && ln.targetScroll + d.deltaY >= a) { L.last = now; glide(a); return false } return true }
      if (y > b + 2) { if (dir < 0 && ln.targetScroll + d.deltaY <= b) { L.last = now; glide(b); return false } return true }
      const cur = Math.min(N - 1, Math.max(0, Math.round((y - a) / gap))), nxt = cur + dir
      if (nxt < 0 || nxt > N - 1) return true
      L.last = now; glide(stepY(nxt)); return false
    }
    return () => { wheelGate.fn = null }
  }, [])
  const m = ORDER[k]
  const shown = lit
  // the control reading glides (a spring on transforms, no layout work while scrolling)
  const level = useSpring(shown / DESKS, { stiffness: 140, damping: 26 })
  useEffect(() => { level.set(shown / DESKS) }, [shown, level])
  const knobX = useTransform(level, (v) => `${v * 100}%`)


  return (
    <section ref={ref} className="relative bg-pale" style={{ height: rich ? `${N * 55 + 100}svh` : 'auto' }}>
      {/* two equal halves: the model card and the floor, the card as tall as the floor; the control reading under the floor */}
      <div className={`${rich ? 'sticky top-0 min-h-svh content-start pt-[max(6rem,calc(50svh-16rem))] pb-12' : 'content-center py-12 lg:py-14'} grid gap-x-[min(4vw,56px)] gap-y-6 px-6 lg:grid-cols-2 lg:px-[max(3rem,calc(50%-604px))]`}>
        <div className="relative lg:min-h-[21rem]">
            <article className="relative flex flex-col overflow-hidden rounded-[clamp(22px,2.2vw,32px)] border border-solid border-[#3b1f70]/8 bg-white p-5 lg:h-full lg:p-8 shadow-[0_30px_70px_-40px_rgba(59,31,112,.45)]">
              <span aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(169,141,221,.28),rgba(169,141,221,0)_70%)]" />
              {/* the five models as thin lines; the one in front fills as you scroll */}
              <div className="relative -my-2 flex gap-1.5">
                {ORDER.map((o, i) => (
                  <button key={o.name} type="button" aria-label={o.name} aria-current={i === k} onClick={() => go(i)} className="group/seg flex-1 py-2">
                    <span className="relative block h-[3px] overflow-hidden rounded-full bg-[#3b1f70]/10 transition-colors group-hover/seg:bg-[#3b1f70]/20">
                      <motion.span className="absolute inset-0 origin-left rounded-full bg-[#6d3fc0]" style={{ scaleX: fills[i] }} />
                    </span>
                  </button>
                ))}
              </div>
              {/* only the model's content swaps (the shell and the lines stay): out and in together, no waiting */}
              <div className="relative grid flex-1">
              {/* every model's content, invisible, in the same cell: the card is always as tall as the tallest, so it
                  never changes height (and nothing below it moves) as the models change */}
              {ORDER.map((_, i) => <div key={i} aria-hidden className="invisible col-start-1 row-start-1 flex flex-col"><Body i={i} /></div>)}
              <AnimatePresence initial={false}>
              <motion.div key={k} className="col-start-1 row-start-1 flex flex-col" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease }}>
              <Body i={k} />
              </motion.div>
              </AnimatePresence>
              </div>
            </article>
        </div>

        <div className="mx-auto h-full w-full max-w-[420px] [container-type:inline-size] lg:max-w-none"><ModelArt i={k} /></div>

        <div className="hidden lg:block" />
        {/* the control reading, under the floor */}
        <div className="flex items-center gap-4">
          <span className="font-sans text-[14px] font-bold uppercase text-muted lg:text-[16px]">Control</span>
          <div className="relative h-1 flex-1 rounded-full bg-[#6d3fc0]/12">
            <motion.span className="absolute inset-0 origin-left rounded-full bg-[linear-gradient(90deg,#3b1f70_7%,#6d3fc0_70%,#a98ddd_98%)]" style={{ scaleX: level }} />
            <motion.span className="absolute inset-0" style={{ x: knobX }}>
              <span className="absolute left-0 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-b from-[#3b1f70] to-[#6d3fc0]" />
            </motion.span>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={m.label} className="min-w-[7.5rem] text-right font-sans text-[16px] font-bold text-[#24163e]" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.3 }}>{m.label}</motion.span>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

// one line icon per model (24px, stroke): employer badge, managed gear, hybrid split, hand-over, own building
export function Icon({ i }: { i: number }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
      {i === 0 && <g {...p}><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" /></g>}
      {i === 1 && <g {...p}><circle cx="12" cy="12" r="3" /><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" /></g>}
      {i === 2 && <g {...p}><path d="M4 7h6l4 10h6M14 7h6M4 17h6" /><path d="M17 4l3 3-3 3M17 14l3 3-3 3" /></g>}
      {i === 3 && <g {...p}><path d="M4 9h13l-3-3M20 15H7l3 3" /></g>}
      {i === 4 && <g {...p}><path d="M4 20V6l8-3 8 3v14M4 20h16M9 20v-5h6v5M8 9h1M15 9h1M8 12h1M15 12h1" /></g>}
    </svg>
  )
}
