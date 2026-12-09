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

// Leadership (Figma 309:137 and the page around it): one panel per person, one below the other, both always open.
// Each panel: the portrait on the right, a glass card (role, name, LinkedIn, the bio's opening paragraph) and a row of
// three white cards with the rest of the bio. On laptops and up the panel is laid out at full width in panel units
// (u(n) = design px of the 1520 panel), so it never reflows; below lg it stacks.
const u = (n: number) => `calc(${n} * 100cqw / 1520)`
const CARD_SHADOW = '0 14px 30px rgba(0,0,0,.1), 0 55px 55px rgba(0,0,0,.09), 0 123px 74px rgba(0,0,0,.05)'

// a name with the brand dot
const Name = ({ n, dot = '#6d3fc0' }: { n: string; dot?: string }) => <><span className="font-body" style={{ color: dot }}>.</span>{n}</>

type Person = { role: string; name: string; bio: string; img: string; alt: string; linkedin: string; rowTitle: string; row: string[][] }
const PEOPLE: Person[] = [
  {
    // Charu Chawla - Website Bio
    role: 'Founder', name: 'Charu Chawla', img: founderImg, alt: 'Charu Chawla, founder of Finism', linkedin: 'https://www.linkedin.com/in/charu-chawla-2112355',
    bio: 'Charu Chawla is the founder of Finism Solutions. She works with leadership teams on the decisions that shape a centre: whether India is the right fit, which operating model to choose, what to build first, and how to move towards full ownership.',
    rowTitle: 'About Charu',
    row: [
      ['One accountable partner', 'Charu leads Finism’s advisory and delivery teams. Clients have one point of contact and one accountable partner, from the first business case through setup and day-to-day operations.'],
      ['Experience', 'She brings more than 20 years of experience in global capability centres, finance transformation and shared services, including roles at PwC, Accenture, Infosys BPM and ANSR. She has led new centre builds, expansions of existing centres and build-operate-transfer programmes. Her finance work covers operations, consulting, pre-sales and AI-enabled transformation.'],
      ['Background', 'Charu is an accountant by profession. She understands both the numbers behind an India centre and the work it takes to get one running. She is based in Bengaluru.'],
    ],
  },
  {
    // Lamar Lee - Website Bio
    role: 'Senior Vice President, Client Partnerships', name: 'Lamar Lee', img: lamarImg, alt: 'Lamar Lee, Senior Vice President, Client Partnerships', linkedin: 'https://www.linkedin.com/in/lamarlee2000',
    bio: 'Lamar Lee leads U.S. client partnerships for Finism Solutions, working with organizations evaluating, establishing, and scaling global capability centers in India. He helps leadership teams clarify their business objectives, evaluate operating-model options, and align the talent, governance, service-delivery, and organizational capabilities required for successful execution.',
    rowTitle: 'About Lamar',
    row: [
      ['Executive liaison', 'Lamar also serves as an ongoing executive liaison between Finism’s clients and its advisory and delivery teams. He maintains continuity throughout the relationship—from initial evaluation and solution development through implementation and ongoing operations—helping ensure that priorities, expectations, responsibilities, and key decisions remain aligned as client needs evolve.'],
      ['Leadership experience', 'He brings extensive leadership experience across global operations, customer experience, shared services, and enterprise transformation within financial services, technology, education, and professional services. His career includes leading geographically distributed teams, establishing and scaling shared-services operations, redesigning client-service and onboarding models, and integrating people, process, and technology to improve organizational performance.'],
      ['Client-side perspective', 'His client-side operating experience gives him a practical understanding of the decisions, dependencies, and organizational changes involved in building and sustaining a successful global delivery model. Lamar is based in the Chicago area.'],
    ],
  },
]

// the LinkedIn mark, as a round white button
function LinkedIn({ href, name, size }: { href: string; name: string; size: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} on LinkedIn`}
      className="grid shrink-0 place-items-center rounded-full bg-white text-[#0a66c2] transition-transform duration-300 hover:-translate-y-0.5 hover:scale-105" style={{ width: size, height: size }}>
      <svg viewBox="0 0 24 24" aria-hidden className="h-[52%] w-[52%]" fill="currentColor">
        <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
      </svg>
    </a>
  )
}

// the glass card: two soft purple glows, role, name with LinkedIn beside it, the opening paragraph
function Glass({ big, p }: { big: boolean; p: Person }) {
  const s = (n: number, min: number) => (big ? u(n) : `${min}px`)
  return (
    <div className="relative h-full overflow-hidden rounded-[20px] border-2 border-white/10 bg-white/[.08]" style={big ? undefined : { padding: 24 }}>
      <img aria-hidden alt="" src={glowA} className="pointer-events-none absolute max-w-none" style={{ width: s(1312.6, 900), left: s(-646, -440), top: s(-624, -430) }} />
      <img aria-hidden alt="" src={glowB} className="pointer-events-none absolute max-w-none" style={{ width: s(1228, 840), left: s(93, 60), top: s(-98, 20) }} />
      <div className={big ? 'absolute inset-0' : 'relative'} style={big ? { padding: `${u(40)} ${u(30)}` } : undefined}>
        <p className="font-sans font-medium uppercase text-white" style={{ fontSize: s(18, 14) }}>{p.role}</p>
        <div className="flex items-center" style={{ gap: s(20, 14), marginTop: s(6, 4) }}>
          <h2 className="!font-sans font-bold leading-[1.1] !tracking-normal !text-white" style={{ fontSize: s(72, 44) }}><Name n={p.name} /></h2>
          <LinkedIn href={p.linkedin} name={p.name} size={s(52, 40)} />
        </div>
        <p className="font-body font-medium leading-[1.55] text-white" style={big ? { position: 'absolute', left: u(30), top: u(200), width: u(600), fontSize: u(17) } : { marginTop: 20, fontSize: 15 }}>{p.bio}</p>
      </div>
    </div>
  )
}

// the row of three white cards with the rest of the bio
function Row({ big, p }: { big: boolean; p: Person }) {
  return (
    <>
      <h3 className={`!font-sans font-semibold !tracking-normal !text-white ${big ? 'absolute' : 'mt-8 text-[26px]'}`} style={big ? { fontSize: u(34), left: u(25), top: u(462) } : undefined}>{p.rowTitle}</h3>
      <div className={big ? 'absolute flex' : 'mt-4 grid gap-3 sm:grid-cols-3'} style={big ? { left: u(25), top: u(520), gap: u(18) } : undefined}>
        {p.row.map(([t, d]) => (
          <div key={t} className="bg-white" style={big ? { width: u(478), height: u(226), borderRadius: u(15), boxShadow: CARD_SHADOW, padding: `${u(18)} ${u(22)}` } : { borderRadius: 15, boxShadow: CARD_SHADOW, padding: 20 }}>
            <h4 className="!font-sans font-semibold !tracking-normal text-[#3b1f70]" style={{ fontSize: big ? u(20) : 22 }}>{t}</h4>
            <p className="font-body font-medium leading-[1.45] text-black" style={{ fontSize: big ? u(13.5) : 15, marginTop: big ? u(8) : 12 }}>{d}</p>
          </div>
        ))}
      </div>
    </>
  )
}

// the portraits sit on near-black; their left edge fades into the panel so no seam shows
const PHOTO_FADE = 'linear-gradient(90deg, transparent, #000 30%)'

function Panel({ p }: { p: Person }) {
  return (
    <Reveal>
      {/* laptops and up: the full panel, as wide as fits the screen's height */}
      <div className="mx-auto hidden [container-type:inline-size] lg:block" style={{ maxWidth: 'calc((100svh - 120px) * 1520 / 771)' }}>
        <div className="relative overflow-hidden bg-[#1c1c1c]" style={{ height: u(771), borderRadius: u(40) }}>
          <img alt={p.alt} src={p.img} loading="lazy" decoding="async" className="absolute object-cover object-[70%_30%]" style={{ WebkitMaskImage: PHOTO_FADE, maskImage: PHOTO_FADE, left: u(640), top: u(-63), width: u(880), height: u(750) }} />
          <div className="absolute" style={{ left: u(25), top: u(25), width: u(735), height: u(415) }}><Glass big p={p} /></div>
          <Row big p={p} />
        </div>
      </div>
      {/* phones and tablets: stacked */}
      <div className="overflow-hidden rounded-[28px] bg-[#1c1c1c] p-4 sm:p-6 lg:hidden">
        <img alt={p.alt} src={p.img} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-[20px] object-cover object-[68%_30%]" />
        <div className="-mt-16 sm:-mt-24"><Glass big={false} p={p} /></div>
        <Row big={false} p={p} />
      </div>
    </Reveal>
  )
}

function Leadership() {
  return (
    <section className="px-6 pb-28">
      <div className="mx-auto max-w-[1520px]">
        <Reveal><p className="font-body uppercase text-purple" style={{ fontSize: 'clamp(14px, 1.042vw, 20px)' }}>Leadership</p></Reveal>
        <div className="mt-5 flex flex-col gap-6 lg:mt-6 lg:gap-8">
          {PEOPLE.map((p) => <Panel key={p.name} p={p} />)}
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
