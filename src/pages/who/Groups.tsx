import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react'
import { jumpTo } from '../../components/useSmoothScroll'
import { rich } from '../../components/rich'
import { segments, situations } from '../../content'
import pic1 from '../../assets/who/situation-1.webp'
import pic2 from '../../assets/who/situation-2.webp'
import pic3 from '../../assets/who/situation-3.webp'

// The three groups and their situations in one section, played by scroll: it holds on screen while the groups go by (a
// third of the scroll each; picking a group scrolls to it). The groups down the left as a ruled list (the open one
// with its arrow, its rule filling as you scroll); on the right one white panel: who else it fits, the picture, the
// situation, and the group's risk, need and next step.
const ease = [0.22, 1, 0.36, 1] as const
const PICS = [pic1, pic2, pic3]
const NEXT = [{ l: 'Take the Readiness Check', to: '/plan-your-gcc/readiness-check' }, { l: 'Book a Strategy Session', to: '/plan-your-gcc/strategy-session' }, { l: 'Book a Strategy Session', to: '/plan-your-gcc/strategy-session' }]
const GRAD = 'linear-gradient(129.5deg, #3b1f70 7%, #6d3fc0 70.7%, #a98ddd 98%)'

// a group's rule: empty before its third of the scroll, filling through it, full after
function Rule({ p, i }: { p: MotionValue<number>; i: number }) {
  const scaleX = useTransform(p, (v) => Math.min(1, Math.max(0, v * 3 - i)))
  return <motion.span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[#6d3fc0]" style={{ scaleX }} />
}

// swaps its content with a short rise as the group changes
const Swap = ({ k, className, children }: { k: number; className?: string; children: React.ReactNode }) => (
  <AnimatePresence mode="wait" initial={false}>
    <motion.div key={k} className={className} initial={rich ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease }}>{children}</motion.div>
  </AnimatePresence>
)

export default function Groups() {
  const track = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const [a, setA] = useState(0)
  useMotionValueEvent(p, 'change', (v) => { const i = Math.min(2, Math.floor(v * 3)); setA((x) => (x === i ? x : i)) })
  const go = (i: number) => { const el = track.current; if (!el) return; const top = el.getBoundingClientRect().top + window.scrollY; jumpTo(top + (el.offsetHeight - window.innerHeight) * ((i + 0.5) / 3)) }
  const s = segments[a], [title, , also] = situations[a]

  return (
    <section ref={track} className="relative bg-[#f4f1fb]" style={{ height: rich ? '300svh' : 'auto' }}>
      <div className={`${rich ? 'sticky top-0 lg:flex lg:min-h-svh lg:flex-col lg:justify-center' : ''} px-5 pb-8 pt-24 sm:px-8 lg:px-[max(2.5rem,calc(50%-47.5rem))] lg:pb-10`}>
        <h2 className="!font-sans font-bold !tracking-normal !text-deep" style={{ fontSize: 'clamp(32px, 3.4vw, 60px)', lineHeight: 1.05 }}>Find your situation</h2>

        <div className="mt-5 grid gap-5 sm:mt-8 lg:mt-12 lg:grid-cols-[minmax(240px,0.85fr)_minmax(0,2.4fr)] lg:items-start lg:gap-14">
          {/* the groups */}
          <div role="tablist" aria-label="Who we help" className="grid grid-cols-3 gap-3 border-[#b9b2cc] lg:block lg:border-t">
            {segments.map((g, i) => {
              const on = a === i
              return (
                <button key={g.name} role="tab" aria-selected={on} onClick={() => (rich ? go(i) : setA(i))}
                  className="group relative flex w-full items-center justify-between gap-3 border-b border-[#b9b2cc] py-3 text-left lg:py-7">
                  <span className={`font-sans text-[15px] leading-tight transition-colors duration-300 sm:text-[20px] lg:text-[clamp(22px,1.6vw,30px)] ${on ? 'text-black' : 'text-black/50 group-hover:text-black'}`}>{g.name}</span>
                  <span aria-hidden className={`hidden h-8 w-8 shrink-0 place-items-center rounded-full bg-deep text-[14px] text-white transition-[opacity,transform] duration-300 lg:grid ${on ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}>↗</span>
                  {rich ? <Rule p={p} i={i} /> : on && <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-[#6d3fc0]" />}
                </button>
              )
            })}
          </div>

          {/* the panel */}
          <div role="tabpanel" className="rounded-[24px] bg-white p-3 shadow-[0_24px_60px_-28px_rgba(59,31,112,.25)] sm:p-5 lg:rounded-[40px] lg:p-6">
            <Swap k={a} className="px-2 pb-3 pt-1 font-body text-[14px] sm:text-[16px] lg:px-1 lg:pb-5 lg:text-[clamp(15px,1vw,18px)]">
              <span className="uppercase text-purple">Also fits</span> <span className="text-purple">–</span> <span className="text-ink">{also}.</span>
            </Swap>
            <div className="grid gap-3 sm:grid-cols-[1.55fr_1fr] lg:gap-4">
              {/* the picture (all three stacked, crossfading) */}
              <div className="relative h-[18svh] overflow-hidden rounded-[18px] bg-[#2a1258] sm:row-span-2 sm:h-auto sm:min-h-[320px] lg:rounded-[24px] lg:min-h-[min(54svh,520px)]">
                {PICS.map((src, i) => (
                  <img key={src} src={src} alt={i === a ? title : ''} aria-hidden={i !== a} loading="lazy" decoding="async"
                    className="absolute inset-0 h-full w-full object-cover object-[50%_55%] transition-opacity duration-500" style={{ opacity: i === a ? 1 : 0 }} />
                ))}
              </div>
              {/* the situation */}
              <div className="flex items-center rounded-[18px] px-5 py-5 lg:rounded-[24px] lg:px-10 lg:py-8" style={{ background: 'linear-gradient(200deg, #a78bfa 0%, #cdbdf9 38%, #ffffff 92%)' }}>
                <Swap k={a}><h3 className="!font-sans font-normal !tracking-normal !text-black" style={{ fontSize: 'clamp(20px, 1.6vw, 30px)', lineHeight: 1.2 }}>{title}</h3></Swap>
              </div>
              {/* risk, need, next step */}
              <div className="rounded-[18px] px-5 py-5 text-left lg:rounded-[24px] lg:px-8 lg:py-8" style={{ background: GRAD }}>
                <Swap k={a}>
                  <p className="font-body text-[12px] uppercase text-[#ffd166] lg:text-[14px]">Risk</p>
                  <p className="mt-1 font-body text-[15px] leading-snug text-[#ffd166] lg:text-[clamp(15px,1.05vw,19px)]">{s.risk}</p>
                  <p className="mt-4 font-body text-[12px] uppercase text-white lg:text-[14px]">Need</p>
                  <p className="mt-1 font-body text-[15px] leading-snug text-white lg:text-[clamp(15px,1.05vw,19px)]">{s.need}</p>
                  <Link to={NEXT[a].to} className="group mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-[#ffd166] px-5 font-sans text-[13px] font-bold text-deep shadow-[0_10px_24px_-12px_rgba(0,0,0,.45)] transition-transform duration-300 hover:-translate-y-0.5 lg:h-11 lg:text-[14px]">
                    {NEXT[a].l}<span aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
                  </Link>
                </Swap>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
