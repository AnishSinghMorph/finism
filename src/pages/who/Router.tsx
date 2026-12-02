import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { rich } from '../../components/rich'
import { segments, situations } from '../../content'
import { Orb, OrbDefs } from './Motif'

// "Find your situation" (the wireframe's table) as a router: pick a situation and the diagram routes it, situation ->
// typical buyer -> the groups it belongs to (solid line) and the groups it also fits (dashed). Every cell of the
// wireframe table appears once: situations on the buttons, typical buyer and also fits in the diagram.

const ease = [0.22, 1, 0.36, 1] as const
// which group (segments order) each row's typical buyer and its "also fits" belong to
const GROUPS: { typical: number[]; also: number[] }[] = [
  { typical: [0], also: [1, 2] },
  { typical: [1], also: [2] },
  { typical: [2], also: [0] },
]
const GX = [70, 200, 330] // group nodes along the bottom of a 400-wide diagram

export default function Router() {
  const [row, setRow] = useState(0)
  const { typical, also } = GROUPS[row]
  return (
    <section className="bg-white px-5 py-24 sm:px-8 lg:px-[max(2.5rem,calc(50%-47.5rem))] lg:py-32">
      <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16">
        <div>
          <motion.h2 className="!font-sans font-medium !tracking-normal text-deep" style={{ fontSize: 'clamp(32px, 3.6vw, 60px)', lineHeight: 1.05 }}
            initial={rich ? { opacity: 0, y: 24 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -10% 0px' }} transition={{ duration: 0.9, ease }}>
            Find <span className="text-purple">your situation</span>
          </motion.h2>
          <div className="mt-8 flex flex-col gap-3" role="group" aria-label="Your situation">
            {situations.map(([s], i) => (
              <button key={s} type="button" aria-pressed={row === i} onClick={() => setRow(i)}
                className={`group flex items-center gap-4 rounded-full border border-solid py-2 pl-2 pr-6 text-left transition-[background-color,border-color,color] duration-300 ${row === i ? 'border-deep bg-deep text-white' : 'border-[#3b1f70]/15 bg-white text-deep hover:border-deep'}`}>
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full font-body text-[13px] font-semibold transition-colors duration-300 ${row === i ? 'bg-white/12 text-[#cdb8ff]' : 'bg-pale text-purple'}`}>0{i + 1}</span>
                <span className="font-sans text-[clamp(17px,1.3vw,21px)] font-semibold">{s}</span>
              </button>
            ))}
          </div>
        </div>

        {/* the route */}
        <div className="relative overflow-hidden rounded-[32px] bg-pale p-6 sm:p-9">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={row} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              <div className="mx-auto w-fit rounded-full bg-deep px-5 py-2.5 text-center font-sans text-[15px] font-semibold text-white">{situations[row][0]}</div>
              <svg viewBox="0 0 400 40" className="block h-10 w-full" aria-hidden><motion.line x1="200" y1="0" x2="200" y2="40" stroke="#6d3fc0" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, ease }} /></svg>
              <div className="mx-auto max-w-[22rem] rounded-[20px] bg-white px-5 py-4 text-center shadow-[0_20px_40px_-26px_rgba(59,31,112,.5)]">
                <p className="font-body text-[11px] font-semibold uppercase tracking-[.18em] text-muted">Typical buyer</p>
                <p className="mt-1 font-sans text-[19px] font-semibold text-deep">{situations[row][1]}</p>
              </div>
              <svg viewBox="0 0 400 120" className="block h-auto w-full overflow-visible" aria-hidden>
                <OrbDefs />
                {GX.map((x, g) => {
                  const t = typical.includes(g), a = also.includes(g)
                  if (!t && !a) return null
                  return <motion.path key={g} d={`M200 0 C200 60, ${x} 50, ${x} 100`} fill="none" stroke="#6d3fc0" strokeWidth={t ? 2.5 : 1.6} strokeDasharray={a ? '5 6' : undefined} opacity={t ? 1 : 0.6}
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.35, ease }} />
                })}
                {GX.map((x, g) => {
                  const t = typical.includes(g), a = also.includes(g)
                  return t || a ? <Orb key={g} cx={x} cy={104} r={t ? 10 : 7} d={0.75} /> : <circle key={g} cx={x} cy={104} r="6" fill="#3b1f70" opacity=".12" />
                })}
              </svg>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                {segments.map((s, g) => {
                  const t = typical.includes(g), a = also.includes(g)
                  return <p key={s.name} className={`font-sans text-[13px] font-semibold leading-tight sm:text-[15px] ${t ? 'text-deep' : a ? 'text-purple' : 'text-[#3b1f70]/30'}`}>{s.name}</p>
                })}
              </div>
              <div className="mt-7 border-t border-solid border-[#3b1f70]/10 pt-5">
                <p className="font-body text-[11px] font-semibold uppercase tracking-[.18em] text-muted">Also fits</p>
                <p className="mt-1 font-body text-[16px] leading-snug text-ink/85">{situations[row][2]}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-14 flex justify-center">
        <Link to="/plan-your-gcc" className="group inline-flex h-[56px] items-center gap-2 rounded-full bg-[#ffd166] px-9 font-sans text-[16px] font-bold text-deep transition-transform duration-300 hover:-translate-y-0.5">Plan Your GCC <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span></Link>
      </div>
    </section>
  )
}
