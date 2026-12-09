import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'motion/react'
import { rich } from '../../components/rich'
import { brain } from '../../content'
import BrainVideo from './BrainVideo'

// "The GCC Brain" (Figma 332:215): a white 1796 x 1174 panel on the lavender page. The brain drawing sits in the middle;
// four purple cards (gold titles) are joined to points on it by thin elbow lines; the three gains run along the foot.
// Desktop scales the design as one piece (u(n) = design px of the 1796 panel); below lg it stacks.

const u = (n: number) => `calc(${n} * 100cqw / 1796)`
const ease = [0.22, 1, 0.36, 1] as const
const INTRO = 'The GCC Brain is the method behind everything we build. Artificial intelligence (AI) workflows draft the first version of each task in hours. A Finism practitioner checks and shapes every output with you. It is not a product you log into. It is how we work.'
const gains = [['Faster', 'Weeks of work in days.'], ['More consistent', 'A proven method, not one person’s memory.'], ['Leaner', 'Less manual work, lower cost.']]

// the cards in brain order (Your information, How it connects, Our GCC knowledge, The AI workflow), design px:
// card top-left, the point on the brain, and the elbow the line turns at
const SPOTS = [
  { card: [142, 331], dot: [743, 481], elbow: [702, 440], from: [465, 440] },
  { card: [203, 708], dot: [758, 684], elbow: [658, 784], from: [526, 784] },
  { card: [1335, 358], dot: [1079, 498], elbow: [1146, 431], from: [1335, 431] },
  { card: [1251, 776], dot: [1053, 735], elbow: [1165, 847], from: [1251, 847] },
] as const
const CARD_W = 323, CARD_H = 145 // a card's least height: it grows when its text (which never goes below 14px) needs more
// as the design: solid #6D3FC0, a 2px white (38%) stroke inside, radius 20, the title in teal
const CARD = 'rounded-[20px] bg-[#6d3fc0] shadow-[inset_0_0_0_2px_rgba(255,255,255,.38),0_24px_40px_-18px_rgba(59,31,112,.45)]'

const Card = ({ t, d, style, on = false }: { t: string; d: string; style?: React.CSSProperties; on?: boolean }) => (
  <div className={`${CARD} transition-transform duration-500 ${on ? '-translate-y-1' : ''}`} style={style}>
    <h3 className="!font-sans font-bold !tracking-normal !text-[#2cc7c2]" style={{ fontSize: 'max(18px, var(--ct, 22px))' }}>{t}</h3>
    <p className="mt-[.5em] font-body leading-[1.5] text-white" style={{ fontSize: 'max(14px, var(--cd, 15px))' }}>{d}</p>
  </div>
)

// the light that runs from a card to its point: [x keyframes, y keyframes, times], even speed over both legs
const run = (s: { from: readonly number[]; elbow: readonly number[]; dot: readonly number[] }) => {
  const a = Math.hypot(s.elbow[0] - s.from[0], s.elbow[1] - s.from[1]), b = Math.hypot(s.dot[0] - s.elbow[0], s.dot[1] - s.elbow[1])
  return { cx: [s.from[0], s.elbow[0], s.dot[0]], cy: [s.from[1], s.elbow[1], s.dot[1]], times: [0, a / (a + b), 1] }
}
const BX = 497, BY = 407, BW = 800, BH = 450 // the brain film's frame (16:9), design px
const TRAVEL = 0.75 // seconds for a signal to reach the brain
// phones: the brain in a BW x MH box (PAD of room above and below for the lines); points are the desktop ones moved
// into it. Lines leave the card stack above (top edge) or below (bottom edge), drop straight, then angle to the point.
const PAD = 90, MH = BH + PAD * 2
const md = (i: number) => [SPOTS[i].dot[0] - BX, SPOTS[i].dot[1] - BY + PAD] as const
const MSPOTS = [
  { from: [BW * 0.25, 0], elbow: [BW * 0.25, PAD + BH * 0.12], dot: md(0) },
  { from: [BW * 0.25, MH], elbow: [BW * 0.25, PAD + BH * 0.95], dot: md(1) },
  { from: [BW * 0.75, 0], elbow: [BW * 0.75, PAD + BH * 0.12], dot: md(2) },
  { from: [BW * 0.75, MH], elbow: [BW * 0.75, PAD + BH * 0.95], dot: md(3) },
] as const

// phones, one column: the stretch of a far card's line seen between two stacked cards (it passes behind the near one)
// the phone box is 150% of the column (the film has wide white margins), so a line at x in the box sits here
const ZOOM = 1.5
const Gap = ({ x, on }: { x: number; on: boolean }) => (
  <div aria-hidden className="relative h-3 sm:hidden">
    <span className="absolute inset-y-0 w-px bg-[#3b1f70]/45" style={{ left: `${((x / BW) * ZOOM - (ZOOM - 1) / 2) * 100}%` }} />
    <span className="absolute inset-y-0 w-[2px] -translate-x-[.5px] bg-[#2cc7c2] transition-opacity duration-500" style={{ left: `${((x / BW) * ZOOM - (ZOOM - 1) / 2) * 100}%`, opacity: on ? 1 : 0 }} />
  </div>
)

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
  const at = sp ? ([(sp.dot[0] - BX) / BW, (sp.dot[1] - BY) / BH] as [number, number]) : null // where the signal lands, on the image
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

          {/* the brain: it rises into view; a looping film of its neurons firing (BrainVideo) */}
          <motion.div className="absolute" style={{ left: u(BX), top: u(BY), width: u(BW), height: u(BH) }}
            variants={{ h: { clipPath: 'inset(140% -40% -40% -40%)' }, s: { clipPath: 'inset(-40% -40% -40% -40%)', transition: { duration: 1.5, ease } } }}>
            <BrainVideo fire={step} at={at} active={inView} />
          </motion.div>

          {/* lines and points */}
          <svg aria-hidden className="absolute inset-0 h-full w-full" viewBox="0 0 1796 1174">
            {SPOTS.map((s, i) => (
              <g key={i}>
                <motion.polyline points={`${s.from.join(',')} ${s.elbow.join(',')} ${s.dot.join(',')}`} fill="none" stroke="#3b1f70" strokeOpacity=".55" strokeWidth="1.3"
                  variants={{ h: { pathLength: 0 }, s: { pathLength: 1, transition: { duration: 0.9, delay: 0.35 + i * 0.15, ease } } }} />
                <circle cx={s.dot[0]} cy={s.dot[1]} r="14" fill="#6d3fc0" opacity=".18" className={rich ? 'brain-pulse' : ''} style={{ animationDelay: `${i * 0.6}s`, transformOrigin: `${s.dot[0]}px ${s.dot[1]}px` }} />
                <circle cx={s.dot[0]} cy={s.dot[1]} r="8" stroke="#a98ddd" strokeWidth="3" style={{ fill: step === i ? '#2cc7c2' : '#6d3fc0', transition: `fill .4s ${step === i ? TRAVEL : 0}s` }} />
              </g>
            ))}
            {sp && (
              <g key={step}>
                {/* the line lights from the card to the brain, then fades */}
                <motion.polyline points={`${sp.from.join(',')} ${sp.elbow.join(',')} ${sp.dot.join(',')}`} fill="none" stroke="#2cc7c2" strokeWidth="2.5" strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 1 }} animate={{ pathLength: 1, opacity: [1, 1, 0] }} transition={{ pathLength: { duration: TRAVEL, ease: 'linear' }, opacity: { duration: 1.8, times: [0, 0.55, 1] } }} />
                {/* its head */}
                <motion.circle r="6" fill="#e0fbfa" stroke="#2cc7c2" strokeWidth="3" initial={{ cx: sp.from[0], cy: sp.from[1], opacity: 1 }}
                  animate={{ cx: run(sp).cx, cy: run(sp).cy, opacity: [1, 1, 0] }} transition={{ duration: TRAVEL, ease: 'linear', times: run(sp).times, opacity: { duration: TRAVEL + 0.25, times: [0, 0.75, 1] } }} />
              </g>
            )}
          </svg>

          {SPOTS.map((s, i) => (
            <motion.div key={brain[i][0]} className="absolute" style={{ left: u(s.card[0]), top: u(s.card[1]), width: u(CARD_W) }}
              variants={{ h: { opacity: 0, y: 24 }, s: { opacity: 1, y: 0, transition: { duration: 0.8, delay: 0.15 + i * 0.12, ease } } }}
              onMouseEnter={() => { setHold(true); setStep(i) }} onMouseLeave={() => setHold(false)}>
              <Card on={step === i} t={brain[i][0]} d={brain[i][1]} style={{ minHeight: u(CARD_H), padding: `${u(26)} ${u(20)}`, '--ct': u(22), '--cd': u(15) } as React.CSSProperties} />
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
        <div className="overflow-hidden rounded-[28px] px-6 py-12 sm:px-10 lg:hidden">
          <p className="font-body text-sm uppercase text-purple">How we work</p>
          <h2 className="mt-2 !font-sans text-[34px] font-medium !tracking-normal !text-black">The GCC <span className="text-[#3b1f70]">Brain</span></h2>
          <p className="mt-4 font-body text-[15px] leading-[1.6] text-[#726887]">{INTRO}</p>
          {/* the brain between the cards: the two with points high on the brain above it, the two with low points
              below; each card has its own line from the stack to its point, and the signal runs along it */}
          {/* on one column the far card's line shows in the gap between the two cards, so it reads as its own */}
          <div className="mt-8 grid sm:grid-cols-2 sm:gap-3"><Card on={step === 0} t={brain[0][0]} d={brain[0][1]} style={{ padding: 20 }} /><Gap x={MSPOTS[0].from[0]} on={step === 0} /><Card on={step === 2} t={brain[2][0]} d={brain[2][1]} style={{ padding: 20 }} /></div>
          <div className="relative -mx-[25%] w-[150%] sm:mx-auto sm:w-full sm:max-w-[560px]" style={{ aspectRatio: `${BW} / ${MH}` }}>
            <div className="absolute inset-x-0" style={{ top: `${(PAD / MH) * 100}%`, height: `${(BH / MH) * 100}%` }}>
              <BrainVideo fire={step} at={at} active={inView} />
            </div>
            <svg aria-hidden className="absolute inset-0 h-full w-full overflow-visible" viewBox={`0 0 ${BW} ${MH}`}>
              {MSPOTS.map((m, i) => (
                <g key={i}>
                  <polyline points={`${m.from.join(',')} ${m.elbow.join(',')} ${m.dot.join(',')}`} fill="none" stroke="#3b1f70" strokeOpacity=".45" strokeWidth="2" />
                  <circle cx={m.dot[0]} cy={m.dot[1]} r="11" stroke="#a98ddd" strokeWidth="4" style={{ fill: step === i ? '#2cc7c2' : '#6d3fc0', transition: `fill .4s ${step === i ? TRAVEL : 0}s` }} />
                </g>
              ))}
              {step >= 0 && (
                <g key={step}>
                  <motion.polyline points={`${MSPOTS[step].from.join(',')} ${MSPOTS[step].elbow.join(',')} ${MSPOTS[step].dot.join(',')}`} fill="none" stroke="#2cc7c2" strokeWidth="4" strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 1 }} animate={{ pathLength: 1, opacity: [1, 1, 0] }} transition={{ pathLength: { duration: TRAVEL, ease: 'linear' }, opacity: { duration: 1.8, times: [0, 0.55, 1] } }} />
                  <motion.circle r="9" fill="#e0fbfa" stroke="#2cc7c2" strokeWidth="4" initial={{ cx: MSPOTS[step].from[0], cy: MSPOTS[step].from[1], opacity: 1 }}
                    animate={{ cx: run(MSPOTS[step]).cx, cy: run(MSPOTS[step]).cy, opacity: [1, 1, 0] }} transition={{ duration: TRAVEL, ease: 'linear', times: run(MSPOTS[step]).times, opacity: { duration: TRAVEL + 0.25, times: [0, 0.75, 1] } }} />
                </g>
              )}
            </svg>
          </div>
          <div className="grid sm:grid-cols-2 sm:gap-3"><Card on={step === 1} t={brain[1][0]} d={brain[1][1]} style={{ padding: 20 }} /><Gap x={MSPOTS[3].from[0]} on={step === 3} /><Card on={step === 3} t={brain[3][0]} d={brain[3][1]} style={{ padding: 20 }} /></div>
          <div className="mt-10 grid gap-6 border-t border-[#3b1f70]/40 pt-6 sm:grid-cols-3">
            {gains.map(([t, d]) => <div key={t}><p className="!font-sans text-2xl font-medium text-[#3b1f70]">{t}</p><p className="mt-1 font-body text-[15px] text-black">{d}</p></div>)}
          </div>
        </div>
      </div>
    </section>
  )
}
