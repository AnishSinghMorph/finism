import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { rich } from '../../components/rich'
import { HOLD, useMedia } from '../../components/useMedia'
import { smooth } from '../../components/useSmoothScroll'
import { buyerQs, lifecycle } from '../../content'
import s1q1 from '../../assets/why/life-1-1.webp'
import s1q2 from '../../assets/why/life-1-2.webp'
import s1q3 from '../../assets/why/life-1-3.webp'
import s1q4 from '../../assets/why/life-1-4.webp'
import s1q5 from '../../assets/why/life-1-5.webp'
import s2q1 from '../../assets/why/life-2-1.webp'
import s2q2 from '../../assets/why/life-2-2.webp'
import s2q3 from '../../assets/why/life-2-3.webp'
import s2q4 from '../../assets/why/life-2-4.webp'
import s2q5 from '../../assets/why/life-2-5.webp'
import s3q1 from '../../assets/why/life-3-1.webp'
import s3q2 from '../../assets/why/life-3-2.webp'
import s3q3 from '../../assets/why/life-3-3.webp'
import s3q4 from '../../assets/why/life-3-4.webp'
import s3q5 from '../../assets/why/life-3-5.webp'

// Explore the lifecycle (Figma 567:574): one card per stage, held on screen while you scroll. Each card is an accordion of
// the five questions: the open one shows how it is handled at that stage (its checks, and its outcome where there is
// one), and the photographs beside it change with it.
// The card in front sits in a purple frame; the next waits blurred at the right edge and, with each step of the scroll,
// springs up into place while the last one slips away to the left. The stage tabs under it fill as you go.
// one photograph per question at each stage
const PICS = [[s1q1, s1q2, s1q3, s1q4, s1q5], [s2q1, s2q2, s2q3, s2q4, s2q5], [s3q1, s3q2, s3q3, s3q4, s3q5]]
// what each question looks like at each stage (stage-question, questions in buyerQs order), from the Why a GCC content
// (WhyAGCC.dc.html)
const COPY: Record<string, { checks: string[]; outcome?: string }> = {
  // Set up
  '0-0': { checks: ['Hiring plan and process agreed', 'Pay ranges, compensation and benefits benchmarked', 'Employer brand and onboarding ready before the first offer'] },
  '0-1': { checks: ['Initial assessment of potential costs, staffing and financial feasibility, on stated assumptions', 'Finance systems, banking and billing model in place', 'Cost baseline set'] },
  '0-2': { checks: ['Governance and roles defined on both sides', 'One accountable senior Finism lead', 'Information security and compliance from day one'] },
  '0-3': { checks: ['Operating model and handoffs designed with your teams', 'HR policies aligned to your standards and culture', 'Change management on both sides'] },
  '0-4': { checks: ['Success measures agreed before go-live', 'Decisions recorded in a Design Blueprint'] },
  // Stabilise
  '1-0': { checks: ['Smooth onboarding and change management', 'Ramp-up and attrition tracked', 'Candidate engagement and HR operations running'] },
  '1-1': { checks: ['Actual costs reviewed against plan', 'Reporting, consolidation and filings on time', 'Financial planning in place'] },
  '1-2': { checks: ['Service levels and a reporting rhythm', 'Risk and governance routines', 'Incident and vendor risk management'] },
  '1-3': { checks: ['Working rhythm embedded with business units', 'Feedback loops and knowledge transfer'] },
  '1-4': { checks: ['Initial targets reviewed with leadership', 'Lessons captured and acted on'] },
  // Scale
  '2-0': { checks: ['Ongoing talent acquisition', 'Retention advice and market benchmarking', 'Shared talent pipeline across centres'] },
  '2-1': { checks: ['Expansion decided on evidence', 'Vendor consolidation and optimisation', 'Value visible to leadership'] },
  '2-2': { checks: ['Visibility across centres in one view', 'Consistent standards as you grow', 'Continuous improvement'] },
  '2-3': { checks: ['Centre owns whole processes, not just tasks', 'Centre of Excellence design where it helps'] },
  '2-4': { checks: ['Contribution to strategy: capability, innovation, growth', 'Expansion and insourcing advice', 'Transformation roadmaps where needed'] },
}
// the outcome of each question at each stage (stage, then question in buyerQs order: talent, business case, control and
// quality, integration, success after launch), from the outcomes sheet
const OUTCOMES = [
  ['Ready to hire the right people from the first week', 'A business case you can defend', 'Clear ownership before the door opens', 'A centre designed to fit, not bolted on', 'A shared definition of success'],
  ['Team that is productive and staying', 'Confidence the numbers are tracking', 'Quality you can see, not assume', 'Two teams working as one', 'Early proof the centre is working'],
  ['Capacity grows as fast as the business needs', 'Scope grows when results support it', 'Control that scales with the centre', 'Part of how the business operates', 'Sustained business value'],
]
const detail = (n: number, k: number) => ({ ...(COPY[`${n}-${k}`] ?? { checks: buyerQs[k].at[n].split(', ').map((x) => x[0].toUpperCase() + x.slice(1)) }), outcome: OUTCOMES[n][k] })
const CARDS = lifecycle.map((stage, n) => ({ stage, n }))
const TOTAL = CARDS.length
const spring = { type: 'spring', stiffness: 170, damping: 22, mass: 0.9 } as const

function Card({ c }: { c: (typeof CARDS)[number] }) {
  // the open question (-1: all closed: its minus closes it); the photograph keeps the last one opened
  const [open, setOpen] = useState(0), [shown, setShown] = useState(0)
  const toggle = (k: number) => { if (open === k) setOpen(-1); else { setOpen(k); setShown(k) } }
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
                  <button type="button" aria-expanded={on} onClick={() => toggle(k)}
                    className={`group flex w-full items-center justify-between gap-4 py-[clamp(4px,.8svh,12px)] text-left font-sans transition-colors ${on ? 'font-medium text-[#3b1f70]' : 'text-black/70 hover:text-[#3b1f70]'}`} style={{ fontSize: 'clamp(14px, min(1vw, 2.2svh), 18px)' }}>
                    {b.label}
                    {/* closed: a soft lavender disc with a purple plus; open: a solid purple disc with a white minus (the plus's
                        upright turns flat) */}
                    <span aria-hidden className={`relative grid h-7 w-7 shrink-0 place-items-center rounded-full transition-colors duration-300 ${on ? 'bg-[#6d3fc0] shadow-[0_6px_14px_-6px_rgba(109,63,192,.8)]' : 'bg-[#f1ecfb] group-hover:bg-[#e3d8f8]'}`}>
                      <span className={`absolute h-[2px] w-3 rounded-full transition-colors duration-300 ${on ? 'bg-white' : 'bg-[#6d3fc0]'}`} />
                      <motion.span className={`absolute h-3 w-[2px] rounded-full transition-colors duration-300 ${on ? 'bg-white' : 'bg-[#6d3fc0]'}`} animate={{ rotate: on ? 90 : 0 }} transition={{ duration: 0.3 }} />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                        <p className="font-body text-[14px] font-medium text-black lg:text-[clamp(14px,min(.95vw,2.1svh),17px)]">{b.q}</p>
                        <ul className="mt-1 pb-3">
                          {dt.checks.map((x) => <li key={x} className="relative py-1 pl-4 font-body text-[14px] text-muted before:absolute before:left-0 before:top-[.8em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-[#a98ddd] lg:text-[clamp(13px,min(.9vw,2svh),16px)]">{x}</li>)}
                        </ul>
                        {/* phones and tablets: the question's photograph (and its outcome) right here, as the side column is laptop only */}
                        <div className="relative mb-4 aspect-[16/10] overflow-hidden rounded-[14px] bg-[#2a1d48] lg:hidden">
                          <img src={PICS[c.n][k]} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                          {dt.outcome && <p className="absolute inset-x-3 bottom-3 rounded-[12px] bg-black/55 px-4 py-3 font-body text-[14px] text-white"><span className="font-semibold text-[#ffd166]">Outcome:</span> {dt.outcome}</p>}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
        {/* the open question's photograph (crossfading as the question changes), its outcome over it */}
        <div className="hidden p-3 pl-0 lg:block lg:p-5 lg:pl-0">
          <div className="relative h-full overflow-hidden rounded-[18px] bg-[#2a1d48]">
            {PICS[c.n].map((src, k) => <img key={k} src={src} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500" style={{ opacity: shown === k ? 1 : 0 }} />)}
            {detail(c.n, shown).outcome && (
              <p className="absolute inset-x-4 bottom-4 rounded-[14px] border border-white/15 bg-black/35 px-5 py-4 font-body text-[15px] text-white backdrop-blur-md lg:text-[clamp(14px,1vw,18px)]">
                <span className="font-semibold text-[#ffd166]">Outcome:</span> {detail(c.n, shown).outcome}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Lifecycle() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [a, setA] = useState(0)
  // played by scroll (held on screen) only where a card fits on one screen; elsewhere the tabs switch the card
  const fits = useMedia(HOLD), hold = rich && fits
  useMotionValueEvent(p, 'change', (v) => { if (!hold) return; const i = Math.min(TOTAL - 1, Math.floor(v * TOTAL)); setA((x) => (x === i ? x : i)) })
  const stage = a
  const go = (n: number) => {
    if (!hold) { setA(n); return }
    const el = ref.current; if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * ((n + 0.5) / TOTAL)
    if (smooth.lenis) smooth.lenis.scrollTo(top); else window.scrollTo({ top, behavior: 'smooth' })
  }

  return (
    <section ref={ref} className="relative bg-[#241640]" style={{ height: hold ? `${TOTAL * 70 + 100}svh` : 'auto' }}>
      <div className={`${hold ? 'sticky top-0 flex min-h-svh flex-col justify-center' : 'pb-14'} overflow-hidden px-5 pb-[clamp(18px,4svh,64px)] pt-[clamp(5rem,12svh,8rem)] sm:px-8`}>
        <h2 className="!font-sans font-medium !tracking-normal !text-white lg:mx-auto lg:w-[min(62vw,1180px)]" style={{ fontSize: 'clamp(28px, min(2.4vw, 5svh), 46px)', lineHeight: 1.15 }}>Explore the <span className="!text-[#8b5cf6]">lifecycle</span></h2>
        <p className="mt-3 font-body text-[16px] text-white/90 lg:mx-auto lg:w-[min(62vw,1180px)] lg:text-[clamp(16px,1.1vw,20px)]">Choose a stage to see how each question is handled. Every stage ends in an outcome you can measure.</p>

        {/* the cards: the one in front, the next waiting blurred at the right, the ones before gone to the left */}
        {!hold ? (
          // phones, tablets, short screens: just the chosen stage's card, in the flow (it grows with its open question)
          <div className="relative mt-6 lg:mx-auto lg:w-[min(62vw,1180px)]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={a} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}><Card c={CARDS[a]} /></motion.div>
            </AnimatePresence>
          </div>
        ) : (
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
        )}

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
