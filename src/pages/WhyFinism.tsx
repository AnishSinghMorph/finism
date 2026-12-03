import { Fragment, useRef, useState } from 'react'
import { motion } from 'motion/react'
import CtaBand from '../components/CtaBand'
import Reveal, { ease } from '../components/Reveal'
import { brain } from '../content'
import founderImg from '../assets/why/founder.jpg'
import glowA from '../assets/why/glow-a.svg'
import glowB from '../assets/why/glow-b.svg'
import heroGrid from '../assets/insights/grid.svg'

const exp = [
  ['Advisory', 'Business case, target operating model, brownfield transformation across governance, location and organisation.'],
  ['Setup and Build', 'Greenfield builds: HR and finance policy, employer branding, IT and workspace set-up, hiring, transition.'],
  ['Run', 'Steady-state operations across talent, HR, finance, workspace, IT and employer branding.'],
]
const perks = [['Faster', 'Weeks of work in days.'], ['More consistent', 'A proven method, not one person’s memory.'], ['Leaner', 'Less manual work, lower cost.']]

// Leadership (Figma 309:137 and the page around it): two panels side by side. The open one is 1334 of the 1520 row, the
// other a 166-wide tab showing its name on its side; click the tab to swap. Each panel's contents are laid out at full
// width in row units (u(n) = design px of the 1520 row), so they never reflow while the panels change width.
// Below lg both panels stack, open.
const u = (n: number) => `calc(${n} * 100cqw / 1520)`
const CARD_SHADOW = '0 14px 30px rgba(0,0,0,.1), 0 55px 55px rgba(0,0,0,.09), 0 123px 74px rgba(0,0,0,.05)'
const BIO = 'Advisory, setup and run experience across global clients in multiple industries.'
const OPEN = 1334, TAB = 166, GAP = 20

// a name with the brand dot
const Name = ({ n, dot = '#6d3fc0' }: { n: string; dot?: string }) => <><span className="font-body" style={{ color: dot }}>.</span>{n}</>

// the glass card on Charu's panel: two soft purple glows, role, name, bio
function Glass({ big }: { big: boolean }) {
  const s = (n: number, min: number) => (big ? u(n) : `${min}px`)
  return (
    <div className="relative h-full overflow-hidden rounded-[20px] border-2 border-white/10 bg-white/[.08]" style={big ? undefined : { padding: 24 }}>
      <img aria-hidden alt="" src={glowA} className="pointer-events-none absolute max-w-none" style={{ width: s(1312.6, 900), left: s(-646, -440), top: s(-624, -430) }} />
      <img aria-hidden alt="" src={glowB} className="pointer-events-none absolute max-w-none" style={{ width: s(1228, 840), left: s(93, 60), top: s(-98, 20) }} />
      <div className={big ? 'absolute inset-0' : 'relative'} style={big ? { padding: `${u(45)} ${u(30)}` } : undefined}>
        <p className="font-sans font-medium uppercase text-white" style={{ fontSize: s(20, 15) }}>Founder</p>
        <h2 className="!font-sans font-bold leading-[1.1] !tracking-normal !text-white" style={{ fontSize: s(96, 60) }}><Name n="Charu" /></h2>
        <p className="font-body font-medium leading-[1.55] text-white" style={big ? { position: 'absolute', left: u(30), top: u(252), width: u(522), fontSize: u(16) } : { marginTop: 20, fontSize: 15 }}>{BIO}</p>
      </div>
    </div>
  )
}

function Exp({ big }: { big: boolean }) {
  return (
    <>
      <h3 className={`!font-sans font-semibold !tracking-normal !text-white ${big ? 'absolute' : 'mt-8 text-[26px]'}`} style={big ? { fontSize: u(36), left: u(25), top: u(518) } : undefined}>Charu’s GCC experience</h3>
      <div className={big ? 'absolute flex' : 'mt-4 grid gap-3 sm:grid-cols-3'} style={big ? { left: u(25), top: u(579), gap: u(18) } : undefined}>
        {exp.map(([t, d]) => (
          <div key={t} className="bg-white" style={big ? { width: u(416), height: u(167), borderRadius: u(15), boxShadow: CARD_SHADOW, padding: `${u(25)} ${u(20)}` } : { borderRadius: 15, boxShadow: CARD_SHADOW, padding: 20 }}>
            <h4 className="!font-sans font-semibold !tracking-normal text-[#3b1f70]" style={{ fontSize: big ? u(24) : 22 }}>{t}</h4>
            <p className="font-body font-medium leading-[1.55] text-black" style={{ fontSize: big ? u(15) : 15, marginTop: big ? u(20) : 12 }}>{d}</p>
          </div>
        ))}
      </div>
    </>
  )
}

const PURPLE = 'linear-gradient(170deg, #3b1f70 0%, #5a33a8 45%, #6d3fc0 80%, #a98ddd 120%)'

// Lamar's panel (no photograph or profile yet): role, name, the wireframe's placeholder line
function LamarBody({ big }: { big: boolean }) {
  return (
    <div className={big ? 'absolute inset-0' : 'p-6'} style={big ? { padding: `${u(70)} ${u(55)}` } : undefined}>
      <p className="font-sans font-medium uppercase text-white/85" style={{ fontSize: big ? u(20) : 15 }}>Senior Vice President, Client Partnerships</p>
      <h2 className="!font-sans font-bold leading-[1.1] !tracking-normal !text-white" style={{ fontSize: big ? u(96) : 60 }}><Name n="Lamar" dot="#ffd166" /></h2>
      <p className="font-body font-medium leading-[1.55] text-white/85" style={{ fontSize: big ? u(16) : 15, marginTop: big ? u(24) : 16 }}>Profile to be added.</p>
    </div>
  )
}

const people = [
  { name: 'Charu', bg: '#1c1c1c', dot: '#6d3fc0' },
  { name: 'Lamar', bg: PURPLE, dot: '#ffffff' },
]

function Leadership() {
  const [open, setOpen] = useState(0)
  return (
    <section className="px-6 pb-28">
      <div className="mx-auto max-w-[1520px]">
        <Reveal><p className="font-body uppercase text-purple" style={{ fontSize: 'clamp(14px, 1.042vw, 20px)' }}>Leadership</p></Reveal>
        <Reveal className="mt-6 lg:mt-[2vw]">
          {/* desktop: the open panel and the other's tab */}
          <div className="hidden [container-type:inline-size] lg:block">
            {/* the swap is a cross-fade with a short slide: the open panel and the closed tab are separate layers and
                only opacity and transform change, so it runs on the compositor (no layout, no repaint) */}
            <div className="relative overflow-hidden" style={{ height: u(771) }}>
              {people.map((p, i) => {
                const on = open === i
                const tr = (o: boolean) => `opacity ${o ? '.6s .12s' : '.35s'} ease-out, transform .85s cubic-bezier(.22,1,.36,1)`
                return (
                  <Fragment key={p.name}>
                    {/* the open panel */}
                    <div aria-hidden={!on} className="absolute inset-y-0 overflow-hidden will-change-[transform,opacity]"
                      style={{ left: i ? u(TAB + GAP) : 0, width: u(OPEN), borderRadius: u(40), background: p.bg, opacity: on ? 1 : 0, transform: on ? 'none' : `translateX(${u(i ? 140 : -140)})`, pointerEvents: on ? 'auto' : 'none', transition: tr(on) }}>
                      {i === 0 ? (
                        <>
                          <img alt="Charu, founder of Finism" src={founderImg} loading="lazy" decoding="async" className="absolute object-cover" style={{ left: u(544), top: u(-63), width: u(961), height: u(750) }} />
                          <div className="absolute" style={{ left: u(25), top: u(25), width: u(695), height: u(457) }}><Glass big /></div>
                          <Exp big />
                        </>
                      ) : <LamarBody big />}
                    </div>
                    {/* the closed tab: the name on its side */}
                    <button type="button" onClick={() => setOpen(i)} aria-expanded={on} aria-label={`Show ${p.name}`} tabIndex={on ? -1 : 0}
                      className="absolute inset-y-0 flex cursor-pointer items-start justify-center will-change-[transform,opacity] hover:brightness-110"
                      style={{ left: i ? u(OPEN + GAP) : 0, width: u(TAB), paddingTop: u(50), borderRadius: u(40), background: p.bg, opacity: on ? 0 : 1, transform: on ? `translateX(${u(i ? 80 : -80)})` : 'none', pointerEvents: on ? 'none' : 'auto', transition: tr(!on) }}>
                      <span className="!font-sans font-bold text-white [writing-mode:vertical-rl] rotate-180" style={{ fontSize: u(48), lineHeight: 1 }}><Name n={p.name} dot={p.dot} /></span>
                    </button>
                  </Fragment>
                )
              })}
            </div>
          </div>
          {/* phones and tablets: both, stacked */}
          <div className="flex flex-col gap-4 lg:hidden">
            <div className="overflow-hidden rounded-[28px] bg-[#1c1c1c] p-4 sm:p-6">
              <img alt="Charu, founder of Finism" src={founderImg} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-[20px] object-cover object-[50%_25%]" />
              <div className="-mt-16 sm:-mt-24"><Glass big={false} /></div>
              <Exp big={false} />
            </div>
            <div className="overflow-hidden rounded-[28px]" style={{ background: PURPLE }}><LamarBody big={false} /></div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

// the opening: centred on the lavender page, a faint grid behind
function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pb-20 pt-40 text-center lg:pb-[6vw] lg:pt-[max(10rem,10vw)]">
      <img aria-hidden alt="" src={heroGrid} className="pointer-events-none absolute left-1/2 top-[55%] w-[77.5vw] min-w-[700px] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-70 [mask-image:radial-gradient(ellipse_45%_50%_at_50%_50%,#000_30%,transparent_80%)]" />
      <h1 className="relative !font-sans font-bold !tracking-normal !text-black" style={{ fontSize: 'clamp(34px, 3.906vw, 75px)', lineHeight: 1.36 }}>
        Practitioners who have<br className="hidden sm:block" />{' '}built and run <span className="bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(100deg, #cdb8ff 0%, #a98ddd 45%, #7c55d0 100%)' }}>GCCs</span>
      </h1>
      <p className="relative mx-auto mt-[max(16px,1.6vw)] max-w-[684px] font-body text-[17px] text-black lg:text-[clamp(17px,1.042vw,20px)]">Leadership, experience and the method behind every build.</p>
    </section>
  )
}

export default function WhyFinism() {
  const flow = useRef<HTMLDivElement>(null)
  return (
    <>
      <div className="bg-[#f4f1fb]">
        <Hero />
        <Leadership />
      </div>

      <section className="bg-ink px-6 py-28 text-white">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className="eyebrow !text-teal">How we work</p>
            <h2 className="mt-5 max-w-3xl text-[clamp(2rem,4.4vw,3.4rem)] font-normal leading-[1.1] !text-white">The GCC Brain is the method <em className="!text-teal">behind everything we build.</em></h2>
            <p className="mt-6 max-w-2xl text-lg text-white/70">AI workflows draft the first version of each task in hours. A Finism practitioner checks and shapes every output with you. It is not a product you log into. It is how we work.</p>
          </Reveal>

          <div ref={flow} className="relative mt-16 grid gap-4 md:grid-cols-4">
            <svg aria-hidden className="absolute left-0 top-9 hidden h-1 w-full md:block" preserveAspectRatio="none" viewBox="0 0 100 1">
              <motion.line x1="4" x2="96" y1="0.5" y2="0.5" stroke="#2CC7C2" strokeWidth="0.5" vectorEffect="non-scaling-stroke" strokeDasharray="4 6"
                initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: '-20%' }} transition={{ duration: 1.6, ease }} />
            </svg>
            {brain.map(([t, d], n) => (
              <Reveal key={t} delay={0.2 + n * 0.25}>
                <div className="relative h-full rounded-2xl border border-white/10 bg-ink p-6">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-teal text-sm font-medium text-ink">{n + 1}</span>
                  <h3 className="mt-5 text-xl font-medium !text-white">{t}</h3>
                  <p className="mt-2 text-sm text-white/65">{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-12 grid gap-6 border-t border-white/10 pt-8 md:grid-cols-3">
            {perks.map(([t, d]) => <div key={t}><p className="font-sans text-2xl text-teal">{t}</p><p className="mt-1 text-white/65">{d}</p></div>)}
          </div>
        </div>
      </section>

      <section className="px-6 pt-24">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2">
          <Reveal>
            <p className="eyebrow">Previous work</p>
            <p className="mt-4 text-lg text-ink">Advisory, build and run delivered for global clients in retail, real estate services, insurance, food service and grocery.</p>
            <p className="mt-3 text-muted">Case studies will follow.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow">Partners</p>
            <p className="mt-4 font-sans text-2xl text-deep">Gopalan Workspace</p>
          </Reveal>
        </div>
      </section>
      <CtaBand title="Work directly with the people who have done it." label="Book a Strategy Session" to="/plan-your-gcc/strategy-session" />
    </>
  )
}
