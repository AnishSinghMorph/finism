import { Link } from 'react-router-dom'
import Reveal from '../../components/Reveal'
import arrowInk from '../../assets/landing/arrow-up-right-ink.svg'
import case1 from '../../assets/why/case-1.webp'
import case2 from '../../assets/why/case-2.webp'

// each card opens its case study page (the second page is still to come: no link yet)
const CASES = [
  { to: '/why-finism/case-studies/property-accounting-gcc', title: 'From Zero to a 300-Person Property Accounting GCC', img: case1, alt: 'A team working through a plan around a table',
    bg: 'radial-gradient(120% 60% at 100% 100%, #8f66d6 0%, transparent 60%), linear-gradient(180deg, #fff 0%, #fff 22%, #794cc9 62%, #6f45bf 100%)' },
  { to: '/why-finism/case-studies/india-gcc-roadmap', title: 'A Data-Backed Roadmap to a Leaner, Better-Governed India GCC', img: case2, alt: 'A leader briefing a team taking notes',
    bg: 'radial-gradient(90% 55% at 100% 100%, #5b3899 0%, transparent 70%), linear-gradient(180deg, #fff 0%, #fff 22%, #000 64%, #000 100%)' },
]

export default function CaseStudies() {
  return (
    <section className="px-6 pb-28">
      <div className="mx-auto max-w-[1520px]">
        <Reveal><h2 className="!font-sans text-[34px] font-medium !tracking-normal !text-black lg:text-[clamp(40px,3.1vw,60px)]">Case <span className="text-[#3b1f70]">Study</span></h2></Reveal>
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:mt-10 lg:gap-6">
          {CASES.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08}>
              {c.to ? (
                <Link to={c.to} aria-label={c.title} className={`group block rounded-[20px] p-3 shadow-[0_14px_30px_rgba(0,0,0,.08)] transition-transform duration-300 sm:p-4 lg:p-5 hover:-translate-y-1`} style={{ background: c.bg }}>
                <img src={c.img} alt={c.alt} loading="lazy" decoding="async" width={706} height={546} className="block h-auto w-full rounded-[16px]" />
                <div className="flex items-center justify-between gap-4 px-1 pb-3 pt-6 sm:pt-8 lg:pb-5 lg:pt-12">
                  <h3 className="!font-sans text-[20px] font-semibold leading-[1.3] !tracking-normal !text-white sm:text-[22px] lg:text-[clamp(22px,1.6vw,30px)]">{c.title}</h3>
                  <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-white transition-transform duration-300 group-hover:rotate-45 lg:size-[clamp(44px,2.9vw,56px)]">
                    <img src={arrowInk} alt="" className="size-[40%]" />
                  </span>
                </div>
              </Link>
              ) : (
                <article className="group block rounded-[20px] p-3 shadow-[0_14px_30px_rgba(0,0,0,.08)] transition-transform duration-300 sm:p-4 lg:p-5" style={{ background: c.bg }}>
                <img src={c.img} alt={c.alt} loading="lazy" decoding="async" width={706} height={546} className="block h-auto w-full rounded-[16px]" />
                <div className="flex items-center justify-between gap-4 px-1 pb-3 pt-6 sm:pt-8 lg:pb-5 lg:pt-12">
                  <h3 className="!font-sans text-[20px] font-semibold leading-[1.3] !tracking-normal !text-white sm:text-[22px] lg:text-[clamp(22px,1.6vw,30px)]">{c.title}</h3>
                  <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-white transition-transform duration-300 group-hover:rotate-45 lg:size-[clamp(44px,2.9vw,56px)]">
                    <img src={arrowInk} alt="" className="size-[40%]" />
                  </span>
                </div>
              </article>
              )}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
