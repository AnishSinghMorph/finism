import { smooth, wheelGate } from '../../components/useSmoothScroll'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'
import { rich } from '../../components/rich'
import { models } from '../../content'

// Operating Models (Figma 247:287), the whole page: a GCC floor (40 seats in four pods on a dark plate). The desks that light up are the control
// you hold under each model, so the five read from least to most control:
//   Employer of Record   8 desks            Managed GCC   24 desks
//   Hybrid               shifts between 16 and 32 desks ("Varies")
//   Build-Operate-Transfer   starts at 16 and hands over desk by desk to all 40 as you scroll ("Rises over time")
//   Company-owned        the whole floor, and the floor's outline lights
// Held in the middle of the screen while you scroll: the model as a card on the left (it fades from one model to the
// next), the floor on the right.
// Desks light column by column, the same columns in every pod, with a small stagger, so it reads as a wave.

const ease = [0.22, 1, 0.36, 1] as const
const byName = (n: string) => models.find((m) => m.name === n)!
export const ORDER = ['Employer of Record', 'Managed GCC', 'Hybrid', 'Build-Operate-Transfer', 'Company-owned'].map(byName)
const N = ORDER.length, DESKS = 40
const COUNT = { 1: 8, 2: 16, 3: 24, 5: 40 } as Record<number, number>
// lighting order: column by column, left to right, the same column in all four pods at once, so each model adds whole
// columns (8 = one column per pod, 16 = two, 24 = three, 40 = the full floor) and the pattern grows the same way every time
const RA = [...Array(DESKS).keys()].map((d) => { const pod = Math.floor(d / 10), j = d % 10; return (j % 5) * 8 + Math.floor(j / 5) * 4 + pod })

// lit dot: the design's gradient (Figma 247:287); unlit: a faint glass ring
const LIT = 'linear-gradient(135deg, #3b1f70 0%, #6d3fc0 70%, #a98ddd 100%)'

function Floor({ lit, full }: { lit: number; full: boolean }) {
  const rank = RA
  // four pods of 2 x 5 seats on a dark floor plate (design: 561 x 346, radius 35; pods 237 x 129, dashed, radius 17)
  return (
    <div className={`relative flex h-full flex-col justify-center rounded-[clamp(22px,6.2cqw,35px)] border border-solid bg-[#24163e] p-[5.3cqw] shadow-[2px_2px_5px_rgba(0,0,0,.1),7px_7px_10px_rgba(0,0,0,.09),16px_16px_13px_rgba(0,0,0,.05)] transition-[border-color,box-shadow] duration-700 ${full ? 'border-[#a98ddd]/60 shadow-[0_0_0_6px_rgba(109,63,192,.14),0_30px_60px_-24px_rgba(59,31,112,.6)]' : 'border-white/10'}`}>
      <div className="grid grid-cols-2 gap-x-[4.6cqw] gap-y-[3.9cqw]">
        {[0, 1, 2, 3].map((pod) => (
          <div key={pod} className="grid grid-cols-5 gap-x-[2.6cqw] gap-y-[2.6cqw] rounded-[clamp(12px,3cqw,17px)] border border-dashed border-[#f4f1fb]/80 px-[5.2cqw] py-[5.7cqw]">
            {[...Array(10).keys()].map((j) => {
              const d = pod * 10 + j, on = rank[d] < lit
              // the lit face is its own layer that fades and grows in (a gradient cannot be colour-transitioned)
              return (
                <span key={j} className="relative aspect-square rounded-full bg-white/[.07] shadow-[inset_0_0_0_1px_rgba(255,255,255,.28)]">
                  <span aria-hidden className={`absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,.28)] transition-[opacity,scale] duration-500 ease-out will-change-[opacity,transform] ${on ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}
                    style={{ background: LIT, transitionDelay: on ? `${(rank[d] % 8) * 18}ms` : '0ms' }} />
                </span>
              )
            })}
          </div>
        ))}
      </div>
    </div>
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
  // Hybrid's control "varies": its floor keeps shifting between less and more (16 <-> 32 desks), so it never reads
  // the same as Managed GCC's steady 24
  const [alt, setAlt] = useState(false)
  useEffect(() => { if (!rich || !m.varies) return; setAlt(true); const id = setInterval(() => setAlt((a) => !a), 1300); return () => clearInterval(id) }, [m.varies])
  const shown = rich && m.varies ? (alt ? 32 : 16) : lit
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
              <AnimatePresence initial={false}>
              <motion.div key={k} className="col-start-1 row-start-1 flex flex-col" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease }}>
              <div className="relative mt-4 flex items-center gap-3 lg:mt-6">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[#f1ecfb] text-[#6d3fc0]"><Icon i={k} /></span>
                <span className="font-body text-[12px] font-semibold uppercase tracking-[.2em] text-purple">Model 0{k + 1} <span className="text-[#3b1f70]/35">/ 0{N}</span></span>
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
              </motion.div>
              </AnimatePresence>
              </div>
            </article>
        </div>

        <div className="mx-auto h-full w-full max-w-[300px] [container-type:inline-size] lg:max-w-none"><Floor lit={shown} full={shown === DESKS} /></div>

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
