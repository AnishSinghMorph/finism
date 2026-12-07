import { motion } from 'motion/react'
import { DarkBlock } from '../components/DarkHero'
import HeadHero, { Glow } from '../components/HeadHero'
import Reveal from '../components/Reveal'
import CtaBand from '../components/CtaBand'
import { rich } from '../components/rich'
import { MAIL, openContact } from '../components/web3forms'

// Contact us, laid out as the Insights page: the dark banner with its own drawing rising from the foot, then the
// offices as a numbered list, then the two gradient cards and the closing band.
const OFFICES = [
  { tag: 'Head office', place: 'Bengaluru, India', who: 'Finism', phone: '+91 6364819812', tel: '+916364819812' },
  { tag: 'US client contact', place: 'Chicago, Illinois', who: 'Lamar, Senior Vice President, Client Partnerships', phone: '+1 (847) 269-2871', tel: '+18472692871' },
]

// the banner drawing: the top of a globe rising from the foot, Chicago and Bengaluru pinned on it, joined by an arc
// a light travels along
const ARC = 'M470 350 Q800 70 1130 350'
function GlobeArt() {
  const pin = (x: number, y: number, label: string, d: number) => (
    <g>
      {rich && <circle cx={x} cy={y} r={10} fill="none" stroke="#ffd166" strokeWidth={2}><animate attributeName="r" values="10;34" dur="2.6s" begin={`${d}s`} repeatCount="indefinite" /><animate attributeName="opacity" values=".9;0" dur="2.6s" begin={`${d}s`} repeatCount="indefinite" /></circle>}
      <circle cx={x} cy={y} r={9} fill="#ffd166" />
      <text x={x} y={y + 44} textAnchor="middle" fill="#e3d8ff" fontFamily="Inter, sans-serif" fontSize={22} letterSpacing={3}>{label}</text>
    </g>
  )
  return (
    <svg viewBox="0 0 1600 700" className="block w-full" fill="none" aria-hidden>
      <defs>
        <radialGradient id="cg" cx="50%" cy="20%" r="70%"><stop offset="0" stopColor="#6d3fc0" stopOpacity=".55" /><stop offset="1" stopColor="#3b1f70" stopOpacity="0" /></radialGradient>
        <clipPath id="cc"><circle cx={800} cy={1000} r={760} /></clipPath>
      </defs>
      <circle cx={800} cy={1000} r={760} fill="url(#cg)" stroke="#a98ddd" strokeOpacity=".55" strokeWidth={2} />
      <g clipPath="url(#cc)" stroke="#a98ddd" strokeOpacity=".22" strokeWidth={1.5}>
        {[160, 330, 500, 650].map((rx) => <ellipse key={rx} cx={800} cy={1000} rx={rx} ry={760} />)}
        {[420, 560, 680].map((y) => <ellipse key={y} cx={800} cy={y + 640} rx={760} ry={150} />)}
        <line x1={800} y1={0} x2={800} y2={700} />
      </g>
      <motion.path d={ARC} stroke="#ffd166" strokeWidth={3} strokeDasharray="2 12" strokeLinecap="round"
        initial={rich ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ duration: 1.6, delay: 0.6, ease: 'easeInOut' }} />
      {rich && <circle r={7} fill="#fff"><animateMotion dur="3.2s" begin="2.2s" repeatCount="indefinite" path={ARC} keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="linear" /></circle>}
      {pin(470, 350, 'CHICAGO', 0)}
      {pin(1130, 350, 'BENGALURU', 1.3)}
    </svg>
  )
}

export default function Contact() {
  return (
    <>
      <DarkBlock fade="0px" round={false}>
        <HeadHero art={{ node: <GlobeArt />, className: 'w-[min(140vw,640px)] sm:w-[max(62vw,820px)]' }}
          intro="Headquartered in Bengaluru. Serving clients globally." title={<>Talk to <Glow>Finism.</Glow></>} />
      </DarkBlock>
      <div className="h-10 lg:h-14" />
      <section className="px-6">
        <div className="mx-auto max-w-6xl">
          <Reveal><p className="eyebrow">Call us</p></Reveal>
          <div className="mt-6 border-t border-hairline">
            {OFFICES.map((o, n) => (
              <Reveal key={o.tag} delay={n * 0.04}>
                <a href={`tel:${o.tel}`} className="group flex flex-col gap-3 border-b border-hairline py-6 transition-colors hover:bg-pale/60 md:flex-row md:items-center md:justify-between md:gap-6 md:px-4">
                  <span className="flex items-baseline gap-6">
                    <span className="text-xs text-purple">0{n + 1}</span>
                    <span>
                      <span className="block font-sans text-2xl text-deep transition-colors group-hover:text-purple md:text-3xl">{o.place}</span>
                      <span className="mt-1 block font-body text-[15px] text-muted">{o.tag} · {o.who}</span>
                    </span>
                  </span>
                  <span className="flex items-center gap-4 pl-10 font-sans text-[18px] font-medium text-deep md:pl-0 md:text-[20px]">
                    {o.phone}<span aria-hidden className="text-purple transition-transform duration-300 group-hover:translate-x-2">→</span>
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 pt-24">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-2">
          {[
            ['Email us', 'Write to the team directly.', MAIL, `mailto:${MAIL}`],
            ['Send us a message', 'Tell us where you are with your GCC and we will come back with a view.', 'Open the form', ''],
          ].map(([t, d, a, href], n) => (
            <Reveal key={t} delay={n * 0.1}>
              <a href={href || undefined} role={href ? undefined : 'button'} tabIndex={0} onClick={href ? undefined : () => openContact()}
                className="group flex h-full min-h-[240px] cursor-pointer flex-col rounded-[20px] bg-[linear-gradient(129.5deg,#3b1f70_7%,#6d3fc0_70.7%,#a98ddd_98%)] p-8 transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(59,31,112,.8)] lg:min-h-[283px] lg:px-10 lg:pt-10">
                <h2 className="!font-sans font-normal leading-tight !tracking-normal !text-white" style={{ fontSize: 'clamp(30px, 2.5vw, 40px)' }}>{t}</h2>
                <p className="mt-4 max-w-[30em] font-body text-[17px] leading-snug text-white lg:text-[19px]">{d}</p>
                <span className="mt-auto inline-flex items-center gap-3 pt-8 font-body text-[15px] font-medium text-white">
                  {a}
                  <span aria-hidden className="grid h-7 w-7 place-items-center rounded-full bg-white text-[13px] text-deep transition-transform duration-300 group-hover:rotate-45">↗</span>
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </section>
      <CtaBand title="Ready for a view on your own situation?" label="Take the Readiness Check" to="/plan-your-gcc/readiness-check" />
    </>
  )
}
