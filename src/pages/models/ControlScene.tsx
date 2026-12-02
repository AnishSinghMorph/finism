import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { rich } from '../../components/rich'
import { models } from '../../content'

// Operating Models, the signature scene: a GCC floor (40 desks in four pods). The desks that light up are the control
// you hold under each model, so the five read from least to most control:
//   Employer of Record   8 desks            Managed GCC   24 desks
//   Hybrid               24 desks that keep shifting between two mixes ("Varies")
//   Build-Operate-Transfer   starts at 16 and hands over desk by desk to all 40 as you scroll ("Rises over time")
//   Company-owned        the whole floor, and the floor's outline lights
// Pinned while it plays; desks light in a fixed scattered order with a small stagger, so it reads as a wave.

const ease = [0.22, 1, 0.36, 1] as const
const byName = (n: string) => models.find((m) => m.name === n)!
export const ORDER = ['Employer of Record', 'Managed GCC', 'Hybrid', 'Build-Operate-Transfer', 'Company-owned'].map(byName)
const N = ORDER.length, DESKS = 40
const COUNT = { 1: 8, 2: 16, 3: 24, 5: 40 } as Record<number, number>
// a fixed scattered lighting order (deterministic shuffle) and a second one for Hybrid's alternate mix
const shuffle = (seed: number) => { const a = [...Array(DESKS).keys()]; let s = seed; for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const rankOf = (order: number[]) => { const r = Array(DESKS).fill(0); order.forEach((d, i) => { r[d] = i }); return r }
const RA = rankOf(shuffle(7)), RB = rankOf(shuffle(29))

function Floor({ lit, alt, full }: { lit: number; alt: boolean; full: boolean }) {
  const rank = alt ? RB : RA
  // four pods of 2 x 5 desks, laid out like a floor plan
  return (
    <div className={`relative rounded-[28px] border-2 border-solid p-5 transition-[border-color,box-shadow] duration-700 sm:p-7 ${full ? 'border-[#6d3fc0] shadow-[0_0_0_6px_rgba(109,63,192,.1),0_24px_60px_-20px_rgba(109,63,192,.45)]' : 'border-[#3b1f70]/12'}`}>
      <div className="grid grid-cols-2 gap-4 sm:gap-6">
        {[0, 1, 2, 3].map((pod) => (
          <div key={pod} className="grid grid-cols-5 gap-1.5 rounded-2xl border border-dashed border-[#3b1f70]/15 p-2.5 sm:gap-2 sm:p-3">
            {[...Array(10).keys()].map((j) => {
              const d = pod * 10 + j, on = rank[d] < lit
              // the lit face is its own layer that fades and grows in: a gradient cannot be colour-transitioned, so
              // swapping backgrounds made the desks snap
              return (
                <span key={j} className="relative aspect-[4/3] rounded-[6px] bg-[#3b1f70]/[.06] shadow-[inset_0_0_0_1px_rgba(59,31,112,.08)]">
                  <span aria-hidden className={`absolute inset-0 rounded-[6px] bg-[linear-gradient(160deg,#cdb8ff_0%,#8b5cf6_45%,#5b34b0_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,.55)] transition-[opacity,scale] duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${on ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}
                    style={{ transitionDelay: `${(rank[d] % 10) * 30}ms` }} />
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
  const { scrollYProgress: t } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [k, setK] = useState(rich ? 0 : N - 1), [lit, setLit] = useState(rich ? COUNT[1] : DESKS)
  useMotionValueEvent(t, 'change', (v) => {
    const x = Math.min(0.9999, Math.max(0, v)) * N, i = Math.floor(x), f = x - i, m = ORDER[i]
    setK((o) => (o === i ? o : i))
    const n = m.rising ? Math.round(COUNT[2] + (DESKS - COUNT[2]) * Math.min(1, Math.max(0, (f - 0.15) / 0.7))) : COUNT[m.control]
    setLit((o) => (o === n ? o : n))
  })
  const m = ORDER[k]
  // Hybrid: the mix keeps shifting while it is on screen
  const [alt, setAlt] = useState(false)
  useEffect(() => {
    if (!m.varies || !rich) { setAlt(false); return }
    const id = setInterval(() => setAlt((a) => !a), 1600)
    return () => clearInterval(id)
  }, [m.varies])
  const pct = (lit / DESKS) * 100

  return (
    <section ref={ref} className="relative bg-white" style={{ height: rich ? '340vh' : 'auto' }}>
      <div className={`${rich ? 'sticky top-0 h-[100svh]' : 'py-16'} grid content-center gap-8 px-6 pb-8 pt-20 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-14 lg:px-[max(3rem,calc(50%-38rem))] lg:pt-24`}>
        {/* the model */}
        <div className="relative order-2 min-h-[15rem] lg:order-1 lg:min-h-[24rem]">
          <div className="mb-6 flex gap-1.5" aria-hidden>
            {ORDER.map((x, i) => <span key={x.name} className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${i <= k ? 'bg-[#6d3fc0]' : 'bg-[#3b1f70]/12'}`} />)}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={m.name} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.45, ease }}>
              <p className="font-body text-[12px] font-semibold tracking-[.22em] text-purple">0{k + 1} <span className="text-[#3b1f70]/40">/ 0{N}</span></p>
              <h2 className="mt-2 !font-sans font-semibold !tracking-normal !text-deep" style={{ fontSize: 'clamp(30px, 3.6vw, 60px)', lineHeight: 1.04 }}>{m.name}</h2>
              <p className="mt-6 max-w-[26em] font-sans text-[clamp(18px,1.5vw,24px)] font-medium leading-[1.35] text-ink">{m.how}</p>
              <p className="mt-6 font-body text-[11px] font-semibold uppercase tracking-[.2em] text-muted">Best for</p>
              <p className="mt-1.5 font-body text-[17px] text-ink/85">{m.best}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* the floor and its control reading */}
        <div className="order-1 mx-auto w-full max-w-[min(560px,52svh)] lg:order-2 lg:max-w-[min(640px,62svh)]">
          <Floor lit={lit} alt={alt} full={lit === DESKS} />
          <div className="mt-5 flex items-center gap-4">
            <span className="font-body text-[11px] font-semibold uppercase tracking-[.2em] text-muted">Control</span>
            <div className="relative h-[3px] flex-1 rounded-full bg-[#3b1f70]/12">
              <span className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#4a2a8c] via-[#7c4fd6] to-[#b69af0] transition-[width] duration-500" style={{ width: `${pct}%` }} />
              <span className="bead absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 transition-[left] duration-500" style={{ left: `${pct}%` }} />
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={m.label} className="min-w-[7.5rem] text-right font-sans text-[15px] font-semibold text-deep" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.3 }}>{m.label}</motion.span>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
