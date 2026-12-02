import { motion } from 'motion/react'
import { DarkBlock, DarkHeroText } from '../components/DarkHero'
import CtaBand from '../components/CtaBand'
import { rich } from '../components/rich'

// Placeholder items until Finism supplies research and event details.
const items = [
  ['Original research', 'Placeholder: title and summary of the first Finism research report.', 'Coming soon'],
  ['Invite-only roundtable', 'Placeholder: topic, date and format of the next leadership roundtable.', 'By invitation'],
  ['Event', 'Placeholder: upcoming event details.', 'Coming soon'],
]
const ease = [0.22, 1, 0.36, 1] as const

export default function Research() {
  return (
    <>
      <DarkBlock fade="max(46vw, 760px)">
        <DarkHeroText eyebrow="Insights / Research and events" title="Original research and" accent="invite-only roundtables." intro="What is new from Finism." />
        <div className="grid gap-3 px-5 pb-16 sm:px-8 md:grid-cols-3 lg:px-[max(2.5rem,calc(50%-47.5rem))] lg:pb-24">
          {items.map(([t, d, tag], n) => (
            <motion.div key={t} className="flex h-full flex-col rounded-[28px] border border-solid border-white/10 bg-white/[.04] p-8"
              initial={rich ? { opacity: 0, y: 30 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.8 + n * 0.12, ease }}>
              <span className="self-start rounded-full border border-solid border-[#ffd166]/40 px-3 py-1 font-body text-[11px] font-semibold uppercase tracking-[.14em] text-[#ffd166]">{tag}</span>
              <h2 className="mt-6 font-sans text-[24px] font-semibold !text-white">{t}</h2>
              <p className="mt-3 font-body text-white/70">{d}</p>
            </motion.div>
          ))}
        </div>
      </DarkBlock>
      <CtaBand title="Want to be invited to future roundtables?" label="Book a Strategy Session" to="/plan-your-gcc/strategy-session" />
    </>
  )
}
