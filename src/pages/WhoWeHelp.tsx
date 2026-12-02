import { motion } from 'motion/react'
import { rich } from '../components/rich'
import { DarkBlock, DarkHeroText } from '../components/DarkHero'
import { segments } from '../content'
import { Motif } from './who/Motif'
import Profiles from './who/Profiles'
import Router from './who/Router'

// Who We Help (wireframe page 9): the dark opening with the scale motif building itself under the heading (one centre,
// a repeatable row, a network), then the three groups as panels (risk struck through, need written in), then "Find your
// situation" as a router. Wireframe copy only.
const ease = [0.22, 1, 0.36, 1] as const

export default function WhoWeHelp() {
  return (
    <>
      <DarkBlock fade="max(46vw, 760px)">
        <DarkHeroText eyebrow="Solutions / Who we help" title="Enterprise-grade delivery, sized to" accent="your scale." intro="For mid and small-scale companies, PE-backed portfolios and large enterprises. These groups overlap, so start from your situation." />
        <div className="grid gap-3 px-5 pb-16 sm:px-8 md:grid-cols-3 lg:px-[max(2.5rem,calc(50%-47.5rem))] lg:pb-24">
          {segments.map((s, i) => (
            <motion.div key={s.name} className="rounded-[28px] border border-solid border-white/10 bg-white/[.04] p-7"
              initial={rich ? { opacity: 0, y: 30 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.8 + i * 0.12, ease }}>
              <p className="font-body text-[12px] font-semibold tracking-[.22em] text-[#b69af0]">0{i + 1}</p>
              <p className="mt-1 font-sans text-[20px] font-semibold text-white">{s.name}</p>
              <div className="mx-auto mt-6 max-w-[240px]"><Motif g={i} d={1.1 + i * 0.3} /></div>
            </motion.div>
          ))}
        </div>
      </DarkBlock>
      <Profiles />
      <Router />
    </>
  )
}
