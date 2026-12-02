import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { DarkBlock, DarkHeroText } from '../components/DarkHero'
import CtaBand from '../components/CtaBand'
import Reveal from '../components/Reveal'
import { rich } from '../components/rich'
import { brain } from '../content'

// Why Finism: the dark opening with the two leaders, Charu's experience across the lifecycle, then the GCC Brain as a
// pinned run: the orb travels the four steps and each lights as it passes, ending on the three results.
const ease = [0.22, 1, 0.36, 1] as const
const people = [
  ['Charu', 'Founder', 'Advisory, setup and run experience across global clients in multiple industries.'],
  ['Lamar', 'Senior Vice President, Client Partnerships', 'Profile to be added.'],
]
const exp = [
  ['Advisory', 'Business case, target operating model, brownfield transformation across governance, location and organisation.'],
  ['Setup and Build', 'Greenfield builds: HR and finance policy, employer branding, IT and workspace set-up, hiring, transition.'],
  ['Run', 'Steady-state operations across talent, HR, finance, workspace, IT and employer branding.'],
]
const perks = [['Faster', 'Weeks of work in days.'], ['More consistent', 'A proven method, not one person’s memory.'], ['Leaner', 'Less manual work, lower cost.']]
const pad = 'px-5 sm:px-8 lg:px-[max(2.5rem,calc(50%-47.5rem))]'

function Brain() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: t } = useScroll({ target: ref, offset: ['start 0.6', 'end end'] })
  const run = useTransform(t, [0.08, 0.78], [0, 1], { clamp: true })
  const left = useTransform(run, (v) => `${v * 100}%`)
  const [lit, setLit] = useState(rich ? -1 : 4)
  useMotionValueEvent(run, 'change', (v) => { const n = v < 0.02 ? -1 : v > 0.98 ? 4 : Math.min(3, Math.floor(v * 4)); setLit((o) => (o === n ? o : n)) })
  return (
    <section ref={ref} className={`relative ${rich ? 'md:h-[260vh]' : ''}`}>
      {/* pinned on tablets and up; phones scroll through it and the steps light as they pass */}
      <div className={`py-16 ${rich ? 'md:sticky md:top-0 md:flex md:h-[100svh] md:items-center md:py-0' : ''} ${pad}`}>
        <div className="relative w-full overflow-hidden rounded-[40px] bg-[#241640] px-6 py-14 sm:px-12 lg:px-16 lg:py-20">
          <span aria-hidden className="pointer-events-none absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(124,79,214,.45),rgba(124,79,214,0)_70%)]" />
          <div className="relative">
            <p className="font-body text-[12px] font-semibold uppercase tracking-[.22em] text-[#b69af0]">How we work</p>
            <h2 className="mt-4 max-w-[18em] !font-sans font-semibold !tracking-normal !text-white" style={{ fontSize: 'clamp(28px, 3vw, 52px)', lineHeight: 1.1 }}>The GCC Brain is the method <span className="text-[#cdb8ff]">behind everything we build.</span></h2>
            <p className="mt-5 max-w-[40em] font-body text-[17px] leading-[1.55] text-white/75">AI workflows draft the first version of each task in hours. A Finism practitioner checks and shapes every output with you. It is not a product you log into. It is how we work.</p>

            {/* the run: a track with the orb, four steps beneath */}
            <div className="relative mt-12 hidden h-[3px] rounded-full bg-white/12 md:block">
              <motion.span className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#4a2a8c] via-[#7c4fd6] to-[#b69af0]" style={{ width: rich ? left : '100%' }} />
              <motion.span className="bead absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2" style={{ left: rich ? left : '100%' }} />
            </div>
            <div className="mt-8 grid gap-3 md:grid-cols-4">
              {brain.map(([h, d], n) => {
                const on = lit >= n
                return (
                  <div key={h} className={`rounded-[22px] border border-solid p-6 transition-[background-color,border-color,opacity] duration-500 ${on ? 'border-[#b69af0]/40 bg-white/[.07] opacity-100' : 'border-white/10 bg-transparent opacity-45'}`}>
                    <span className={`grid h-8 w-8 place-items-center rounded-full font-body text-[13px] font-semibold transition-colors duration-500 ${on ? 'bg-[#ffd166] text-deep' : 'bg-white/10 text-white/70'}`}>{n + 1}</span>
                    <h3 className="mt-5 font-sans text-[19px] font-semibold !text-white">{h}</h3>
                    <p className="mt-2 font-body text-[15px] leading-snug text-white/65">{d}</p>
                  </div>
                )
              })}
            </div>
            <motion.div className="mt-10 grid gap-6 border-t border-solid border-white/10 pt-8 md:grid-cols-3"
              animate={{ opacity: lit >= 4 ? 1 : 0.25, y: lit >= 4 ? 0 : 10 }} transition={{ duration: 0.6, ease }}>
              {perks.map(([h, d]) => <div key={h}><p className="font-sans text-[24px] font-semibold text-[#ffd166]">{h}</p><p className="mt-1 font-body text-white/70">{d}</p></div>)}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function WhyFinism() {
  return (
    <>
      <DarkBlock fade="max(46vw, 760px)">
        <DarkHeroText eyebrow="Why Finism" title="Practitioners who have" accent="built and run GCCs." intro="Leadership, experience and the method behind every build." />
        <div className={`grid gap-3 pb-16 md:grid-cols-2 lg:pb-24 ${pad}`}>
          {people.map(([n, r, b], i) => (
            <motion.div key={n} className="flex gap-6 rounded-[28px] border border-solid border-white/10 bg-white/[.04] p-7 sm:p-9"
              initial={rich ? { opacity: 0, y: 30 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.8 + i * 0.12, ease }}>
              <span className="bead grid h-16 w-16 shrink-0 place-items-center font-sans text-[24px] font-bold text-white">{n[0]}</span>
              <div>
                <h3 className="font-sans text-[28px] font-semibold !text-white">{n}</h3>
                <p className="mt-1 font-body text-[12px] font-semibold uppercase tracking-[.16em] text-[#b69af0]">{r}</p>
                <p className="mt-4 font-body text-[16px] leading-[1.5] text-white/75">{b}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </DarkBlock>

      <section className={`pt-24 lg:pt-32 ${pad}`}>
        <Reveal><p className="eyebrow">Charu’s GCC experience</p></Reveal>
        <div className="relative mt-8 grid gap-3 md:grid-cols-3">
          {exp.map(([h, d], n) => (
            <Reveal key={h} delay={n * 0.1} className="group h-full rounded-[28px] bg-pale p-8 transition-colors duration-500 hover:bg-[#241640]">
              <span className="font-sans text-[56px] font-semibold leading-none text-purple/25 transition-colors duration-500 group-hover:text-[#b69af0]/40">0{n + 1}</span>
              <h3 className="mt-6 font-sans text-[26px] font-semibold text-deep transition-colors duration-500 group-hover:!text-white">{h}</h3>
              <p className="mt-3 font-body text-[16px] leading-[1.5] text-muted transition-colors duration-500 group-hover:text-white/75">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <Brain />

      <section className={`grid gap-10 pt-8 md:grid-cols-2 ${pad}`}>
        <Reveal>
          <p className="eyebrow">Previous work</p>
          <p className="mt-4 font-sans text-[clamp(20px,1.6vw,26px)] font-medium leading-[1.35] text-deep">Advisory, build and run delivered for global clients in retail, real estate services, insurance, food service and grocery.</p>
          <p className="mt-3 text-muted">Case studies will follow.</p>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow">Partners</p>
          <p className="mt-4 font-sans text-[clamp(24px,2vw,32px)] font-semibold text-deep">Gopalan Workspace</p>
        </Reveal>
      </section>
      <CtaBand title="Work directly with the people who have done it." label="Book a Strategy Session" to="/plan-your-gcc/strategy-session" />
    </>
  )
}
