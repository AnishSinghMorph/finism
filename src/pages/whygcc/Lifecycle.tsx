import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import { rich } from '../../components/rich'
import { smooth } from '../../components/useSmoothScroll'
import { buyerQs, lifecycle } from '../../content'
import talent from '../../assets/solutions/cap-talent.webp'
import governance from '../../assets/solutions/cap-governance.webp'
import operations from '../../assets/solutions/cap-operations.webp'
import consulting from '../../assets/solutions/cap-consulting.webp'
import infrastructure from '../../assets/solutions/cap-infrastructure.webp'
import workspace from '../../assets/solutions/cap-workspace.webp'

// Explore the lifecycle (Figma 567:574): one card per stage, each with all five questions, held on screen while you scroll.
// The card in front sits in a purple frame; the next waits blurred at the right edge and, with each step of the scroll,
// springs up into place while the last one slips away to the left. The stage tabs under it fill as you go.
const PICS = [[talent, governance], [operations, consulting], [workspace, infrastructure]] // per stage
const CARDS = lifecycle.map((stage, n) => ({ stage, n }))
const TOTAL = CARDS.length
const spring = { type: 'spring', stiffness: 170, damping: 22, mass: 0.9 } as const

function Card({ c }: { c: (typeof CARDS)[number] }) {
  const words = c.stage.split(' '), last = words.pop()
  return (
    <div className="rounded-[28px] bg-[#3b2a6e] p-3 shadow-[0_40px_80px_-40px_rgba(0,0,0,.6)] lg:rounded-[40px] lg:p-5">
      <div className="grid overflow-hidden rounded-[20px] bg-white lg:min-h-[clamp(300px,calc(100svh-370px),660px)] lg:grid-cols-[1.15fr_1fr] lg:rounded-[24px]">
        <div className="flex min-h-0 flex-col p-6 sm:p-8 lg:p-[clamp(24px,2.6vw,44px)]">
          <p className="font-body text-[14px] uppercase text-[#6d3fc0] lg:text-[clamp(14px,1vw,18px)]">Stage 0{c.n + 1}</p>
          <h3 className="mt-2 !font-sans font-medium !tracking-normal !text-black" style={{ fontSize: 'clamp(28px, min(2.8vw, 5svh), 52px)', lineHeight: 1.1 }}>
            {words.join(' ')}{words.length ? ' ' : ''}<span className="!text-[#3b1f70]">{last}</span>
          </h3>
          {/* the five questions, and how each is handled at this stage */}
          <dl className="mt-[clamp(12px,2svh,24px)] min-h-0 flex-1 border-t border-[#d9d5e2]">
            {buyerQs.map((b) => (
              <div key={b.label} className="grid grid-cols-[minmax(8.5em,.8fr)_1.6fr] gap-4 border-b border-[#d9d5e2] py-[clamp(7px,1.25svh,13px)]">
                <dt className="font-body text-[12px] uppercase tracking-[.08em] text-[#6d3fc0] lg:text-[clamp(12px,.8vw,14px)]">{b.label}</dt>
                <dd className="font-body text-[14px] leading-snug text-ink lg:text-[clamp(14px,.98vw,18px)]">{b.at[c.n]}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="hidden grid-rows-[1.6fr_1fr] gap-4 p-3 pl-0 lg:grid lg:p-5 lg:pl-0">
          <div className="relative overflow-hidden rounded-[18px]"><img src={PICS[c.n][0]} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" /></div>
          <div className="relative overflow-hidden rounded-[18px]"><img src={PICS[c.n][1]} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" /></div>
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
      <div className={`${rich ? 'sticky top-0 flex min-h-svh flex-col justify-center' : ''} overflow-hidden px-5 pb-[clamp(28px,6svh,64px)] pt-[clamp(6rem,15svh,8rem)] sm:px-8`}>
        <h2 className="!font-sans font-medium !tracking-normal !text-white lg:mx-auto lg:w-[min(67vw,1300px)]" style={{ fontSize: 'clamp(32px, 2.9vw, 52px)', lineHeight: 1.15 }}>Explore the <span className="!text-[#8b5cf6]">lifecycle</span></h2>
        <p className="mt-3 font-body text-[16px] text-white/90 lg:mx-auto lg:w-[min(67vw,1300px)] lg:text-[clamp(16px,1.1vw,20px)]">Choose a stage to see how each question is handled. Every stage ends in an outcome you can measure.</p>

        {/* the cards: the one in front, the next waiting blurred at the right, the ones before gone to the left */}
        <div className="relative mt-6 lg:mt-[clamp(20px,3svh,44px)] lg:mx-auto lg:w-[min(67vw,1300px)]">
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
        <div className="mt-5 flex justify-center gap-5 lg:mt-[clamp(14px,2.6svh,32px)]" role="tablist" aria-label="Lifecycle stage">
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
