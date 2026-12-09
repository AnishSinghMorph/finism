import { DarkBlock } from '../components/DarkHero'
import HeadHero, { Glow } from '../components/HeadHero'
import Reveal from '../components/Reveal'
import CtaBand from '../components/CtaBand'
import { useState } from 'react'
import Earth from './contact/Earth'
import { MAIL, openContact } from '../components/web3forms'
import mapIn from '../assets/landing/map-in.svg'
import mapUs from '../assets/landing/map-us.svg'

// Contact us, laid out as the Insights page: the dark banner with its own drawing rising from the foot, then the
// offices as a numbered list, then the two gradient cards and the closing band.
const OFFICES = [
  { tag: 'Head office', place: 'Bengaluru, India', who: 'Finism', phone: '+91 6364819812', tel: '+916364819812', map: mapIn },
  { tag: 'US client contact', place: 'Chicago, Illinois', who: 'Lamar Lee, Senior Vice President, Client Partnerships', phone: '+1 (847) 269-2871', tel: '+18472692871', map: mapUs },
]

export default function Contact() {
  // phones dial; on a desktop a tel: link opens whatever calling app is installed (Skype, FaceTime), so there a click
  // copies the number instead and says so
  const [copied, setCopied] = useState('')
  const call = (e: React.MouseEvent, phone: string) => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    e.preventDefault()
    navigator.clipboard?.writeText(phone).then(() => { setCopied(phone); setTimeout(() => setCopied((c) => (c === phone ? '' : c)), 2200) })
  }
  return (
    <>
      <DarkBlock fade="0px">
        <HeadHero art={{ node: <Earth />, className: 'w-[min(140vw,640px)] sm:w-[max(56vw,760px)]', ratio: 2.5, flush: true, still: true }}
          intro="Headquartered in Bengaluru. Serving clients globally." title={<>Talk to <Glow>Finism.</Glow></>} />
      </DarkBlock>
      <div className="h-10 lg:h-14" />
      <section className="px-6">
        <div className="mx-auto max-w-6xl">
          <Reveal><p className="eyebrow">Call us</p></Reveal>
          <div className="mt-6 border-t border-hairline">
            {OFFICES.map((o, n) => (
              <Reveal key={o.tag} delay={n * 0.04}>
                <a href={`tel:${o.tel}`} onClick={(e) => call(e, o.phone)} className="group flex flex-col gap-3 border-b border-hairline py-6 transition-colors hover:bg-pale/60 md:flex-row md:items-center md:justify-between md:gap-6 md:px-4">
                  <span className="flex items-center gap-5 md:gap-6">
                    <span className="w-5 text-xs text-purple">0{n + 1}</span>
                    <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-pale transition-transform duration-500 group-hover:scale-105 md:h-20 md:w-20">
                      <img src={o.map} alt="" width={56} height={56} className="h-[78%] w-[78%]" />
                    </span>
                    <span>
                      <span className="block font-sans text-2xl text-deep transition-colors group-hover:text-purple md:text-3xl">{o.place}</span>
                      <span className="mt-1 block font-body text-[15px] text-muted">{o.tag} · {o.who}</span>
                    </span>
                  </span>
                  <span className="flex items-center gap-4 pl-[7.5rem] font-sans text-[18px] font-medium text-deep md:pl-0 md:text-[20px]">
                    <span className="relative">
                      {o.phone}
                      <span aria-live="polite" className={`absolute -top-6 right-0 whitespace-nowrap font-body text-[12px] font-medium text-purple transition-opacity duration-300 ${copied === o.phone ? 'opacity-100' : 'opacity-0'}`}>{copied === o.phone ? 'Number copied' : ''}</span>
                    </span>
                    <span aria-hidden className="text-purple transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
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
