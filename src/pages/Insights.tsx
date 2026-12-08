import { Link } from 'react-router-dom'
import { DarkBlock } from '../components/DarkHero'
import HeadHero from '../components/HeadHero'
import HoloArt from '../components/HoloArt'
import { rich } from '../components/rich'
import bkGlow from '../assets/insights/guide-glow.svg'
import bkBook from '../assets/insights/guide-book.svg'
import bkVideo from '../assets/insights/guide-card-video.svg'
import bkDoc from '../assets/insights/guide-card-doc.svg'
import bkChart from '../assets/insights/guide-card-chart.svg'
import decide from '../assets/insights/decide.svg'
import Reveal from '../components/Reveal'
import Accordion from '../components/Accordion'
import CtaBand from '../components/CtaBand'
import { guides, popularQs } from '../content'

export default function Insights() {
  return (
    <>
      <DarkBlock fade="0px" round={false}>
        <HeadHero art={{ node: <HoloArt w={1622} h={881} shift={-9.2} beam={{ x: 59.1, y: 92, top: 38, width: 46 }}
            base={[{ src: bkGlow, className: rich ? 'book-glow' : '' }, { src: bkBook }]}
            floats={[{ src: bkVideo, origin: '42.3% 70.4%', delay: 0 }, { src: bkDoc, origin: '59.1% 60.8%', delay: -1.6 }, { src: bkChart, origin: '76.5% 68.2%', delay: -3.1 }]} />,
            className: 'w-[min(112vw,600px)] sm:w-[max(58vw,720px)]', ratio: 1622 / 881 }} intro="Plain-language guides, answers and research. No forms, no sales pitch."
          title={<>Learn before you<br /><img src={decide} alt="decide." className="mt-[.12em] inline-block" style={{ width: `${237.43 / 75}em`, height: `${54.45 / 75}em` }} /></>} />
      </DarkBlock>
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
              {/* Figma frames 77 / 78: the brand gradient ("Fin tri grade"), white type, the link's arrow in a white circle */}
              <Link to={to} className="group flex h-full min-h-[240px] flex-col rounded-[20px] bg-[linear-gradient(129.5deg,#3b1f70_7%,#6d3fc0_70.7%,#a98ddd_98%)] p-8 transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(59,31,112,.8)] lg:min-h-[283px] lg:px-10 lg:pt-10">
                <h2 className="!font-sans font-normal leading-tight !tracking-normal !text-white" style={{ fontSize: 'clamp(30px, 2.5vw, 40px)' }}>{t}</h2>
                <p className="mt-4 max-w-[30em] font-body text-[17px] leading-snug text-white lg:text-[19px]">{d}</p>
                <span className="mt-auto inline-flex items-center gap-3 pt-8 font-body text-[15px] font-medium text-white">
                  {a}
                  <span aria-hidden className="grid h-7 w-7 place-items-center rounded-full bg-white text-[13px] text-deep transition-transform duration-300 group-hover:rotate-45">↗</span>
                </span>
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
