import { useState } from 'react'
import { motion } from 'motion/react'
import { rich } from '../../components/rich'
import { models } from '../../content'

// The wireframe's comparison table, the page's finale: Model, How it works, Best for, Control. Control is a five-step
// meter (Build-Operate-Transfer fills as a rising ramp, Hybrid shows a dashed 2-4 range) with the wireframe's word.
// Pointing at a row lights it and puts the purple orb on its control value. Phones: one card per model.

const ease = [0.22, 1, 0.36, 1] as const
type M = (typeof models)[number]

function Meter({ m, on }: { m: M; on: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex w-[9.5rem] shrink-0 gap-1" role="img" aria-label={`Control: ${m.label}`}>
        {[1, 2, 3, 4, 5].map((c) => {
          const solid = m.rising ? c <= 2 : m.varies ? false : c <= m.control
          const ramp = m.rising && c > 2, range = m.varies && c >= 2 && c <= 4
          return (
            <span key={c} className={`h-2.5 flex-1 rounded-full ${solid ? 'bg-purple' : range ? 'border border-dashed border-purple/70 bg-purple/15' : 'bg-[#3b1f70]/10'}`}
              style={ramp ? { background: `rgba(109,63,192,${0.25 + (c - 2) * 0.22})` } : undefined} />
          )
        })}
        <motion.span aria-hidden className="bead absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${((m.varies ? 3 : m.rising ? 5 : m.control) - 0.5) * 20}%` }} initial={false} animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.4 }} transition={{ duration: 0.35, ease }} />
      </div>
      <span className="font-body text-[14px] font-medium text-deep">{m.label}</span>
    </div>
  )
}

export default function ModelsTable({ order }: { order: M[] }) {
  const [hov, setHov] = useState(-1)
  const v = { once: true, margin: '0px 0px -12% 0px' } as const
  return (
    <section className="bg-pale px-5 pb-10 pt-24 sm:px-8 lg:px-[max(2.5rem,calc(50%-47.5rem))] lg:pt-32">
      <motion.h2 className="max-w-[18em] !font-sans font-medium !tracking-normal text-deep" style={{ fontSize: 'clamp(30px, 3.2vw, 52px)', lineHeight: 1.1 }}
        initial={rich ? { opacity: 0, y: 24 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={v} transition={{ duration: 0.9, ease }}>
        Compare them on <span className="text-purple">control, speed and investment.</span>
      </motion.h2>

      <motion.div className="mt-12 hidden overflow-hidden rounded-[32px] border border-solid border-[#3b1f70]/8 bg-white shadow-[0_40px_90px_-50px_rgba(59,31,112,.45)] lg:block"
        initial={rich ? { opacity: 0, y: 40 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={v} transition={{ duration: 1, ease }} onMouseLeave={() => setHov(-1)}>
        <div className="grid grid-cols-[1.05fr_1.7fr_1.1fr_1.25fr]">
          {['Model', 'How it works', 'Best for', 'Control'].map((h) => <div key={h} className="px-7 pb-5 pt-8 font-sans text-[15px] font-semibold uppercase tracking-[.14em] text-muted">{h}</div>)}
          {order.map((m, r) => (
            <motion.div key={m.name} className={`col-span-4 grid cursor-default grid-cols-subgrid border-t border-solid border-[#3b1f70]/8 transition-colors duration-300 ${hov === r ? 'bg-[#f5f1fd]' : ''}`}
              onMouseEnter={() => setHov(r)} initial={rich ? { opacity: 0, y: 14 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={v} transition={{ duration: 0.6, delay: 0.2 + r * 0.08, ease }}>
              <div className="flex items-center gap-3 px-7 py-6"><span className="font-body text-[12px] font-semibold tracking-[.18em] text-purple">0{r + 1}</span><span className="font-sans text-[clamp(17px,1.2vw,21px)] font-semibold text-deep">{m.name}</span></div>
              <div className="flex items-center px-7 py-6 font-body text-[clamp(14px,1vw,17px)] leading-snug text-ink/85">{m.how}</div>
              <div className="flex items-center px-7 py-6 font-body text-[clamp(14px,1vw,17px)] leading-snug text-ink/85">{m.best}</div>
              <div className="flex items-center px-7 py-6"><Meter m={m} on={hov === r} /></div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <div className="mt-8 flex flex-col gap-4 lg:hidden">
        {order.map((m, r) => (
          <motion.article key={m.name} className="rounded-[24px] bg-white p-5 shadow-[0_30px_60px_-40px_rgba(59,31,112,.5)]"
            initial={rich ? { opacity: 0, y: 20 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={v} transition={{ duration: 0.6, ease }}>
            <p className="flex items-baseline gap-2"><span className="font-body text-[12px] font-semibold tracking-[.18em] text-purple">0{r + 1}</span><span className="font-sans text-[19px] font-semibold text-deep">{m.name}</span></p>
            <p className="mt-3 font-body text-[11px] font-semibold uppercase tracking-[.16em] text-muted">How it works</p>
            <p className="mt-1 font-body text-[15px] leading-snug text-ink/85">{m.how}</p>
            <p className="mt-3 font-body text-[11px] font-semibold uppercase tracking-[.16em] text-muted">Best for</p>
            <p className="mt-1 font-body text-[15px] leading-snug text-ink/85">{m.best}</p>
            <p className="mb-2 mt-3 font-body text-[11px] font-semibold uppercase tracking-[.16em] text-muted">Control</p>
            <Meter m={m} on />
          </motion.article>
        ))}
      </div>
    </section>
  )
}
