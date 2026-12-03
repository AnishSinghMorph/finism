import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'motion/react'
import { rich } from '../../components/rich'
import { brain } from '../../content'
import brainSvg from '../../assets/why/brain.svg'

// "The GCC Brain" (Figma 332:215): a white 1796 x 1174 panel on the lavender page. The brain drawing sits in the middle;
// four purple cards (gold titles) are joined to points on it by thin elbow lines; the three gains run along the foot.
// Desktop scales the design as one piece (u(n) = design px of the 1796 panel); below lg it stacks.
const BRAIN: string | null = brainSvg // the design's drawing (Figma, 601 x 497)

const u = (n: number) => `calc(${n} * 100cqw / 1796)`
const ease = [0.22, 1, 0.36, 1] as const
const INTRO = 'The GCC Brain is the method behind everything we build. Artificial intelligence (AI) workflows draft the first version of each task in hours. A Finism practitioner checks and shapes every output with you. It is not a product you log into. It is how we work.'
const gains = [['Faster', 'Weeks of work in days.'], ['More consistent', 'A proven method, not one person’s memory.'], ['Leaner', 'Less manual work, lower cost.']]

// the cards in brain order (Your information, How it connects, Our GCC knowledge, The AI workflow), design px:
// card top-left, the point on the brain, and the elbow the line turns at
const SPOTS = [
  { card: [142, 331], dot: [668, 474], elbow: [593, 400], from: [465, 400] },
  { card: [203, 708], dot: [777, 701], elbow: [696, 784], from: [526, 784] },
  { card: [1335, 358], dot: [1115, 480], elbow: [1162, 431], from: [1335, 431] },
  { card: [1251, 776], dot: [1081, 768], elbow: [1160, 847], from: [1251, 847] },
] as const
const CARD_W = 323, CARD_H = 145
const CARD = 'rounded-[14px] border border-white/40 bg-[linear-gradient(160deg,rgba(160,130,214,.95),rgba(132,98,196,.95))] shadow-[0_24px_40px_-18px_rgba(59,31,112,.45)]'

const Card = ({ t, d, style, on = false }: { t: string; d: string; style?: React.CSSProperties; on?: boolean }) => (
  <div className={`${CARD} transition-[transform,outline-color] duration-500 ${on ? '-translate-y-1 outline outline-2 outline-offset-2 outline-[#ffd166]' : 'outline outline-2 outline-offset-2 outline-transparent'}`} style={style}>
    <h3 className="!font-sans font-semibold !tracking-normal !text-[#ffd166]" style={{ fontSize: 'max(18px, var(--ct, 22px))' }}>{t}</h3>
    <p className="mt-[.5em] font-body leading-[1.5] text-white" style={{ fontSize: 'max(14px, var(--cd, 15px))' }}>{d}</p>
  </div>
)

const Slot = ({ className = '' }: { className?: string }) =>
  BRAIN ? <img alt="" src={BRAIN} className={className} /> : <div aria-hidden className={`rounded-[40%] border border-dashed border-[#a98ddd]/60 ${className}`} />

// the light that runs from a card to its point: [x keyframes, y keyframes, times], even speed over both legs
const run = (s: (typeof SPOTS)[number]) => {
  const a = Math.hypot(s.elbow[0] - s.from[0], s.elbow[1] - s.from[1]), b = Math.hypot(s.dot[0] - s.elbow[0], s.dot[1] - s.elbow[1])
  return { cx: [s.from[0], s.elbow[0], s.dot[0]], cy: [s.from[1], s.elbow[1], s.dot[1]], times: [0, a / (a + b), 1] }
}
const BX = 596, BY = 384, BW = 601, BH = 497 // the brain's box, design px
const TRAVEL = 0.75 // seconds for a signal to reach the brain

// the light in the brain's own lines: the drawing (as a flat stencil) masks a wandering violet light and, when a signal
// lands, a gold ripple from that point
function Lit({ stencil, step }: { stencil: string | null; step: number }) {
  if (!stencil) return null
  const sp = step >= 0 ? SPOTS[step] : null
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden [transform:translateZ(0)]" style={{ maskImage: `url(${stencil})`, WebkitMaskImage: `url(${stencil})`, maskSize: '100% 100%', WebkitMaskSize: '100% 100%' }}>
      <div className="brain-drift absolute left-[22%] top-[18%] aspect-square w-[52%] rounded-full bg-[radial-gradient(circle,rgba(109,63,192,.95),rgba(139,92,246,.5)_40%,rgba(139,92,246,0)_68%)] will-change-transform" />
      {sp && (
        <motion.div key={step} className="absolute aspect-square w-[95%] rounded-full bg-[radial-gradient(circle,rgba(255,209,102,.55)_0%,rgba(255,209,102,.15)_30%,#ffd166_42%,#ffb020_47%,#8b5cf6_55%,rgba(109,63,192,0)_66%)] will-change-transform"
          style={{ left: `${((sp.dot[0] - BX) / BW) * 100 - 47.5}%`, top: `${((sp.dot[1] - BY) / BH) * 100 - (47.5 * BW) / BH}%` }}
          initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0.05, 1.9], opacity: [0, 1, 0] }} transition={{ duration: 1.9, delay: TRAVEL - 0.05, ease: 'easeOut', opacity: { duration: 1.9, delay: TRAVEL - 0.05, times: [0, 0.15, 1] } }} />
      )}
    </div>
  )
}

// phones: the short line between a pair of cards and the brain; a signal runs down it (cards above) or up it (below)
function Stem({ up, active, k }: { up: boolean; active: boolean; k: number }) {
  return (
    <div aria-hidden className="relative mx-auto my-1 h-12 w-px bg-[#3b1f70]/35">
      {active && (
        <>
          <motion.span key={k} className="absolute inset-0 bg-[#ffd166]" style={{ originY: up ? 1 : 0 }}
            initial={{ scaleY: 0, opacity: 1 }} animate={{ scaleY: 1, opacity: [1, 1, 0] }} transition={{ scaleY: { duration: TRAVEL, ease: 'linear' }, opacity: { duration: 1.6, times: [0, 0.5, 1] } }} />
          <motion.span key={`h${k}`} className="absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fff4d6] ring-2 ring-[#ffd166]"
            initial={{ top: up ? '100%' : '0%', opacity: 1 }} animate={{ top: up ? '0%' : '100%', opacity: [1, 1, 0] }} transition={{ top: { duration: TRAVEL, ease: 'linear' }, opacity: { duration: TRAVEL + 0.25, times: [0, 0.75, 1] } }} />
        </>
      )}
    </div>
  )
}

export default function Brain() {
  const view = rich ? { initial: 'h', whileInView: 's', viewport: { once: true, margin: '-15% 0px' } } : {}
  // the signal: every 2.2s the next card lights, a pulse runs down its line and lights the brain from that point.
  // Hovering a card fires it and holds the cycle.
  const box = useRef<HTMLElement>(null)
  const inView = useInView(box, { margin: '-20% 0px' })
  const [step, setStep] = useState(-1)
  const [hold, setHold] = useState(false)
  useEffect(() => {
    if (!rich || !inView || hold) return
    let id = 0
    const next = () => setStep((x) => (x + 1) % 4)
    const t = window.setTimeout(() => { next(); id = window.setInterval(next, 2200) }, step < 0 ? 1400 : 2200)
    return () => { clearTimeout(t); clearInterval(id) }
  }, [inView, hold]) // eslint-disable-line react-hooks/exhaustive-deps
  const sp = step >= 0 ? SPOTS[step] : null
  // the stencil as a flat image: an SVG mask is redrawn every frame the light moves; a bitmap is drawn once
  const [stencil, setStencil] = useState<string | null>(null)
  useEffect(() => {
    if (!rich || !BRAIN) return
    let url = ''
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = BW * 2; c.height = BH * 2
      c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height)
      c.toBlob((b) => { if (b) { url = URL.createObjectURL(b); setStencil(url) } })
    }
    img.src = BRAIN
    return () => { if (url) URL.revokeObjectURL(url) }
  }, [])
  return (
    <section ref={box} className="px-4 pb-24 sm:px-6 lg:px-[3.2vw]">
      <div className="mx-auto max-w-[1796px] rounded-[28px] bg-white lg:rounded-[40px]">
        {/* desktop */}
        <motion.div {...view} className="relative hidden [container-type:inline-size] lg:block" style={{ aspectRatio: '1796 / 1174' }}>
          <div className="absolute" style={{ left: u(138), top: u(80), width: u(1080) }}>
            <p className="font-body uppercase text-purple" style={{ fontSize: u(20) }}>How we work</p>
            <h2 className="!font-sans font-medium !tracking-normal !text-black" style={{ fontSize: u(60), marginTop: u(14), lineHeight: 1.15 }}>The GCC <span className="text-[#3b1f70]">Brain</span></h2>
            <p className="font-body leading-[1.6] text-[#726887]" style={{ fontSize: u(18), marginTop: u(28) }}>{INTRO}</p>
          </div>

          {/* the brain: it rises into view, and a lit layer (the drawing used as a stencil) carries light through its lines */}
          <motion.div className="absolute" style={{ left: u(BX), top: u(BY), width: u(BW), height: u(BH) }}
            variants={{ h: { clipPath: 'inset(140% -40% -40% -40%)' }, s: { clipPath: 'inset(-40% -40% -40% -40%)', transition: { duration: 1.5, ease } } }}>
            <Slot className="relative h-full w-full object-contain" />
            <Lit stencil={stencil} step={step} />
          </motion.div>

          {/* lines and points */}
          <svg aria-hidden className="absolute inset-0 h-full w-full" viewBox="0 0 1796 1174">
            {SPOTS.map((s, i) => (
              <g key={i}>
                <motion.polyline points={`${s.from.join(',')} ${s.elbow.join(',')} ${s.dot.join(',')}`} fill="none" stroke="#3b1f70" strokeOpacity=".55" strokeWidth="1.3"
                  variants={{ h: { pathLength: 0 }, s: { pathLength: 1, transition: { duration: 0.9, delay: 0.35 + i * 0.15, ease } } }} />
                <circle cx={s.dot[0]} cy={s.dot[1]} r="14" fill="#6d3fc0" opacity=".18" className={rich ? 'brain-pulse' : ''} style={{ animationDelay: `${i * 0.6}s`, transformOrigin: `${s.dot[0]}px ${s.dot[1]}px` }} />
                <circle cx={s.dot[0]} cy={s.dot[1]} r="8" stroke="#a98ddd" strokeWidth="3" style={{ fill: step === i ? '#ffd166' : '#6d3fc0', transition: `fill .4s ${step === i ? TRAVEL : 0}s` }} />
              </g>
            ))}
            {sp && (
              <g key={step}>
                {/* the line lights from the card to the brain, then fades */}
                <motion.polyline points={`${sp.from.join(',')} ${sp.elbow.join(',')} ${sp.dot.join(',')}`} fill="none" stroke="#ffd166" strokeWidth="2.5" strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 1 }} animate={{ pathLength: 1, opacity: [1, 1, 0] }} transition={{ pathLength: { duration: TRAVEL, ease: 'linear' }, opacity: { duration: 1.8, times: [0, 0.55, 1] } }} />
                {/* its head */}
                <motion.circle r="6" fill="#fff4d6" stroke="#ffd166" strokeWidth="3" initial={{ cx: sp.from[0], cy: sp.from[1], opacity: 1 }}
                  animate={{ cx: run(sp).cx, cy: run(sp).cy, opacity: [1, 1, 0] }} transition={{ duration: TRAVEL, ease: 'linear', times: run(sp).times, opacity: { duration: TRAVEL + 0.25, times: [0, 0.75, 1] } }} />
              </g>
            )}
          </svg>

          {SPOTS.map((s, i) => (
            <motion.div key={brain[i][0]} className="absolute" style={{ left: u(s.card[0]), top: u(s.card[1]), width: u(CARD_W), height: u(CARD_H) }}
              variants={{ h: { opacity: 0, y: 24 }, s: { opacity: 1, y: 0, transition: { duration: 0.8, delay: 0.15 + i * 0.12, ease } } }}
              onMouseEnter={() => { setHold(true); setStep(i) }} onMouseLeave={() => setHold(false)}>
              <Card on={step === i} t={brain[i][0]} d={brain[i][1]} style={{ height: '100%', padding: `${u(26)} ${u(20)}`, '--ct': u(22), '--cd': u(15) } as React.CSSProperties} />
            </motion.div>
          ))}

          <div className="absolute border-t border-[#3b1f70]/40" style={{ left: u(138), right: u(138), top: u(998) }} />
          {gains.map(([t, d], i) => (
            <div key={t} className="absolute" style={{ left: u([138, 668, 1386][i]), top: u(1040) }}>
              <p className="!font-sans font-medium text-[#3b1f70]" style={{ fontSize: u(34) }}>{t}</p>
              <p className="font-body text-black" style={{ fontSize: u(19), marginTop: u(10) }}>{d}</p>
            </div>
          ))}
        </motion.div>

        {/* phones and tablets */}
        <div className="px-6 py-12 sm:px-10 lg:hidden">
          <p className="font-body text-sm uppercase text-purple">How we work</p>
          <h2 className="mt-2 !font-sans text-[34px] font-medium !tracking-normal !text-black">The GCC <span className="text-[#3b1f70]">Brain</span></h2>
          <p className="mt-4 font-body text-[15px] leading-[1.6] text-[#726887]">{INTRO}</p>
          {/* the first two cards, the brain between, the last two */}
          <div className="mt-8"><div className="grid gap-3 sm:grid-cols-2">
            {[0, 1].map((i) => <Card key={i} on={step === i} t={brain[i][0]} d={brain[i][1]} style={{ padding: 20 }} />)}
          </div></div>
          <Stem up={false} active={step === 0 || step === 1} k={step} />
          <div className="relative mx-auto aspect-[601/497] w-full max-w-[420px]">
            <Slot className="h-full w-full object-contain" />
            <Lit stencil={stencil} step={step} />
            <svg aria-hidden className="absolute inset-0 h-full w-full overflow-visible" viewBox={`0 0 ${BW} ${BH}`}>
              {SPOTS.map((p, i) => <circle key={i} cx={p.dot[0] - BX} cy={p.dot[1] - BY} r="11" stroke="#a98ddd" strokeWidth="4" style={{ fill: step === i ? '#ffd166' : '#6d3fc0', transition: `fill .4s ${step === i ? TRAVEL : 0}s` }} />)}
            </svg>
          </div>
          <Stem up active={step === 2 || step === 3} k={step} />
          <div className="grid gap-3 sm:grid-cols-2">
            {[2, 3].map((i) => <Card key={i} on={step === i} t={brain[i][0]} d={brain[i][1]} style={{ padding: 20 }} />)}
          </div>
          <div className="mt-10 grid gap-6 border-t border-[#3b1f70]/40 pt-6 sm:grid-cols-3">
            {gains.map(([t, d]) => <div key={t}><p className="!font-sans text-2xl font-medium text-[#3b1f70]">{t}</p><p className="mt-1 font-body text-[15px] text-black">{d}</p></div>)}
          </div>
        </div>
      </div>
    </section>
  )
}
