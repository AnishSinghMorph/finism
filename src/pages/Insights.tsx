import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { DarkBlock } from '../components/DarkHero'
import { rich } from '../components/rich'
import head from '../assets/insights/insights-head.webp'
import decide from '../assets/insights/decide.svg'
import Reveal from '../components/Reveal'
import Accordion from '../components/Accordion'
import CtaBand from '../components/CtaBand'
import { guides, popularQs } from '../content'

// sparks that drift down into the open head: [where they start, sideways from centre (x 3px), delay s, duration s, colour]
const SPARKS: [number, number, number, string][] = [
  [-28, 0, 4.2, '#cdb8ff'], [-12, 1.3, 3.6, '#ffd166'], [6, 0.6, 4.6, '#cdb8ff'], [20, 2.1, 3.9, '#2cc7c2'],
  [32, 0.9, 4.4, '#cdb8ff'], [-20, 2.8, 4.1, '#2cc7c2'], [12, 3.4, 3.7, '#ffd166'], [-4, 1.9, 4.8, '#e3d8ff'],
]
const ease = [0.22, 1, 0.36, 1] as const

// The Insights opening: the Solutions pages' dark purple block, the heading centred, and the open head (ideas spilling
// out of it) rising from the bottom edge. The head floats a little, a glow breathes above it and sparks drift down into it.
function Hero() {
  const enter = (d: number) => (rich ? { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease } } : {})
  return (
    <section className="relative h-[clamp(760px,190vw,840px)] overflow-hidden px-6 text-center sm:h-[max(50vw,760px)]">
      {/* as the design: the purple deepens to near black at the foot and in the lower corners */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(12,7,22,0)_35%,rgba(12,7,22,.55)_75%,rgba(10,6,18,.92)_100%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_90%_at_50%_30%,rgba(12,7,22,0)_55%,rgba(10,6,18,.6)_100%)]" />
      <div className="relative z-10 pt-32 lg:pt-[max(8.5rem,9.3vw)]">
        <motion.h1 {...enter(0.15)} className="!font-sans font-bold !tracking-normal !text-white" style={{ fontSize: 'clamp(34px, 3.906vw, 75px)', lineHeight: 1.1 }}>
          Learn before you<br />
          <img src={decide} alt="decide." className="mt-[.12em] inline-block" style={{ width: `${237.43 / 75}em`, height: `${54.45 / 75}em` }} />
        </motion.h1>
        <motion.p {...enter(0.35)} className="mx-auto mt-[max(16px,1.4vw)] max-w-[684px] font-body text-[17px] text-white lg:text-[clamp(17px,1.042vw,20px)]">Plain-language guides, answers and research. No forms, no sales pitch.</motion.p>
      </div>
      {/* the head, rising from the bottom edge */}
      <motion.div className="absolute bottom-0 left-1/2 w-[min(62vw,240px)] -translate-x-1/2 sm:w-[max(16vw,240px)]"
        initial={rich ? { opacity: 0, y: 60 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, delay: 0.3, ease }}>
        {/* a glow breathing above the open head */}
        <div aria-hidden className={`absolute left-[-30%] right-[-30%] top-[-6%] aspect-square rounded-full bg-[radial-gradient(closest-side,rgba(169,141,221,.35),rgba(109,63,192,.15)_55%,rgba(109,63,192,0))] ${rich ? 'brain-breathe' : ''}`} />
        <div className={rich ? 'head-float' : ''}>
          <img src={head} alt="" width={734} height={1485} decoding="async" className="relative block w-full" />
        </div>
        {/* sparks falling into the open head: ideas going in */}
        {rich && SPARKS.map(([x, d, t, c], i) => (
          <span key={i} aria-hidden className="spark absolute left-1/2 top-[38%] h-1.5 w-1.5 rounded-full" style={{ '--dx': `${x * 3}px`, background: c, boxShadow: `0 0 8px 2px ${c}`, animationDelay: `${d}s`, animationDuration: `${t}s` } as React.CSSProperties} />
        ))}
      </motion.div>
    </section>
  )
}

export default function Insights() {
  return (
    <>
      <DarkBlock fade="0px" round={false}><Hero /></DarkBlock>
      <div className="h-10 lg:h-14" />
      <section className="px-6">
        <div className="mx-auto max-w-6xl">
          <Reveal><p className="eyebrow">Guides</p></Reveal>
          <div className="mt-6 border-t border-hairline">
            {guides.map((g, n) => (
              <Reveal key={g.slug} delay={n * 0.04}>
                <Link to={`/insights/guides/${g.slug}`} className="group flex items-center justify-between gap-6 border-b border-hairline py-6 transition-colors hover:bg-pale/60 md:px-4">
                  <span className="flex items-baseline gap-6"><span className="text-xs text-purple">0{n + 1}</span><span className="font-sans text-2xl text-deep transition-colors group-hover:text-purple md:text-3xl">{g.title}</span></span>
                  <span aria-hidden className="text-purple transition-transform duration-300 group-hover:translate-x-2">→</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 pt-24">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-2">
          {[
            ['FAQ', 'What a GCC is, size and fit, cost and payback, models, and how to choose a partner.', 'Read the FAQ', '/insights/faq'],
            ['Research and events', 'Original research and invite-only roundtables.', 'See what is new', '/insights/research'],
          ].map(([t, d, a, to], n) => (
            <Reveal key={t} delay={n * 0.1}>
              <Link to={to} className="group block h-full rounded-3xl bg-pale p-8 transition-shadow hover:shadow-[0_24px_50px_-28px_rgba(109,63,192,.5)]">
                <h2 className="text-3xl font-medium">{t}</h2>
                <p className="mt-3 text-muted">{d}</p>
                <span className="mt-8 inline-block text-[15px] font-medium text-purple">{a} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1.5">→</span></span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-6 pt-24">
        <div className="mx-auto max-w-4xl">
          <Reveal><h2 className="mb-8 text-[clamp(1.9rem,4vw,3rem)] font-normal leading-[1.1]">Popular <em>questions.</em></h2></Reveal>
          <Accordion items={popularQs} />
          <Link to="/insights/faq" className="mt-6 inline-block text-[15px] font-medium text-purple">See all questions →</Link>
        </div>
      </section>
      <CtaBand title="Ready for a view on your own situation?" label="Take the Readiness Check" to="/plan-your-gcc/readiness-check" />
    </>
  )
}
