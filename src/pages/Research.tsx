import { DarkBlock } from '../components/DarkHero'
import HeadHero, { Glow } from '../components/HeadHero'
import HoloArt from '../components/HoloArt'
import room from '../assets/insights/research-room.svg'
import pSearch from '../assets/insights/research-panel-search.svg'
import pChart from '../assets/insights/research-panel-chart.svg'
import pCal from '../assets/insights/research-panel-cal.svg'
import Reveal from '../components/Reveal'
import CtaBand from '../components/CtaBand'
import card1 from '../assets/insights/research-card-1.webp'
import card2 from '../assets/insights/research-card-2.webp'
import card3 from '../assets/insights/research-card-3.webp'

// Placeholder items until Finism supplies research and event details.
const items = [
  ['Original research', 'Placeholder: title and summary of the first Finism research report.', 'Coming soon'],
  ['Invite-only roundtable', 'Placeholder: topic, date and format of the next leadership roundtable.', 'By invitation'],
  ['Event', 'Placeholder: upcoming event details.', 'Coming soon'],
]

// the design's card images (Figma 324:45 / 324:46 / 324:58), in card order
const ART = [card1, card2, card3]

export default function Research() {
  return (
    <>
      <DarkBlock fade="0px" round={false}>
        <HeadHero art={{ node: <HoloArt w={1314} h={482} shift={2.9} beam={{ x: 47.1, y: 62, top: 14, width: 62 }} base={[{ src: room }]}
            floats={[{ src: pSearch, origin: '26.1% 31.8%', delay: 0 }, { src: pChart, origin: '47.6% 24.7%', delay: -1.8 }, { src: pCal, origin: '69% 31.7%', delay: -3.4 }]} />,
            className: 'w-[min(104vw,560px)] sm:w-[max(48vw,640px)]', ratio: 1314 / 482 }} intro="What is new from Finism." title={<>Original research and<br className="hidden sm:block" />{' '}invite-only <Glow>roundtables.</Glow></>} />
      </DarkBlock>
      <div className="h-10 lg:h-14" />
      <section className="px-6">
        <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {items.map(([t, d, tag], n) => {
            const dark = n === 2
            return (
              <Reveal key={t} delay={n * 0.1}>
                {/* Figma 324:45 / 324:46 / 324:58: a tall card on its image, the words right-aligned at the foot */}
                <article className="group relative flex [container-type:inline-size] aspect-[443/656] flex-col items-end justify-end overflow-hidden rounded-[24px] p-6 text-right shadow-[0_30px_60px_-40px_rgba(59,31,112,.45)] transition-[transform,box-shadow] duration-500 hover:-translate-y-1.5 hover:shadow-[0_40px_70px_-36px_rgba(59,31,112,.6)] lg:p-7">
                  <div aria-hidden className="absolute inset-0 transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]" style={{ background: `url(${ART[n]}) center / cover` }} />
                  <span className="relative rounded-full bg-[#f4f1fb] px-4 py-1.5 text-[13px] text-purple lg:text-sm">{tag}</span>
                  <h2 style={{ fontSize: 'min(34px, 8.1cqw)' }} className={`relative mt-4 whitespace-nowrap !font-sans font-medium leading-[1.25] !tracking-normal ${dark ? '!text-white' : '!text-[#3b1f70]'}`}>{t}</h2>
                  <p className={`relative mt-2 min-h-[2.75em] max-w-[19em] sm:min-h-[4.125em] md:min-h-[2.75em] lg:min-h-[4.125em] xl:min-h-[2.75em] text-[15px] leading-snug lg:text-[17px] ${dark ? 'text-white/80' : n === 0 ? 'text-white' : 'text-[#5b5470]'}`}>{d}</p>
                </article>
              </Reveal>
            )
          })}
        </div>
      </section>
      <CtaBand title="Want to be invited to future roundtables?" label="Book a Strategy Session" to="/plan-your-gcc/strategy-session" />
    </>
  )
}
