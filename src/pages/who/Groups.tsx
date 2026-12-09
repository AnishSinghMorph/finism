import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { jumpTo } from '../../components/useSmoothScroll'
import { rich } from '../../components/rich'
import { HOLD, useMedia } from '../../components/useMedia'
import { segments, situations } from '../../content'
import arrowRight from '../../assets/landing/arrow-right-white.svg'
import pic1 from '../../assets/who/situation-1.svg?raw'
import pic2 from '../../assets/who/situation-2.svg?raw'
import pic3 from '../../assets/who/situation-3.svg?raw'

// The three situations and their groups in one section, played by scroll on laptops and up: it holds on screen while
// they go by (a third of the scroll each; picking one scrolls to it). On phones, tablets and short screens (it would not
// fit on one screen) it is an accordion: each situation opens its own card right under it, one at a time. The situations down the left as a ruled list (the open one
// in full ink with its arrow, the others dimmed); on the right one white panel: the group, the others it also fits
// (one pill), the picture, and the group's risk, need and next step.
const ease = [0.22, 1, 0.36, 1] as const
// The three drawings, inline so their parts can move: when a situation opens its drawing builds itself (each shape
// rising into place in drawing order, as the Operating Models drawings do, index.css op-*), then its cubes keep floating.
// Their own float classes are renamed (inline, a bare .float/.left/.right would style the whole page) and lifted further.
function build(raw: string): string {
  const src = raw.replace(/\b(float|left|right)\b/g, 'sit-$1').replace('translateY(-4px) rotate(-1.5deg)', 'translateY(-9px) rotate(-2.5deg)')
  const doc = new DOMParser().parseFromString(src, 'image/svg+xml'), svg = doc.documentElement, ns = 'http://www.w3.org/2000/svg'
  const body = [...svg.children].find((e) => e.tagName === 'g') ?? svg
  const parts = [...body.children].filter((e) => !['mask', 'defs', 'clipPath'].includes(e.tagName))
  const step = Math.min(0.07, 0.9 / parts.length)
  parts.forEach((e, i) => { const g = doc.createElementNS(ns, 'g'); g.setAttribute('class', 'op-p'); g.setAttribute('style', `--d:${(i * step).toFixed(3)}s`); e.before(g); g.appendChild(e) })
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice') // fills the 4:3 frame from the middle, like object-cover
  svg.setAttribute('class', 'absolute inset-0 h-full w-full')
  svg.removeAttribute('width'); svg.removeAttribute('height')
  return new XMLSerializer().serializeToString(svg)
}
const PICS = [pic1, pic2, pic3].map(build)
const NEXT = [{ l: 'Take the Readiness Check', to: '/plan-your-gcc/readiness-check' }, { l: 'Book a Strategy Session', to: '/plan-your-gcc/strategy-session' }, { l: 'Book a Strategy Session', to: '/plan-your-gcc/strategy-session' }]
const GRAD = 'linear-gradient(160deg, #3b1f70 0%, #5a35a8 55%, #6d3fc0 80%, #a98ddd 100%)'


// swaps its content with a short rise as the group changes
const Swap = ({ k, className, children }: { k: number; className?: string; children: React.ReactNode }) => (
  <AnimatePresence mode="wait" initial={false}>
    <motion.div key={k} className={className} initial={rich ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease }}>{children}</motion.div>
  </AnimatePresence>
)

// the group's card: who it is, who else it fits, the picture (whole: the drawings are portrait, so the frame is 4:3 and
// they are never cut), then the risk, the need and the next step
function Panel({ a }: { a: number }) {
  const s = segments[a], [title, , also] = situations[a]
  return (
    <div className="rounded-[24px] bg-white p-4 shadow-[0_24px_60px_-28px_rgba(59,31,112,.25)] sm:p-6 lg:rounded-[40px] lg:p-[clamp(20px,2.6svh,32px)]">
      <Swap k={a} className="px-1 pb-4 lg:pb-[clamp(12px,2svh,24px)]">
        <h3 className="!font-sans font-normal !tracking-normal !text-black" style={{ fontSize: 'clamp(26px, min(2.4vw, 5svh), 44px)', lineHeight: 1.15 }}>{s.name}</h3>
        <div className="mt-3 flex flex-wrap gap-3">
          <span className="rounded-[20px] border border-solid border-[#a98ddd] bg-[#6d3fc0] px-4 py-1.5 font-body text-[14px] leading-snug text-white lg:px-5 lg:text-[clamp(14px,.95vw,17px)]">{also[0].toUpperCase() + also.slice(1)}</span>
        </div>
      </Swap>
      <div className="grid gap-3 sm:grid-cols-2 sm:items-center lg:gap-4">
        {/* the picture: the open group's drawing, building itself in */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-[#2a1258] lg:rounded-[24px]">
          {/* keyed by the group, so the build plays again each time it changes */}
          <div key={a} role="img" aria-label={title} className={`${rich ? 'op-art' : ''} absolute inset-0`} dangerouslySetInnerHTML={{ __html: PICS[a] }} />
        </div>
        {/* risk, need, next step */}
        <div className="flex h-full flex-col justify-center rounded-[18px] px-6 py-6 text-left lg:rounded-[24px] lg:px-[clamp(24px,2.4vw,36px)] lg:py-[clamp(20px,3svh,40px)]" style={{ background: GRAD }}>
          <Swap k={a}>
            <p className="font-body text-[13px] uppercase text-[#ffd166] lg:text-[15px]">Risk</p>
            <p className="mt-2 font-body text-[16px] leading-snug text-[#ffd166] lg:text-[clamp(15px,1.1vw,20px)]">{s.risk}</p>
            <span aria-hidden className="my-5 block h-px bg-white/70 lg:my-[clamp(14px,2.4svh,28px)]" />
            <p className="font-body text-[13px] uppercase text-white lg:text-[15px]">Need</p>
            <p className="mt-2 font-body text-[16px] leading-snug text-white lg:text-[clamp(15px,1.1vw,20px)]">{s.need}</p>
            <Link to={NEXT[a].to} className="group mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[#ffd166] px-6 font-sans text-[14px] font-bold text-deep shadow-[0_10px_24px_-12px_rgba(0,0,0,.45)] transition-transform duration-300 hover:-translate-y-0.5 lg:h-12 lg:text-[15px]">
              {NEXT[a].l}<span aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
            </Link>
          </Swap>
        </div>
      </div>
    </div>
  )
}

export default function Groups() {
  const track = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const [a, setA] = useState(0)
  const [open, setOpen] = useState<number | null>(0)
  const fits = useMedia(HOLD), hold = rich && fits
  useMotionValueEvent(p, 'change', (v) => { if (!hold) return; const i = Math.min(2, Math.floor(v * 3)); setA((x) => (x === i ? x : i)) })
  const go = (i: number) => { const el = track.current; if (!el) return; const top = el.getBoundingClientRect().top + window.scrollY; jumpTo(top + (el.offsetHeight - window.innerHeight) * ((i + 0.5) / 3)) }
  const heading = <h2 className="!font-sans font-bold !tracking-normal !text-deep" style={{ fontSize: 'clamp(32px, min(3.4vw, 7svh), 60px)', lineHeight: 1.05 }}>Find your situation</h2>

  // phones, tablets, short screens: an accordion, each card opening under its situation
  if (!hold) return (
    <section className="relative bg-[#f4f1fb] px-5 pb-14 pt-24 sm:px-8">
      <div className="mx-auto max-w-3xl">
        {heading}
        <div className="mt-5 border-t border-[#b9b2cc] sm:mt-8">
          {situations.map(([t], i) => {
            const on = open === i
            return (
              <div key={t} className="border-b border-[#b9b2cc]">
                <button type="button" aria-expanded={on} onClick={() => setOpen(current => current === i ? null : i)} className="group flex w-full items-center justify-between gap-3 py-4 text-left">
                  <span className={`font-sans text-[17px] leading-tight transition-colors duration-300 sm:text-[20px] ${on ? 'text-black' : 'text-black/55'}`}>{t}</span>
                  <span aria-hidden className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[14px] transition-[background-color,color,transform] duration-300 ${on ? 'rotate-90 bg-deep text-white' : 'bg-[#e9e2f7] text-deep'}`}>→</span>
                </button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease }} className="overflow-hidden">
                      <div className="pb-5"><Panel a={i} /></div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )

  // laptops and up: held on screen, played by scroll
  return (
    <section ref={track} className="relative bg-[#f4f1fb]" style={{ height: '300svh' }}>
      <div className="sticky top-0 flex min-h-svh flex-col justify-center px-[max(2.5rem,calc(50%-47.5rem))] pb-[clamp(16px,3svh,40px)] pt-[clamp(76px,11svh,110px)]">
        {heading}
        <div className="mt-[clamp(16px,3svh,48px)] grid grid-cols-[minmax(240px,0.85fr)_minmax(0,2.4fr)] items-start gap-14">
          {/* the situations */}
          <div role="tablist" aria-label="Who we help" className="border-t border-[#b9b2cc]">
            {situations.map(([t], i) => {
              const on = a === i
              return (
                <button key={t} role="tab" aria-selected={on} onClick={() => go(i)}
                  className="group relative flex w-full items-center justify-between gap-3 border-b border-[#b9b2cc] px-8 py-[clamp(18px,3svh,36px)] text-left">
                  <span className={`font-sans leading-tight transition-colors duration-300 text-[clamp(20px,1.5vw,28px)] ${on ? 'text-black' : 'text-black/50 group-hover:text-black'}`}>{t}</span>
                  <span aria-hidden className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-deep text-[14px] text-white transition-[opacity,transform] duration-300 ${on ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}><img alt="" src={arrowRight} className="size-4 brightness-0 invert" /></span>
                </button>
              )
            })}
          </div>
          <div role="tabpanel"><Panel a={a} /></div>
        </div>
      </div>
    </section>
  )
}
