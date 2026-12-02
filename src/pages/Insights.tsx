import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { DarkBlock, DarkHeroText } from '../components/DarkHero'
import Reveal from '../components/Reveal'
import Accordion from '../components/Accordion'
import CtaBand from '../components/CtaBand'
import { rich } from '../components/rich'
import { guides, popularQs } from '../content'

// Insights: the guides are the dark opening's shelf (numbered rows that light on hover), then the FAQ and research doors
// and the popular questions on light.
const ease = [0.22, 1, 0.36, 1] as const
const pad = 'px-5 sm:px-8 lg:px-[max(2.5rem,calc(50%-47.5rem))]'

export default function Insights() {
  return (
    <>
      <DarkBlock fade="max(46vw, 760px)">
        <DarkHeroText eyebrow="Insights" title="Learn before" accent="you decide." intro="Plain-language guides, answers and research. No forms, no sales pitch." />
        <div className={`pb-16 lg:pb-24 ${pad}`}>
          <p className="font-body text-[12px] font-semibold uppercase tracking-[.22em] text-[#b69af0]">Guides</p>
          <div className="mt-5 border-t border-solid border-white/12">
            {guides.map((g, n) => (
              <motion.div key={g.slug} initial={rich ? { opacity: 0, y: 20 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.8 + n * 0.08, ease }}>
                <Link to={`/insights/guides/${g.slug}`} className="group relative flex items-center justify-between gap-6 border-b border-solid border-white/12 py-6 md:px-4">
                  <span aria-hidden className="absolute inset-0 origin-left scale-x-0 rounded-[18px] bg-white/[.06] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-x-100" />
                  <span className="relative flex items-baseline gap-6"><span className="font-body text-[12px] font-semibold text-[#ffd166]">0{n + 1}</span><span className="font-sans text-[clamp(22px,2vw,32px)] font-semibold text-white">{g.title}</span></span>
                  <span aria-hidden className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-solid border-white/25 text-white transition-all duration-300 group-hover:border-[#ffd166] group-hover:bg-[#ffd166] group-hover:text-deep">→</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </DarkBlock>

      <section className={`grid gap-3 pt-24 md:grid-cols-2 lg:pt-32 ${pad}`}>
        {[
          ['FAQ', 'What a GCC is, size and fit, cost and payback, models, and how to choose a partner.', 'Read the FAQ', '/insights/faq'],
          ['Research and events', 'Original research and invite-only roundtables.', 'See what is new', '/insights/research'],
        ].map(([t, d, a, to], n) => (
          <Reveal key={t} delay={n * 0.1}>
            <Link to={to} className="group relative block h-full overflow-hidden rounded-[32px] bg-pale p-9 transition-colors duration-500 hover:bg-[#241640]">
              <span aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(124,79,214,.5),rgba(124,79,214,0)_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <h2 className="relative font-sans text-[clamp(28px,2.4vw,40px)] font-semibold text-deep transition-colors duration-500 group-hover:!text-white">{t}</h2>
              <p className="relative mt-3 max-w-md text-muted transition-colors duration-500 group-hover:text-white/75">{d}</p>
              <span className="relative mt-10 inline-flex items-center gap-2 font-sans text-[15px] font-bold text-purple transition-colors duration-500 group-hover:text-[#ffd166]">{a} <span aria-hidden className="transition-transform group-hover:translate-x-1.5">→</span></span>
            </Link>
          </Reveal>
        ))}
      </section>

      <section className="px-5 pt-24 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <Reveal><h2 className="mb-8 !font-sans font-semibold !tracking-normal text-deep" style={{ fontSize: 'clamp(30px, 3vw, 48px)', lineHeight: 1.1 }}>Popular <span className="text-purple">questions.</span></h2></Reveal>
          <Accordion items={popularQs} />
          <Link to="/insights/faq" className="mt-6 inline-block font-sans text-[15px] font-bold text-purple">See all questions →</Link>
        </div>
      </section>
      <CtaBand title="Ready for a view on your own situation?" label="Take the Readiness Check" to="/plan-your-gcc/readiness-check" />
    </>
  )
}
