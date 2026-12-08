import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { jumpTo } from '../../components/useSmoothScroll'
import { rich } from '../../components/rich'
import { segments, situations } from '../../content'
import pic1 from '../../assets/who/situation-1.webp'
import pic2 from '../../assets/who/situation-2.webp'
import pic3 from '../../assets/who/situation-3.webp'

// The three situations and their groups in one section, played by scroll: it holds on screen while they go by (a
// third of the scroll each; picking one scrolls to it). The situations down the left as a ruled list (the open one
// in full ink with its arrow, the others dimmed); on the right one white panel: the group, the others it also fits
// (pills), the picture, and the group's risk, need and next step.
const ease = [0.22, 1, 0.36, 1] as const
const PICS = [pic1, pic2, pic3]
const NEXT = [{ l: 'Take the Readiness Check', to: '/plan-your-gcc/readiness-check' }, { l: 'Book a Strategy Session', to: '/plan-your-gcc/strategy-session' }, { l: 'Book a Strategy Session', to: '/plan-your-gcc/strategy-session' }]
const GRAD = 'linear-gradient(160deg, #3b1f70 0%, #5a35a8 55%, #6d3fc0 80%, #a98ddd 100%)'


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
          {/* the situations */}
          <div role="tablist" aria-label="Who we help" className="grid grid-cols-3 gap-3 border-[#b9b2cc] lg:block lg:border-t">
            {situations.map(([t], i) => {
              const on = a === i
              return (
                <button key={t} role="tab" aria-selected={on} onClick={() => (rich ? go(i) : setA(i))}
                  className="group relative flex w-full items-center justify-between gap-3 border-b border-[#b9b2cc] py-3 text-left lg:px-8 lg:py-9">
                  <span className={`font-sans text-[15px] leading-tight transition-colors duration-300 sm:text-[20px] lg:text-[clamp(20px,1.5vw,28px)] ${on ? 'text-black' : 'text-black/50 group-hover:text-black'}`}>{t}</span>
                  <span aria-hidden className={`hidden h-8 w-8 shrink-0 place-items-center rounded-full bg-deep text-[14px] text-white transition-[opacity,transform] duration-300 lg:grid ${on ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}>↗</span>
                </button>
              )
            })}
          </div>

          {/* the panel: who it is, who else it fits, the picture, then the risk, the need and the next step */}
          <div role="tabpanel" className="rounded-[24px] bg-white p-4 shadow-[0_24px_60px_-28px_rgba(59,31,112,.25)] sm:p-6 lg:rounded-[40px] lg:p-8">
            <Swap k={a} className="px-1 pb-4 lg:pb-6">
              <h3 className="!font-sans font-normal !tracking-normal !text-black" style={{ fontSize: 'clamp(20px, 1.5vw, 28px)', lineHeight: 1.2 }}>{s.name}</h3>
              <div className="mt-3 flex flex-wrap gap-3 lg:mt-4">
                {also.split(', ').map((x) => (
                  <span key={x} className="rounded-full border border-solid border-[#a98ddd] bg-[#6d3fc0] px-5 py-1.5 font-body text-[14px] text-white lg:text-[clamp(14px,.95vw,17px)]">{x[0].toUpperCase() + x.slice(1)}</span>
                ))}
              </div>
            </Swap>
            <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] lg:gap-4">
              {/* the picture (all three stacked, crossfading) */}
              <div className="relative h-[22svh] overflow-hidden rounded-[18px] bg-[#2a1258] sm:h-auto sm:min-h-[320px] lg:min-h-[min(46svh,480px)] lg:rounded-[24px]">
                {PICS.map((src, i) => (
                  <img key={src} src={src} alt={i === a ? title : ''} aria-hidden={i !== a} loading="lazy" decoding="async"
                    className="absolute inset-0 h-full w-full object-cover object-[50%_55%] transition-opacity duration-500" style={{ opacity: i === a ? 1 : 0 }} />
                ))}
              </div>
              {/* risk, need, next step */}
              <div className="flex flex-col justify-center rounded-[18px] px-6 py-6 text-left lg:rounded-[24px] lg:px-9 lg:py-10" style={{ background: GRAD }}>
                <Swap k={a}>
                  <p className="font-body text-[13px] uppercase text-[#ffd166] lg:text-[16px]">Risk</p>
                  <p className="mt-2 font-body text-[16px] leading-snug text-[#ffd166] lg:text-[clamp(16px,1.15vw,21px)]">{s.risk}</p>
                  <span aria-hidden className="my-5 block h-px bg-white/70 lg:my-7" />
                  <p className="font-body text-[13px] uppercase text-white lg:text-[16px]">Need</p>
                  <p className="mt-2 font-body text-[16px] leading-snug text-white lg:text-[clamp(16px,1.15vw,21px)]">{s.need}</p>
                  <Link to={NEXT[a].to} className="group mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-[#ffd166] px-6 font-sans text-[14px] font-bold text-deep shadow-[0_10px_24px_-12px_rgba(0,0,0,.45)] transition-transform duration-300 hover:-translate-y-0.5 lg:h-12 lg:text-[15px]">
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
