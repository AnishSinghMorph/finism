import { useRef, useState } from 'react'
import { useMotionValueEvent, useScroll } from 'motion/react'
import CtaBand from '../components/CtaBand'
import Reveal from '../components/Reveal'
import Brain from './why/Brain'
import founderImg from '../assets/why/founder.webp'
import lamarImg from '../assets/why/lamar.webp'
import glowA from '../assets/why/glow-a.svg'
import glowB from '../assets/why/glow-b.svg'
import { DarkBlock } from '../components/DarkHero'
import HeadHero, { ART_W, Glow } from '../components/HeadHero'
import HoloArt from '../components/HoloArt'
import pBase from '../assets/why/people-base.svg'
import pLeft from '../assets/why/people-left.svg'
import pCentre from '../assets/why/people-centre.svg'
import pRight from '../assets/why/people-right.svg'

const exp = [
  ['Advisory', 'Business case, target operating model, brownfield transformation across governance, location and organisation.'],
  ['Setup and Build', 'Greenfield builds: HR and finance policy, employer branding, IT and workspace set-up, hiring, transition.'],
  ['Run', 'Steady-state operations across talent, HR, finance, workspace, IT and employer branding.'],
]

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
function Glass({ big, role = 'Founder', name = 'Charu', bio = BIO }: { big: boolean; role?: string; name?: string; bio?: string }) {
  const s = (n: number, min: number) => (big ? u(n) : `${min}px`)
  return (
    <div className="relative h-full overflow-hidden rounded-[20px] border-2 border-white/10 bg-white/[.08]" style={big ? undefined : { padding: 24 }}>
      <img aria-hidden alt="" src={glowA} className="pointer-events-none absolute max-w-none" style={{ width: s(1312.6, 900), left: s(-646, -440), top: s(-624, -430) }} />
      <img aria-hidden alt="" src={glowB} className="pointer-events-none absolute max-w-none" style={{ width: s(1228, 840), left: s(93, 60), top: s(-98, 20) }} />
      <div className={big ? 'absolute inset-0' : 'relative'} style={big ? { padding: `${u(45)} ${u(30)}` } : undefined}>
        <p className="font-sans font-medium uppercase text-white" style={{ fontSize: s(20, 15) }}>{role}</p>
        <h2 className="!font-sans font-bold leading-[1.1] !tracking-normal !text-white" style={{ fontSize: s(96, 60) }}><Name n={name} /></h2>
        <p className="font-body font-medium leading-[1.55] text-white" style={big ? { position: 'absolute', left: u(30), top: u(252), width: u(522), fontSize: u(16) } : { marginTop: 20, fontSize: 15 }}>{bio}</p>
      </div>
    </div>
  )
}

// the row of three white cards under a panel's glass card (Charu: her GCC experience; Lamar: the rest of his bio, in
// smaller type, as it runs longer)
function Exp({ big, title = 'Charu’s GCC experience', items = exp, dense = false }: { big: boolean; title?: string; items?: string[][]; dense?: boolean }) {
  return (
    <>
      <h3 className={`!font-sans font-semibold !tracking-normal !text-white ${big ? 'absolute' : 'mt-8 text-[26px]'}`} style={big ? { fontSize: u(36), left: u(25), top: u(dense ? 462 : 518) } : undefined}>{title}</h3>
      <div className={big ? 'absolute flex' : 'mt-4 grid gap-3 sm:grid-cols-3'} style={big ? { left: u(25), top: u(dense ? 520 : 579), gap: u(18) } : undefined}>
        {items.map(([t, d]) => (
          <div key={t} className="bg-white" style={big ? { width: u(416), height: u(dense ? 226 : 167), borderRadius: u(15), boxShadow: CARD_SHADOW, padding: dense ? `${u(16)} ${u(18)}` : `${u(25)} ${u(20)}` } : { borderRadius: 15, boxShadow: CARD_SHADOW, padding: 20 }}>
            <h4 className="!font-sans font-semibold !tracking-normal text-[#3b1f70]" style={{ fontSize: big ? u(dense ? 18 : 24) : 22 }}>{t}</h4>
            <p className={`font-body font-medium text-black ${dense ? 'leading-[1.42]' : 'leading-[1.55]'}`} style={{ fontSize: big ? u(dense ? 12.5 : 15) : 15, marginTop: big ? u(dense ? 8 : 20) : 12 }}>{d}</p>
          </div>
        ))}
      </div>
    </>
  )
}

// Lamar's panel: the same design as Charu's (photograph, glass card, a row of three cards), with his own bio (Lamar Lee
// - Website Bio): its first paragraph on the glass card, the other three across the row
// the portraits sit on near-black; their left edge fades into the panel so no seam shows
const PHOTO_FADE = "linear-gradient(90deg, transparent, #000 30%)"
const LAMAR = { role: 'Senior Vice President, Client Partnerships', name: 'Lamar Lee', bio: 'Lamar Lee leads U.S. client partnerships for Finism Solutions, working with organizations evaluating, establishing, and scaling global capability centers in India. He helps leadership teams clarify their business objectives, evaluate operating-model options, and align the talent, governance, service-delivery, and organizational capabilities required for successful execution.' }
const LAMAR_ROW = [
  ['Executive liaison', 'Lamar also serves as an ongoing executive liaison between Finism’s clients and its advisory and delivery teams. He maintains continuity throughout the relationship—from initial evaluation and solution development through implementation and ongoing operations—helping ensure that priorities, expectations, responsibilities, and key decisions remain aligned as client needs evolve.'],
  ['Leadership experience', 'He brings extensive leadership experience across global operations, customer experience, shared services, and enterprise transformation within financial services, technology, education, and professional services. His career includes leading geographically distributed teams, establishing and scaling shared-services operations, redesigning client-service and onboarding models, and integrating people, process, and technology to improve organizational performance.'],
  ['Client-side perspective', 'His client-side operating experience gives him a practical understanding of the decisions, dependencies, and organizational changes involved in building and sustaining a successful global delivery model. Lamar is based in the Chicago area.'],
]
function LamarBody({ big }: { big: boolean }) {
  if (!big) return (
    <div className="p-4 sm:p-6">
      <img alt="Lamar Lee, Senior Vice President, Client Partnerships" src={lamarImg} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-[20px] object-cover object-[68%_30%]" />
      <div className="-mt-16 sm:-mt-24"><Glass big={false} {...LAMAR} /></div>
      <Exp big={false} title="About Lamar" items={LAMAR_ROW} dense />
    </div>
  )
  return (
    <>
      <img alt="Lamar Lee, Senior Vice President, Client Partnerships" src={lamarImg} loading="lazy" decoding="async" className="absolute object-cover object-[72%_30%]" style={{ WebkitMaskImage: PHOTO_FADE, maskImage: PHOTO_FADE, left: u(544), top: u(-63), width: u(961), height: u(750) }} />
      <div className="absolute" style={{ left: u(25), top: u(25), width: u(695), height: u(415) }}><Glass big {...LAMAR} /></div>
      <Exp big title="About Lamar" items={LAMAR_ROW} dense />
    </>
  )
}

// the closed strips are purple (white dot); an open panel is black
const TAB_BG = 'linear-gradient(170deg, #3b1f70 0%, #5a33a8 45%, #6d3fc0 80%, #a98ddd 120%)'
const people = [
  { name: 'Charu', bg: '#1c1c1c', dot: '#6d3fc0' },
  { name: 'Lamar', bg: '#1c1c1c', dot: '#6d3fc0' },
]

// Leadership on desktop: Lamar's panel is a door. Closed, only its left strip (his name) shows at the right end of the
// row; opening, it slides left over Charu's panel, which fades out beneath while Charu's own strip appears at the left.
// Closing runs the same in reverse. Only Lamar's transform and the fades animate (compositor only).
function Doors({ open, setOpen }: { open: number; setOpen: (i: number) => void }) {
  const lamar = open === 1
  const slide = 'transform .9s cubic-bezier(.65,0,.35,1)'
  const label = (i: number) => <span className="!font-sans font-bold text-white [writing-mode:vertical-rl] rotate-180" style={{ fontSize: u(48), lineHeight: 1 }}><Name n={people[i].name} dot="#ffffff" /></span>
  const tab = (i: number, show: boolean, extra: React.CSSProperties) => (
    <button type="button" onClick={() => setOpen(i)} aria-expanded={!show} aria-label={`Show ${people[i].name}`} tabIndex={show ? 0 : -1}
      className="absolute inset-y-0 flex cursor-pointer items-start justify-center"
      style={{ width: u(TAB), paddingTop: u(50), opacity: show ? 1 : 0, pointerEvents: show ? 'auto' : 'none', transition: `opacity ${show ? '.45s .35s' : '.25s'} ease`, ...extra }}>{label(i)}</button>
  )
  return (
    <div className="relative overflow-hidden" style={{ height: u(771), borderRadius: u(40) }}>
      {/* Charu's panel */}
      <div aria-hidden={lamar} className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: u(OPEN), borderRadius: u(40), background: people[0].bg, opacity: lamar ? 0 : 1, transition: `opacity ${lamar ? '.55s .15s' : '.5s'} ease` }}>
        <img alt="Charu, founder of Finism" src={founderImg} loading="lazy" decoding="async" className="absolute object-cover object-[68%_30%]" style={{ WebkitMaskImage: PHOTO_FADE, maskImage: PHOTO_FADE, left: u(544), top: u(-63), width: u(961), height: u(750) }} />
        <div className="absolute" style={{ left: u(25), top: u(25), width: u(695), height: u(457) }}><Glass big /></div>
        <Exp big />
      </div>
      {/* Charu's strip, when Lamar is open */}
      {tab(0, lamar, { left: 0, borderRadius: u(40), background: TAB_BG })}
      {/* Lamar's door */}
      <div className="absolute inset-y-0 overflow-hidden will-change-transform" style={{ left: u(TAB + GAP), width: u(OPEN), borderRadius: u(40), background: people[1].bg, transform: lamar ? 'none' : `translateX(${u(OPEN - TAB)})`, transition: slide }}>
        <div aria-hidden={!lamar} className="absolute inset-0" style={{ opacity: lamar ? 1 : 0, transition: `opacity ${lamar ? '.5s .35s' : '.25s'} ease` }}><LamarBody big /></div>
        {tab(1, !lamar, { left: 0, borderRadius: u(40), background: TAB_BG })}
      </div>
    </div>
  )
}

// On desktop the section pins while you scroll through it: Charu's panel shows first, then, halfway, Lamar's door
// slides open, and the page carries on. The row is sized to fit the screen's height (771 of 1520 tall).
function Leadership() {
  const [open, setOpen] = useState(0)
  const track = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => { if (window.innerWidth >= 1024) setOpen(v > 0.45 ? 1 : 0) })
  return (
    <section className="px-6 pb-28">
      <div ref={track} className="mx-auto max-w-[1520px] lg:h-[200vh]">
        <div className="mx-auto lg:sticky lg:top-24" style={{ maxWidth: 'calc((100svh - 170px) * 1520 / 771)' }}>
        <Reveal><p className="font-body uppercase text-purple" style={{ fontSize: 'clamp(14px, 1.042vw, 20px)' }}>Leadership</p></Reveal>
        <Reveal className="mt-5 lg:mt-4">
          {/* desktop: the open panel and the other's tab, as wide as fits the screen's height */}
          <div className="hidden [container-type:inline-size] lg:block">
            <Doors open={open} setOpen={setOpen} />
          </div>
          {/* phones and tablets: both, stacked */}
          <div className="flex flex-col gap-4 lg:hidden">
            <div className="overflow-hidden rounded-[28px] bg-[#1c1c1c] p-4 sm:p-6">
              <img alt="Charu, founder of Finism" src={founderImg} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-[20px] object-cover object-[68%_30%]" />
              <div className="-mt-16 sm:-mt-24"><Glass big={false} /></div>
              <Exp big={false} />
            </div>
            <div className="overflow-hidden rounded-[28px] bg-[#1c1c1c]"><LamarBody big={false} /></div>
          </div>
        </Reveal>
        </div>
      </div>
    </section>
  )
}

export default function WhyFinism() {
  return (
    <>
      <div className="bg-[#f4f1fb]">
        {/* the Insights pages' purple opening; the model: the team on its platform, each figure floating on its own beat */}
        <DarkBlock fade="0px">
          <HeadHero title={<>Practitioners who have<br className="hidden sm:block" /> built and run <Glow>GCCs.</Glow></>} intro="Meet the senior team behind every build, and the method they bring to yours."
            art={{ node: <HoloArt w={1100} h={521} shift={4.4} base={[{ src: pBase }]} floats={[{ src: pLeft, origin: '25% 80%', delay: -1.4 }, { src: pRight, origin: '67% 80%', delay: -2.8 }, { src: pCentre, origin: '46% 80%', delay: 0 }]} />, className: ART_W, ratio: 1100 / 521 }} />
        </DarkBlock>
        <div className="h-10 lg:h-14" />
        <Leadership />
        <Brain />
      </div>


      <CtaBand title="Work directly with the people who have done it." label="Book a Strategy Session" to="/plan-your-gcc/strategy-session" />
    </>
  )
}
