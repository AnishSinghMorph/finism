import { motion } from 'motion/react'
import { rich } from '../components/rich'
import { segments } from '../content'
import { Motif } from './who/Motif'
import Profiles from './who/Profiles'
import Router from './who/Router'

// Who We Help (wireframe page 9), a light, editorial page: the heading with a scale motif that builds itself (one centre,
// a repeatable row, a network), the three groups as panels (risk struck through, need written in), then "Find your
// situation" as a router. Wireframe copy only.
const ease = [0.22, 1, 0.36, 1] as const
const enter = (d: number) => (rich ? { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease } } : {})

export default function WhoWeHelp() {
  return (
    <>
      <section className="bg-pale px-5 pb-16 pt-36 sm:px-8 lg:px-[max(2.5rem,calc(50%-47.5rem))] lg:pb-20 lg:pt-44">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
          <div>
            <motion.p {...enter(0.1)} className="eyebrow">Solutions / Who we help</motion.p>
            <motion.h1 {...enter(0.2)} className="mt-5 !font-sans font-semibold !tracking-normal text-deep" style={{ fontSize: 'clamp(40px, 4.8vw, 86px)', lineHeight: 1.02 }}>
              Enterprise-grade delivery, <span className="text-purple">sized to your scale.</span>
            </motion.h1>
            <motion.p {...enter(0.35)} className="mt-7 max-w-[36em] font-body text-[18px] leading-[1.5] text-ink/80 lg:text-[20px]">For mid and small-scale companies, PE-backed portfolios and large enterprises. These groups overlap, so start from your situation.</motion.p>
          </div>
          {/* the scale motif: three groups, three shapes */}
          <motion.div {...enter(0.3)} className="relative overflow-hidden rounded-[32px] bg-[#241640] p-7 sm:p-9">
            <span aria-hidden className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(124,79,214,.5),rgba(124,79,214,0)_70%)]" />
            {segments.map((s, i) => (
              <div key={s.name} className={`relative grid grid-cols-[8.5rem_1fr] items-center gap-4 py-4 sm:grid-cols-[10rem_1fr] ${i ? 'border-t border-solid border-white/10' : ''}`}>
                <p className="font-sans text-[15px] font-semibold leading-tight text-white sm:text-[17px]"><span className="mb-1 block font-body text-[11px] tracking-[.2em] text-[#b69af0]">0{i + 1}</span>{s.name}</p>
                <div className="max-w-[260px]"><Motif g={i} d={0.5 + i * 0.35} /></div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>
      <Profiles />
      <Router />
    </>
  )
}
