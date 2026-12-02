import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'
import { rich } from '../../components/rich'
import { models } from '../../content'

// Operating Models (Figma 247:287), the whole page: a GCC floor (40 seats in four pods on a dark plate). The desks that light up are the control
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

// lit dot: the design's gradient (Figma 247:287); unlit: a faint glass ring
const LIT = 'linear-gradient(135deg, #3b1f70 0%, #6d3fc0 70%, #a98ddd 100%)'

function Floor({ lit, alt, full }: { lit: number; alt: boolean; full: boolean }) {
  const rank = alt ? RB : RA
  // four pods of 2 x 5 seats on a dark floor plate (design: 561 x 346, radius 35; pods 237 x 129, dashed, radius 17)
  return (
    <div className={`relative rounded-[clamp(22px,6.2cqw,35px)] border border-solid bg-[#24163e] p-[5.3cqw] shadow-[2px_2px_5px_rgba(0,0,0,.1),7px_7px_10px_rgba(0,0,0,.09),16px_16px_13px_rgba(0,0,0,.05)] transition-[border-color,box-shadow] duration-700 ${full ? 'border-[#a98ddd]/60 shadow-[0_0_0_6px_rgba(109,63,192,.14),0_30px_60px_-24px_rgba(59,31,112,.6)]' : 'border-white/10'}`}>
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
  const { scrollYProgress: t } = useScroll({ target: ref, offset: ['start 0.08', 'end 0.92'] }) // the pinned box sits 8svh down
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
  // the control reading glides (a spring on transforms, no layout work while scrolling)
  const level = useSpring(lit / DESKS, { stiffness: 140, damping: 26 })
  useEffect(() => { level.set(lit / DESKS) }, [lit, level])
  const knobX = useTransform(level, (v) => `${v * 100}%`)

  return (
    <section ref={ref} className="relative bg-pale" style={{ height: rich ? '320vh' : 'auto' }}>
      <div className={`${rich ? 'sticky top-[8svh] h-[84svh]' : 'py-16'} grid content-center gap-7 px-6 pb-4 pt-14 lg:grid-cols-[546fr_600fr] lg:items-center lg:gap-[62px] lg:px-[max(3rem,calc(50%-604px))]`}>
        {/* the model (design: bars, then the name at 50px, how it works, best for) */}
        <div className="relative min-h-[14rem] lg:min-h-[17rem]">
          <div className="flex gap-1" aria-hidden>
            {ORDER.map((x, i) => <span key={x.name} className={`h-1 max-w-[106px] flex-1 rounded-full transition-colors duration-500 ${i <= k ? 'bg-[#a98ddd]' : 'bg-[#6d3fc0]/12'}`} />)}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={m.name} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.4, ease }}>
              <h2 className="mt-6 !font-sans lg:mt-[46px] font-bold !tracking-normal !text-deep" style={{ fontSize: 'clamp(32px, 2.6vw, 50px)', lineHeight: 1.2 }}>{m.name}</h2>
              <p className="mt-4 max-w-[530px] font-body text-[16px] font-medium leading-[1.55] text-black">{m.how}</p>
              <p className="mt-5 font-sans text-[17px] font-bold uppercase text-muted lg:mt-10 lg:text-[20px]">Best for</p>
              <p className="mt-1 font-body text-[16px] font-medium leading-[1.55] text-black">{m.best}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* the floor and its control reading */}
        <div className="mx-auto w-full max-w-[min(600px,72svh)]">
          <div className="mx-auto w-[93.5%] [container-type:inline-size]"><Floor lit={lit} alt={alt} full={lit === DESKS} /></div>
          <div className="mt-6 flex items-center gap-4 lg:mt-11">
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
      </div>
    </section>
  )
}
