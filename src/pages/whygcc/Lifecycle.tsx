import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { rich } from '../../components/rich'
import { smooth } from '../../components/useSmoothScroll'
import { buyerQs, lifecycle } from '../../content'
import talent from '../../assets/solutions/cap-talent.webp'
import governance from '../../assets/solutions/cap-governance.webp'
import operations from '../../assets/solutions/cap-operations.webp'
import consulting from '../../assets/solutions/cap-consulting.webp'
import infrastructure from '../../assets/solutions/cap-infrastructure.webp'
import workspace from '../../assets/solutions/cap-workspace.webp'
import desk from '../../assets/landing/india-photo.webp'

// Explore the lifecycle (Figma 567:574): one card per stage, held on screen while you scroll. Each card is an accordion of
// the five questions: the open one shows how it is handled at that stage (its checks, and its outcome where there is
// one), and the photographs beside it change with it.
// The card in front sits in a purple frame; the next waits blurred at the right edge and, with each step of the scroll,
// springs up into place while the last one slips away to the left. The stage tabs under it fill as you go.
const PICS = [[talent, governance], [operations, consulting], [governance, infrastructure], [workspace, consulting], [desk, talent]] // per question
// the design's own copy where it gives it; elsewhere the stage's line from the content, split at its commas
const COPY: Record<string, { checks: string[]; outcome?: string }> = {
  '0-0': { checks: ['Hiring plan and process agreed', 'Pay ranges, compensation and benefits benchmarked', 'Employer brand and onboarding ready before first offer'], outcome: 'Ready to hire the right people from the first week' },
}
const detail = (n: number, k: number) => COPY[`${n}-${k}`] ?? { checks: buyerQs[k].at[n].split(', ').map((x) => x[0].toUpperCase() + x.slice(1)) }
const CARDS = lifecycle.map((stage, n) => ({ stage, n }))
const TOTAL = CARDS.length
const spring = { type: 'spring', stiffness: 170, damping: 22, mass: 0.9 } as const

function Card({ c }: { c: (typeof CARDS)[number] }) {
  const [open, setOpen] = useState(0)
  const words = c.stage.split(' '), last = words.pop()
  return (
    <div className="rounded-[28px] bg-[#3b2a6e] p-3 shadow-[0_40px_80px_-40px_rgba(0,0,0,.6)] lg:rounded-[40px] lg:p-5">
      <div className="grid overflow-hidden rounded-[20px] bg-white lg:min-h-[clamp(280px,calc(100svh-420px),560px)] lg:grid-cols-[1.15fr_1fr] lg:rounded-[24px]">
        <div className="flex min-h-0 flex-col p-6 sm:p-8 lg:p-[clamp(18px,2vw,34px)]">
          <p className="font-body text-[14px] uppercase text-[#6d3fc0] lg:text-[clamp(14px,1vw,18px)]">Stage 0{c.n + 1}</p>
          <h3 className="mt-2 !font-sans font-medium !tracking-normal !text-black" style={{ fontSize: 'clamp(22px, min(2.2vw, 3.6svh), 42px)', lineHeight: 1.1 }}>
            {words.join(' ')}{words.length ? ' ' : ''}<span className="!text-[#3b1f70]">{last}</span>
          </h3>
          {/* the five questions as an accordion: one open at a time */}
          <div className="mt-[clamp(8px,1.4svh,18px)] border-t border-[#d9d5e2]">
            {buyerQs.map((b, k) => {
              const on = open === k, dt = detail(c.n, k)
              return (
                <div key={b.label} className="border-b border-[#d9d5e2]">
                  <button type="button" aria-expanded={on} onClick={() => setOpen(k)}
                    className={`flex w-full items-center justify-between gap-4 py-[clamp(4px,.8svh,12px)] text-left font-sans transition-colors ${on ? 'text-[#3b1f70]' : 'text-black/70 hover:text-[#3b1f70]'}`} style={{ fontSize: 'clamp(14px, min(1vw, 2.2svh), 18px)' }}>
                    {b.label}
                    <motion.span aria-hidden animate={{ rotate: on ? 45 : 0 }} transition={{ duration: 0.25 }} className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-[#d9d5e2] text-[18px] leading-none text-[#6d3fc0]">+</motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                        <p className="font-body text-[14px] font-medium text-black lg:text-[clamp(14px,min(.95vw,2.1svh),17px)]">{b.q}</p>
                        <ul className="mt-1 pb-3">
                          {dt.checks.map((x) => <li key={x} className="relative py-1 pl-4 font-body text-[14px] text-muted before:absolute before:left-0 before:top-[.8em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-[#a98ddd] lg:text-[clamp(13px,min(.9vw,2svh),16px)]">{x}</li>)}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
        {/* the open question's photographs (crossfading), its outcome over the first */}
        <div className="hidden grid-rows-[1.6fr_1fr] gap-4 p-3 pl-0 lg:grid lg:p-5 lg:pl-0">
          {[0, 1].map((r) => (
            <div key={r} className="relative overflow-hidden rounded-[18px] bg-[#2a1d48]">
              {PICS.map((pair, k) => <img key={k} src={pair[r]} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500" style={{ opacity: open === k ? 1 : 0 }} />)}
              {r === 0 && detail(c.n, open).outcome && (
                <p className="absolute inset-x-4 bottom-4 rounded-[14px] border border-white/15 bg-black/35 px-5 py-4 font-body text-[15px] text-white backdrop-blur-md lg:text-[clamp(14px,1vw,18px)]">
                  <span className="font-semibold text-[#ffd166]">Outcome:</span> {detail(c.n, open).outcome}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Lifecycle() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [a, setA] = useState(0)
  useMotionValueEvent(p, 'change', (v) => { const i = Math.min(TOTAL - 1, Math.floor(v * TOTAL)); setA((x) => (x === i ? x : i)) })
  const stage = a
  const go = (n: number) => {
    const el = ref.current; if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * ((n + 0.5) / TOTAL)
    if (smooth.lenis) smooth.lenis.scrollTo(top); else window.scrollTo({ top, behavior: 'smooth' })
  }

  return (
    <section ref={ref} className="relative bg-[#241640]" style={{ height: rich ? `${TOTAL * 70 + 100}svh` : 'auto' }}>
      <div className={`${rich ? 'sticky top-0 flex min-h-svh flex-col justify-center' : ''} overflow-hidden px-5 pb-[clamp(18px,4svh,64px)] pt-[clamp(5rem,12svh,8rem)] sm:px-8`}>
        <h2 className="!font-sans font-medium !tracking-normal !text-white lg:mx-auto lg:w-[min(62vw,1180px)]" style={{ fontSize: 'clamp(28px, min(2.4vw, 5svh), 46px)', lineHeight: 1.15 }}>Explore the <span className="!text-[#8b5cf6]">lifecycle</span></h2>
        <p className="mt-3 font-body text-[16px] text-white/90 lg:mx-auto lg:w-[min(62vw,1180px)] lg:text-[clamp(16px,1.1vw,20px)]">Choose a stage to see how each question is handled. Every stage ends in an outcome you can measure.</p>

        {/* the cards: the one in front, the next waiting blurred at the right, the ones before gone to the left */}
        <div className="relative mt-6 lg:mt-[clamp(10px,2svh,36px)] lg:mx-auto lg:w-[min(62vw,1180px)]">
          <div className="invisible" aria-hidden><Card c={CARDS[0]} /></div>
          {CARDS.map((c, i) => {
            const d = i - a
            if (Math.abs(d) > 1) return null
            return (
              <motion.div key={c.n} className="absolute inset-0" aria-hidden={d !== 0}
                initial={false}
                animate={d === 0 ? { x: '0%', y: 0, scale: 1, opacity: 1, filter: 'blur(0px)' } : d > 0 ? { x: '100%', y: 50, scale: 0.92, opacity: 0.5, filter: 'blur(6px)' } : { x: '-40%', y: -20, scale: 0.94, opacity: 0, filter: 'blur(4px)' }}
                transition={rich ? spring : { duration: 0 }} style={{ zIndex: d === 0 ? 2 : 1, pointerEvents: d === 0 ? 'auto' : 'none' }}>
                <Card c={c} />
              </motion.div>
            )
          })}
        </div>

        {/* the stages: the open one's gold line is full; a tab takes you to its stage */}
        <div className="mt-5 flex justify-center gap-5 lg:mt-[clamp(10px,2svh,32px)]" role="tablist" aria-label="Lifecycle stage">
          {lifecycle.map((s, n) => (
            <button key={s} type="button" role="tab" aria-selected={stage === n} onClick={() => go(n)} className="group flex flex-col items-center gap-2">
              <span className="relative block h-[2px] w-16 overflow-hidden rounded-full bg-white/25 lg:w-20">
                <span className="absolute inset-0 origin-left rounded-full bg-[#ffd166] transition-transform duration-500" style={{ transform: `scaleX(${n <= stage ? 1 : 0})` }} />
              </span>
              <span className={`font-body text-[12px] uppercase tracking-[.06em] transition-colors lg:text-[clamp(12px,.85vw,15px)] ${stage === n ? 'text-white' : 'text-white/60 group-hover:text-white'}`}>{s}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
