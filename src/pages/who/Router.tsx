import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { jumpTo } from '../../components/useSmoothScroll'
import { rich } from '../../components/rich'
import { segments, situations } from '../../content'
import pic1 from '../../assets/who/situation-1.webp'
import pic2 from '../../assets/who/situation-2.webp'
import pic3 from '../../assets/who/situation-3.webp'

const PICS = [pic1, pic2, pic3] // Building a first centre, Repeating the model across a portfolio, Scaling, consolidating or fixing centres

// "Find your situation" on white, played by scroll (it holds on screen while the three groups go by, a third of the
// scroll each; picking a group scrolls to it): the three groups down the left on a thin line (the open one marked with a purple
// dot and a lit stretch of line), the situation it is typically in and who else it fits in the middle, and a picture on
// the right. Each group shows the wireframe table's row for its
// typical buyer: Mid and Small-Scale -> building a first centre, PE-Backed -> repeating the model, Enterprise -> scaling.
const ease = [0.22, 1, 0.36, 1] as const
const ROW = 52 // px between the groups in the list

export default function Router() {
  const track = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const [a, setA] = useState(0)
  useMotionValueEvent(p, 'change', (v) => { const i = Math.min(2, Math.floor(v * 3)); setA((x) => (x === i ? x : i)) })
  const go = (i: number) => { const el = track.current; if (!el) return; const top = el.getBoundingClientRect().top + window.scrollY; jumpTo(top + (el.offsetHeight - window.innerHeight) * ((i + 0.5) / 3)) }
  // the gold line runs down the list with the scroll, reaching each group as it opens
  const fill = useTransform(p, (v) => Math.min(1, Math.max(0, (v * 3 - 0.5) / 2)))
  const [title, , also] = situations[a]
  return (
    <section ref={track} className="relative bg-white pb-4 lg:pb-6" style={{ height: rich ? '300svh' : 'auto' }}>
      <div className={`${rich ? 'sticky top-0' : ''} px-5 pb-6 pt-24 sm:px-8 lg:px-[max(2.5rem,calc(50%-47.5rem))] lg:pb-4 lg:pt-28`}>
      <h2 className="!font-sans font-bold !tracking-normal !text-deep" style={{ fontSize: 'clamp(36px, 4.2vw, 72px)', lineHeight: 1.05 }}>Find your situation</h2>

      <div className="mt-6 grid gap-6 sm:mt-12 sm:gap-10 lg:mt-20 lg:grid-cols-[minmax(220px,0.9fr)_minmax(0,1.6fr)_minmax(0,2.4fr)] lg:items-start lg:gap-12">
        {/* the groups, on a line */}
        <div role="tablist" aria-label="Who we help" className="relative pl-8" style={{ height: ROW * 2 + 28 }}>
          <span aria-hidden className="absolute left-[7px] top-[14px] w-px bg-[#d9d4e8]" style={{ height: ROW * 2 }} />
          <motion.span aria-hidden className="absolute left-[6.5px] top-[14px] w-[2px] origin-top bg-[#6d3fc0]" style={rich ? { height: ROW * 2, scaleY: fill } : { height: ROW * 2, transform: `scaleY(${a / 2})` }} />
          {segments.map((g, i) => {
            const on = a === i
            return (
              <button key={g.name} role="tab" aria-selected={on} onClick={() => (rich ? go(i) : setA(i))}
                className="absolute left-0 flex items-center gap-4 text-left" style={{ top: i * ROW }}>
                <span aria-hidden className={`h-[15px] w-[15px] rounded-full transition-[background-color,transform] duration-300 ${on ? 'scale-110 bg-[#6d3fc0]' : i < a ? 'bg-[#6d3fc0]' : 'border border-solid border-[#cfc8e3] bg-white'}`} />
                <span className={`font-body text-[18px] transition-colors duration-300 lg:text-[20px] ${on ? 'text-deep' : 'text-muted hover:text-deep'}`}>{g.name}</span>
              </button>
            )
          })}
        </div>

        {/* the situation */}
        <div className="lg:-mt-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={a} role="tabpanel" initial={rich ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease }}>
              <h3 className="!font-sans font-normal !tracking-normal !text-deep" style={{ fontSize: 'clamp(26px, 2vw, 36px)', lineHeight: 1.2 }}>{title}</h3>
              <p className="mt-6 font-body text-[15px] uppercase text-purple">Also fits</p>
              <p className="mt-2 max-w-[24em] font-body text-[19px] leading-snug text-ink lg:text-[20px]">{also}.</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* the picture for the open group (all three stacked, crossfading) */}
        <div className="relative aspect-[4/3] max-h-[30svh] w-full overflow-hidden rounded-[24px] bg-[#2a1258] lg:max-h-none lg:rounded-[32px]">
          {PICS.map((src, i) => (
            <img key={src} src={src} alt={i === a ? title : ''} aria-hidden={i !== a} loading="lazy" decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-[50%_55%] transition-opacity duration-500" style={{ opacity: i === a ? 1 : 0 }} />
          ))}
        </div>
      </div>
      </div>
    </section>
  )
}
