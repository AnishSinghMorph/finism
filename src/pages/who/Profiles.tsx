import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react'
import { jumpTo } from '../../components/useSmoothScroll'
import { rich } from '../../components/rich'
import { segments } from '../../content'

// The three groups, in one white panel with a soft shadow: the chosen group's card (the "Fin tri grade" gradient: its risk in gold,
// its need in white, the next step), and the three groups as tabs underneath, each with a bar. The bar of the open tab
// fills as you scroll: the section holds on screen while the three groups play through (each a third of the scroll),
// then the page moves on. Picking a tab scrolls to that group.

const ease = [0.22, 1, 0.36, 1] as const
// the wireframe walkthrough sends the PE operating partner to a Strategy Session; the others: our call
const NEXT = [{ l: 'Take the Readiness Check', to: '/plan-your-gcc/readiness-check' }, { l: 'Book a Strategy Session', to: '/plan-your-gcc/strategy-session' }, { l: 'Book a Strategy Session', to: '/plan-your-gcc/strategy-session' }]
const GRAD = 'linear-gradient(129.5deg, #3b1f70 7%, #6d3fc0 70.7%, #a98ddd 98%)'

// one tab's bar: empty before its third of the scroll, filling through it, full after
function Bar({ p, i }: { p: MotionValue<number>; i: number }) {
  const scaleX = useTransform(p, (v) => Math.min(1, Math.max(0, v * 3 - i)))
  return <motion.span className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-[#7c4fd6]" style={{ scaleX }} />
}

export default function Profiles() {
  const track = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const [a, setA] = useState(0)
  useMotionValueEvent(p, 'change', (v) => { const i = Math.min(2, Math.floor(v * 3)); setA((x) => (x === i ? x : i)) })
  const go = (i: number) => { const el = track.current; if (!el) return; const top = el.getBoundingClientRect().top + window.scrollY; jumpTo(top + (el.offsetHeight - window.innerHeight) * ((i + 0.5) / 3)) }
  const s = segments[a]

  return (
    <section ref={track} className="relative bg-white" style={{ height: rich ? '300svh' : 'auto' }}>
      <div className={`${rich ? 'sticky top-0' : ''} px-4 pb-10 pt-24 sm:px-8 lg:px-[max(2.5rem,calc(50%-47.5rem))] lg:pt-28`}>
      <div className="rounded-[28px] border border-[#eae9f4] bg-white shadow-[0_2px_6px_rgba(36,22,64,.04),0_24px_60px_-20px_rgba(59,31,112,.18)] px-5 pb-10 pt-12 sm:px-10 lg:rounded-[40px] lg:px-[5%] lg:pb-14 lg:pt-16">
        {/* the card */}
        <div className="mx-auto max-w-[600px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={a} role="tabpanel" className="rounded-[24px] px-7 py-8 text-left shadow-[0_30px_60px_-30px_rgba(59,31,112,.55)] sm:rounded-[28px] sm:px-12 sm:py-10" style={{ background: GRAD }}
              initial={rich ? { opacity: 0, y: 16, scale: 0.985 } : false} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease }}>
              <p className="font-body text-[15px] uppercase text-[#ffd166] sm:text-[17px]">Risk</p>
              <p className="mt-1 font-body text-[19px] leading-snug text-[#ffd166] sm:text-[22px]">{s.risk}</p>
              <p className="mt-6 font-body text-[15px] uppercase text-white sm:text-[17px]">Need</p>
              <p className="mt-1 font-body text-[19px] leading-snug text-white sm:text-[22px]">{s.need}</p>
              <Link to={NEXT[a].to} className="group mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-[#ffd166] px-6 font-sans text-[15px] font-bold text-deep shadow-[0_10px_24px_-12px_rgba(0,0,0,.45)] transition-transform duration-300 hover:-translate-y-0.5 sm:h-14 sm:text-[16px]">
                {NEXT[a].l}<span aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* the groups, as tabs with bars */}
        <div role="tablist" aria-label="Who we help" className="mt-14 grid grid-cols-3 gap-4 sm:gap-10 lg:mt-24 lg:gap-16">
          {segments.map((g, i) => {
            const on = a === i
            return (
              <button key={g.name} role="tab" aria-selected={on} onClick={() => (rich ? go(i) : setA(i))} className="group flex flex-col justify-start self-start text-left">
                <span className="relative block h-[6px] overflow-hidden rounded-full bg-[#eae9f4]">
                  {rich ? <Bar p={p} i={i} /> : on && <span className="absolute inset-0 rounded-full bg-[#7c4fd6]" />}
                </span>
                <span className={`mt-4 block font-sans text-[15px] leading-tight transition-colors duration-300 sm:text-[22px] lg:text-[28px] ${on ? 'text-black' : 'text-black/55 group-hover:text-black'}`}>{g.name}</span>
              </button>
            )
          })}
        </div>
      </div>
      </div>
    </section>
  )
}
