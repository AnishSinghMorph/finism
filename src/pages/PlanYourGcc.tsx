import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { DarkBlock } from '../components/DarkHero'
import HeadHero, { ART_W, Glow } from '../components/HeadHero'
import { rich } from '../components/rich'
import { offers } from '../content'
import steps from '../assets/insights/plan-steps.svg'

const rows: [string, 'job' | 'give' | 'get' | 'next'][] = [['Its job', 'job'], ['You provide', 'give'], ['You receive', 'get'], ['What happens next', 'next']]
const ease = [0.22, 1, 0.36, 1] as const

// each card wipes open from the left as it scrolls in (clip-path + transform only)
const wipe = { h: { clipPath: 'inset(-30% 100% -30% 0%)', x: -40 }, s: { clipPath: 'inset(-30% -10% -30% -10%)', x: 0, transition: { duration: 1.1, ease } } }
// the trigger sits on a plain wrapper: a fully clipped card has no visible area for the observer to see
const watch = rich ? { initial: 'h', whileInView: 's', viewport: { once: true, margin: '-12% 0px' } } : {}

export default function PlanYourGcc() {
  return (
    <>
      {/* the same purple opening as the other pages: the three starting points as glowing steps */}
      <DarkBlock fade="0px" round={false}>
        <HeadHero title={<>Three ways to start.<br className="hidden sm:block" />{' '}<Glow>Each has one clear job.</Glow></>}
          intro="Choose by where you are. Each one tells you what we need, what you get and what happens next."
          art={{ node: <img src={steps} alt="" width={1400} height={340} decoding="async" className={`block h-auto w-full [mask-image:linear-gradient(180deg,#000_72%,transparent_100%),linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)] [mask-composite:intersect] ${rich ? 'head-float' : ''}`} />, className: ART_W, ratio: 1400 / 340 }} />
      </DarkBlock>
      <div className="h-10 lg:h-14" />
      <section className="px-6 pb-28">
        <div className="mx-auto flex max-w-6xl flex-col gap-6">
          {offers.map((o, n) => (
            <motion.div key={o.name} {...watch}><motion.article variants={rich ? wipe : undefined}
              className="group relative grid overflow-hidden rounded-[28px] border border-hairline bg-white shadow-[0_30px_60px_-40px_rgba(59,31,112,.35)] transition-shadow duration-500 hover:shadow-[0_34px_70px_-34px_rgba(109,63,192,.55)] lg:grid-cols-[minmax(330px,1fr)_minmax(0,2fr)]">
              {/* left: the offer, on the brand gradient */}
              <div className="relative flex flex-col bg-[linear-gradient(135deg,#3b1f70_0%,#6d3fc0_75%,#a98ddd_120%)] p-8 text-white lg:p-10">
                <span className="font-body text-[clamp(44px,4.5vw,72px)] font-bold leading-none text-[#ffd166]">0{n + 1}</span>
                {/* name, meta and button sit together at the foot, so every card lines up the same way */}
                <div className="mt-8 lg:mt-auto lg:pt-10">
                  <h2 className="text-3xl font-semibold leading-tight !text-white lg:text-[clamp(28px,2.4vw,34px)]">{o.name}</h2>
                  <p className="mt-2 text-sm text-white/75">{o.meta}</p>
                  <Link to={o.to} className="mt-7 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-6 py-3.5 text-[15px] font-semibold text-deep transition-colors duration-300 hover:bg-cta">
                    {o.cta} <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                  </Link>
                </div>
              </div>
              {/* right: what it does, what you give, what you get, what next */}
              <dl className="grid gap-px bg-hairline sm:grid-cols-2">
                {rows.map(([label, k]) => (
                  <div key={k} className="bg-white p-7 transition-colors duration-500 group-hover:bg-[#faf8ff] lg:p-8">
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-purple">{label}</dt>
                    <dd className="mt-2 text-ink">{o[k]}</dd>
                  </div>
                ))}
              </dl>
            </motion.article></motion.div>
          ))}
        </div>
        <p className="mx-auto mt-10 max-w-6xl text-muted"><span className="text-deep">Order:</span> most new-build buyers start with the Readiness Check. Already running a centre? Go straight to a Strategy Session, with no business case first. All estimates are indicative; detailed scope, pricing and implementation planning need further discovery.</p>
      </section>
    </>
  )
}
