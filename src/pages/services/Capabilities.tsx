import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react'
import { rich } from '../../components/rich'
import { photos } from '../../components/Photo'
import { matrix, stages } from '../../content'
import talentImg from '../../assets/solutions/cap-talent.jpg'
import consultingImg from '../../assets/landing/journey-photo.jpg'

// "Six capabilities run across all three stages" (Figma "Solutions", node 254:205): one card per capability, a black and
// white photograph on the left with the purple orb in its corner, the purple panel on the right (number, name, what it
// does at each of the three stages).
// Desktop: the section holds while the six play in turn. Each new photograph opens out of the orb (a growing circle,
// scrubbed by scroll), the card dips as it changes, and the panel's number, name and rows rise in through masks.
// Phones: the six cards stack over each other as you scroll, each photograph opening out of its orb as it arrives.
// Scroll work is clip-path, transform and opacity only.

const ease = [0.22, 1, 0.36, 1] as const
const unsplash = (k: keyof typeof photos) => `https://images.unsplash.com/photo-${photos[k].id}?auto=format&fit=crop&w=1200&q=68`
const IMGS = [talentImg, unsplash('workspace'), unsplash('servers'), unsplash('operations'), consultingImg, unsplash('towers')] // matrix row order
const N = matrix.length
const ORB = '7.86% 8.65%' // the orb's centre on the photograph (design: 61px circle at 32, 37 of 795 x 912)
const stageName = (c: number) => stages[c].title

function Heading() {
  return (
    <h2 className="text-center !font-sans font-medium !tracking-normal !text-black" style={{ fontSize: 'clamp(28px, 2.5vw, 48px)', lineHeight: 1.264 }}>
      Six capabilities run across<br /><span className="text-[#3b1f70]">all three stages</span>
    </h2>
  )
}

// a line of text that rises through a mask
const Rise = ({ children, d = 0, className = '', style }: { children: React.ReactNode; d?: number; className?: string; style?: React.CSSProperties }) => (
  <span className={`block overflow-hidden pb-[.08em] ${className}`} style={style}>
    <motion.span className="block" initial={{ y: '105%' }} animate={{ y: '0%' }} exit={{ y: '-105%', transition: { duration: 0.22, ease: [0.5, 0, 0.75, 0] } }} transition={{ duration: 0.5, delay: d * 0.6, ease }}>{children}</motion.span>
  </span>
)

// the panel's words for capability r
function Panel({ r, k }: { r: number; k?: number }) {
  const [name, ...cells] = matrix[r]
  return (
    <div className="flex h-full flex-col">
      <Rise className="font-body font-bold leading-none text-[#ffd166]" style={{ fontSize: 'max(30px, 3.29cqw)' }}>0{r + 1}</Rise>
      <Rise d={0.08} className="mt-[max(20px,5.4cqw)] font-sans font-semibold leading-[1.08] text-white" style={{ fontSize: 'max(30px, 4.68cqw)' }}>{name}</Rise>
      <div className="mt-auto pt-4">
        {cells.map((t, c) => (
          <div key={c} className={c ? 'relative mt-[max(14px,1.4cqw)] pt-[max(14px,1.4cqw)]' : ''}>
            {c > 0 && <motion.span aria-hidden className="absolute left-0 top-0 h-px w-full max-w-[33cqw] origin-left bg-[#eae9f4]/50" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, delay: 0.2 + c * 0.1, ease }} />}
            <Rise d={0.16 + c * 0.08} className="font-sans font-semibold text-[#ffd166]" style={{ fontSize: 'max(17px, 1.645cqw)' }}>{stageName(c)}</Rise>
            <Rise d={0.2 + c * 0.08} className="mt-[.3em] font-body font-medium text-white" style={{ fontSize: 'max(15px, 1.316cqw)', lineHeight: 1.4 }}>{t}.</Rise>
          </div>
        ))}
      </div>
      {k !== undefined && (
        <div className="mt-[max(20px,2.6cqw)] flex items-center gap-3" aria-hidden>
          <span className="font-body text-[12px] font-semibold tabular-nums tracking-[.18em] text-white/60">0{k + 1} / 0{N}</span>
          <span className="flex flex-1 gap-1.5">{matrix.map((_, j) => <span key={j} className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${j <= k ? 'bg-[#ffd166]' : 'bg-white/20'}`} />)}</span>
        </div>
      )}
    </div>
  )
}

const PANEL = 'rounded-[max(16px,1.38cqw)] bg-[linear-gradient(129.5deg,#3b1f70_7%,#6d3fc0_70.7%,#a98ddd_98%)]'
const SHADOW = 'shadow-[5px_11px_13px_rgba(0,0,0,.1),20px_43px_23.5px_rgba(0,0,0,.09),45px_96px_32px_rgba(0,0,0,.05)]'

// one photograph layer, opened out of the orb as `open` goes 0 -> 1
function Layer({ src, open }: { src: string; open: MotionValue<number> }) {
  const clipPath = useTransform(open, (v) => `circle(${v * 150}% at ${ORB})`)
  const scale = useTransform(open, [0, 1], [1.14, 1])
  return (
    <motion.div className="absolute inset-0" style={{ clipPath }}>
      <motion.img alt="" src={src} loading="lazy" decoding="async" className="h-full w-full object-cover grayscale" style={{ scale }} />
    </motion.div>
  )
}

function Orb({ id = false }: { id?: boolean }) {
  return <span data-cap-dot={id ? '' : undefined} aria-hidden className="absolute z-10 rounded-full bg-[#6d3fc0] shadow-[0_0_0_6px_rgba(109,63,192,.25)]" style={{ left: '4.03%', top: '4.74%', width: '7.67%', aspectRatio: '1', opacity: id ? 'var(--cap-dot, 1)' : 1 }} />
}

// desktop: held while the six play
function Deck() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: t } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const x = useTransform(t, (v) => Math.min(N - 0.001, Math.max(0, v * N * 1.08 - 0.25))) // position in cards (0 .. N), a beat of hold at each end
  const [k, setK] = useState(0)
  // the words change when the new photograph is half open (it opens over v = j - 0.55 .. j)
  useMotionValueEvent(x, 'change', (v) => { const n = Math.min(N - 1, Math.max(0, Math.floor(v + 0.275))); setK((o) => (o === n ? o : n)) })
  // each photograph opens over the one before as its turn arrives
  const opens = IMGS.map((_, j) => useTransform(x, (v) => (j === 0 ? 1 : Math.min(1, Math.max(0, (v - (j - 0.55)) / 0.55)))))
  // the card dips a little at each change
  const scale = useTransform(x, (v) => { const f = v % 1, d = Math.max(0, 1 - Math.abs(f - 0.6) / 0.35); return 1 - 0.018 * d * (v > 0.5 ? 1 : 0) })
  return (
    <section ref={ref} data-cap className="relative mb-[clamp(72px,7vw,140px)] hidden lg:block" style={{ height: `${N * 75 + 40}vh` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center gap-[clamp(20px,2.4vw,48px)] px-10 pt-16">
        <Heading />
        <motion.div className={`relative [container-type:inline-size] ${SHADOW} rounded-[max(16px,1.38cqw)]`} style={{ width: 'min(79.17vw, 1520px, calc((100svh - 17.5rem) * 1.9487))', aspectRatio: '1520 / 780', scale }}>
          <div className="absolute inset-y-0 left-0 w-[52.3%] overflow-hidden rounded-[0.86cqw] bg-[#241640]">
            {IMGS.map((src, j) => <Layer key={j} src={src} open={opens[j]} />)}
            <Orb id />
          </div>
          <div className={`absolute inset-y-0 right-0 w-1/2 px-[2.37cqw] pb-[2.6cqw] pt-[3.1cqw] ${PANEL}`}>
            {/* old and new words cross at once (no waiting), so the words keep time with the photograph */}
            <div className="relative h-full">
              <AnimatePresence initial={false}>
                <motion.div key={k} className="absolute inset-0" exit={{ opacity: 1 }} transition={{ duration: 0.25 }}><Panel r={k} k={k} /></motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// phones and tablets: the cards stack over one another
function PhoneCard({ r }: { r: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress: t } = useScroll({ target: ref, offset: ['start end', 'start 30%'] })
  const open = useTransform(t, (v) => (rich ? Math.min(1, Math.max(0, (v - 0.25) / 0.75)) : 1))
  const [seen, setSeen] = useState(!rich)
  useMotionValueEvent(t, 'change', (v) => { if (v > 0.6) setSeen(true) })
  return (
    <div ref={ref} className={`sticky overflow-hidden rounded-[22px] bg-white [container-type:inline-size] ${SHADOW}`} style={{ top: `calc(5.5rem + ${r * 12}px)` }}>
      <div className="relative aspect-[16/10] overflow-hidden bg-[#241640]">
        <Layer src={IMGS[r]} open={open} />
        <Orb id={r === 0} />
      </div>
      <div className={`-mt-5 p-6 ${PANEL}`}>
        {/* mounted hidden to hold its height, mounted again when the card arrives so its lines rise in */}
        <div key={seen ? 'on' : 'off'} className={seen ? '' : 'invisible'}><Panel r={r} /></div>
      </div>
    </div>
  )
}

export default function Capabilities() {
  return (
    <>
      <Deck />
      <section data-cap className="relative px-5 pb-24 pt-16 sm:px-8 lg:hidden">
        <Heading />
        <div className="mx-auto mt-10 flex max-w-[620px] flex-col gap-6">{matrix.map((_, r) => <PhoneCard key={r} r={r} />)}</div>
      </section>
    </>
  )
}
