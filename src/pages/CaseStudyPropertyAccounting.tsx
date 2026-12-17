import type { CSSProperties, ReactNode } from 'react'
import CtaBand from '../components/CtaBand'
import Reveal from '../components/Reveal'
import { DarkBlock } from '../components/DarkHero'
import t1 from '../assets/case/t1.webp'
import t2 from '../assets/case/t2.webp'
import t3 from '../assets/case/t3.webp'
import t4 from '../assets/case/t4.webp'
import c1 from '../assets/case/c1.webp'
import c2 from '../assets/case/c2.webp'
import c3 from '../assets/case/c3.webp'

// Case study 1 (Figma 798:2), also the layout for case study 2. Sizes are the design's (1920 wide), scaled with the screen and floored for phones.
const v = (px: number, min: number) => `clamp(${min}px, ${(px / 19.2).toFixed(3)}vw, ${px}px)`
const grad = (g: string): CSSProperties => ({ backgroundImage: g, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' })
const G_PURPLE = (deg: number) => `linear-gradient(${deg}deg, #3b1f70 7%, #6d3fc0 71%, #a98ddd 98%)`
const G_WHITE = (deg: number, a = 25, b = 134) => `linear-gradient(${deg}deg, #fff ${a}%, #6d3fc0 ${b}%)`
export const ACCENT = 'linear-gradient(180deg, #f1ecfb 5%, #c3afea 55%, #9d80d8 100%)'
const H2 = '!font-sans !font-medium !tracking-normal !text-black leading-[1.264]'
const WRAP = 'mx-auto max-w-[1568px] px-6'

const FACTS = [['Client', 'Global commercial real estate services firm'], ['Engagement', 'Greenfield GCC setup'], ['Location', 'Hyderabad, India'], ['Function', 'Property accounting']]

// tile type scales with the tile (the design's 750-wide tile: 128 / 64 / 32px)
const big = { fontSize: '17.07cqw', lineHeight: 1.364 }
const mid = { fontSize: '8.53cqw', lineHeight: 1.364 }
export const TILE_BG = [t1, t2, t3, t4]
export type Tile = { bg: string; border?: boolean; num: ReactNode; cap: string; capColor: string }
export const TILE_NUM = { big, mid, grad, G_PURPLE, G_WHITE }
const TILES: Tile[] = [
  { bg: t1, num: <span style={{ ...big, ...grad(G_WHITE(185)) }}>300+</span>, cap: 'FTEs hired and onboarded', capColor: '#fff' },
  { bg: t2, border: true, cap: 'To staff the entire center', capColor: '#3b1f70',
    num: <span className="inline-flex items-center" style={grad(G_PURPLE(142))}>
      <span style={big}>4</span><span className="px-[0.1em]" style={mid}>to</span><span style={big}>5</span>
      <span className="relative ml-[0.3em]" style={{ ...mid, top: '0.33em' }}>months</span>
    </span> },
  { bg: t3, border: true, num: <span style={{ ...big, ...grad('linear-gradient(134deg, #8e55c2 7%, #5f3498 26%, #38205e 60%, #32194e 90%, #76439d 103%)') }}>3-tier</span>, cap: 'delivery model designed', capColor: '#6d3fc0' },
  { bg: t4, num: <span style={{ ...big, ...grad('linear-gradient(164deg, #3b1f70 7%, #6d3fc0 71%, #a98ddd 98%)') }}>Greenfield</span>, cap: 'Built, transitioned and handed over', capColor: '#3b1f70' },
]

const STORY: [ReactNode, string][] = [
  [<>The <span className="text-purple">opportunity.</span></>, 'A global commercial real estate services firm set out to build a greenfield GCC in Hyderabad for its property accounting operations. The brief ran end to end: design the operating model, build the business case for 300 FTEs, stand up the team, and move the work to India without disrupting client service.'],
  [<>The question behind <span className="text-purple">the numbers.</span></>, 'Property accounting works close to clients and property managers. So the task was not only how many people to hire. It was deciding which work could move to India, which should stay near the client, and in what order to move it.'],
  [<>A delivery model built <span className="text-purple">around the work.</span></>, 'Property accounting works close to clients and property managers. So the task was not only how many people to hire. It was deciding which work could move to India, which should stay near the client, and in what order to move it.'],
]

// the three tiers hang from the top of the band, each a little longer than the last
const TIERS = [
  { n: 'Tier 1', sub: 'Client-facing, onshore', body: 'Property manager roles, kept close to the client.', bg: '#d9ceef', h: 515, title: G_PURPLE(155), ink: '#3b1f70' },
  { n: 'Tier 2', sub: 'Retained liaison, onshore', body: 'FTEs coordinating with property managers.', bg: '#f6ebdd', h: 652, title: G_PURPLE(155), ink: '#6d3fc0' },
  { n: 'Tier 3', sub: 'India GCC, Hyderabad', body: 'The core property accounting delivery team: 300 FTEs.', bg: '#726887', h: 760, title: G_WHITE(184, 19, 135), ink: '#fff' },
]

export const STEPS: string[][] = [
  ['Model and business case', 'Built the business case and a three-tier delivery model for a 300-FTE property accounting centre.', '#6d3fc0'],
  ['Hire and build workspace', 'Hired all 300 FTEs in four to five months and designed the India workspace.', '#3b1f70'],
  ['Transition and SOPs', 'Designed a phased transition by process complexity. Ran knowledge transfer and authored the SOPs.', '#6d3fc0'],
  ['Onboard and handover', 'Set up HR policies and performance KPIs. Governed with business and project stakeholders through onboarding and handover.', '#3b206e'],
]
const STEP_SHADOW = '0 -16px 36px rgba(0,0,0,.1), 0 -65px 65px rgba(0,0,0,.09), 0 -145px 87px rgba(0,0,0,.05)'

const DIFF = [
  ['One engagement, start to finish', 'The same Finism team carried the work from the first model through to handover. Nothing fell between phases.', c1],
  ['Work moved by complexity', 'A phased transition, so each stage was proven before the next began, and client service stayed protected.', c2],
  ['Governance throughout', 'Business and project stakeholders were part of the process from onboarding to handover.', c3],
]

// the delivery model: three tiers hanging from the band
function Tiers() {
  return (
        <section className="mt-16 rounded-[28px] bg-[#3b1f70] px-6 pb-6 pt-6 lg:rounded-[40px] lg:pt-0" style={{ marginTop: v(157, 64), paddingBottom: v(135, 24) }}>
          <div className="mx-auto grid max-w-[1520px] gap-4 lg:grid-cols-3 lg:items-start lg:gap-0">
            {TIERS.map((t, i) => (
              <Reveal key={t.n} delay={i * 0.08}>
                <div className={`flex min-h-[260px] flex-col justify-between rounded-[20px] lg:min-h-[var(--h)] lg:rounded-t-none`}
                  style={{ background: t.bg, '--h': v(t.h, 300), padding: `${v(59, 24)} ${v(33, 22)} ${v(33, 22)}` } as CSSProperties}>
                  <div>
                    <p className="font-sans font-bold leading-[1.264]" style={{ fontSize: v(64, 40), ...grad(t.title) }}>{t.n}</p>
                    <p className="max-w-[410px] font-sans font-bold leading-[1.3]" style={{ fontSize: v(32, 20), color: t.ink }}>{t.sub}</p>
                  </div>
                  <p className="mt-10 max-w-[381px] font-body font-medium leading-[1.2]" style={{ fontSize: v(24, 16), color: t.ink }}>{t.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
  )
}

// case study 2 shares this page: its own middle section, its own delivered steps (same cards; their colours come
// from case 1's, in turn) and a section after them
export type CaseContent = { title: ReactNode; intro: string; facts: string[][]; tiles: Tile[]; story: [ReactNode, string][] }
const CASE1: CaseContent = {
  title: <>From zero to a 300-person property <br className="hidden lg:block" />accounting <span style={grad(ACCENT)}>center in Hyderabad</span></>,
  intro: 'How a global commercial real estate services firm built a greenfield GCC and moved work to India without disrupting client service.',
  facts: FACTS, tiles: TILES, story: STORY,
}

export function CaseStudy({ content = CASE1, middle, steps = STEPS, stepsIntro = 'One engagement, from model to handover, governed throughout.', after, difference = true }: { content?: CaseContent; middle?: ReactNode; steps?: string[][]; stepsIntro?: string; after?: ReactNode; difference?: boolean }) {
  return (
    <>
      <DarkBlock fade="max(78.2vw, 1150px)" round={false}>
        {/* the design's hero: 1028 of a 1501px black-to-ink fade, so it ends in near black, never on the block's lighter ink */}
        <section className="relative px-6 pb-24 pt-36 text-center lg:h-[53.55vw] lg:pb-0 lg:pt-[17.7vw]">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_90%_at_50%_30%,rgba(10,6,18,0)_55%,rgba(10,6,18,.6)_100%)]" />
          <Reveal className="relative">
            <h1 className="mx-auto max-w-[1280px] !font-sans font-bold !tracking-normal !text-white" style={{ fontSize: v(75, 34), lineHeight: 1.33 }}>
              {content.title}
            </h1>
          </Reveal>
          <Reveal delay={0.15} className="relative"><p className="mx-auto mt-5 max-w-[684px] font-body text-white" style={{ fontSize: v(20, 17) }}>{content.intro}</p></Reveal>
        </section>
      </DarkBlock>

      <div className="bg-[#f4f1fb]">
        {/* the engagement at a glance */}
        <dl className={`${WRAP} grid grid-cols-2 gap-x-6 gap-y-8 pt-14 lg:grid-cols-[450fr_424fr_355fr_291fr] lg:gap-0`} style={{ paddingTop: v(167, 56) }}>
          {content.facts.map(([k, val]) => (
            <Reveal key={k}>
              <dt className="font-sans font-medium uppercase text-purple" style={{ fontSize: v(20, 13) }}>{k}:</dt>
              <dd className="mt-2 max-w-[361px] font-sans font-bold leading-[1.3] text-black" style={{ fontSize: v(30, 18) }}>{val}</dd>
            </Reveal>
          ))}
        </dl>

        {/* the results */}
        {/* a 2 x 2 block at the design's size (each tile 750 x 493) */}
        <div className={`${WRAP} grid gap-4 sm:grid-cols-2 lg:gap-5`} style={{ marginTop: v(227, 56) }}>
          {content.tiles.map((t, i) => (
            <Reveal key={t.cap} delay={i * 0.06}>
              <div className={`relative aspect-[750/493] overflow-hidden rounded-[21px] bg-cover bg-center [container-type:inline-size] ${t.border ? 'border border-[#a097de]' : ''}`} style={{ backgroundImage: `url(${t.bg})` }}>
                <div className="absolute inset-0 flex flex-col justify-end" style={{ padding: '0 7.2cqw 7.07cqw' }}>
                  <p className="font-sans font-bold leading-none">{t.num}</p>
                  <p className="font-body font-medium" style={{ fontSize: 'max(13px, 4.27cqw)', color: t.capColor }}>{t.cap}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* the story */}
        {content.story.length > 0 && <div className={`${WRAP} flex flex-col`} style={{ marginTop: v(168, 64), gap: v(56, 36) }}>
          {content.story.map(([h, p], i) => (
            <Reveal key={i} className="grid gap-4 lg:grid-cols-2 lg:gap-5">
              <h2 className={`${H2} max-w-[645px] pr-6`} style={{ fontSize: v(48, 28) }}>{h}</h2>
              <p className="max-w-[750px] font-body leading-[1.55] text-black" style={{ fontSize: v(24, 16) }}>{p}</p>
            </Reveal>
          ))}
        </div>}

        {middle ?? <Tiers />}

        {/* what Finism delivered: four steps stacked, running off the right edge */}
        {steps.length > 0 && (<section className="grid gap-10 lg:grid-cols-2 lg:gap-0" style={{ marginTop: v(168, 64) }}>
          <Reveal className="px-6 lg:pl-[max(24px,calc(50vw-760px))] lg:pr-10">
            <h2 className={H2} style={{ fontSize: v(48, 28) }}>What Finism <span className="text-purple">delivered.</span></h2>
            {stepsIntro && <p className="mt-4 max-w-[471px] font-body font-medium leading-[1.2] text-[#726887]" style={{ fontSize: v(24, 16) }}>{stepsIntro}</p>}
          </Reveal>
          <ol className="px-6 lg:pl-[10px] lg:pr-0">
            {steps.map(([title, body], i) => { const bg = STEPS[i % 4][2]; return (
              <li key={title} className="relative rounded-[21px] lg:rounded-r-none" style={{ background: bg, marginTop: i ? `-${v(95, 24)}` : 0, boxShadow: i ? STEP_SHADOW : undefined, padding: `${v(37, 22)} ${v(36, 22)} ${i < steps.length - 1 ? `calc(${v(95, 24)} + ${v(40, 22)})` : v(30, 22)}` }}>
                <Reveal>
                  <p className="font-sans font-bold leading-[1.264]" style={{ fontSize: v(64, 40), ...grad('linear-gradient(196deg, #fff 33%, #6d3fc0 98%)') }}>{i + 1}</p>
                  <h3 className="mt-[0.4em] font-sans font-bold leading-[1.264] !tracking-normal !text-white" style={{ fontSize: v(48, 26) }}>{title}</h3>
                  <p className="mt-2 max-w-[680px] font-body font-medium leading-[1.2] text-white" style={{ fontSize: v(24, 16) }}>{body}</p>
                </Reveal>
              </li>
            ) })}
          </ol>
        </section>)}

        {after}

        {/* what made the difference */}
        {difference && (<section className={WRAP} style={{ marginTop: v(168, 72) }}>
          <Reveal><h2 className={`${H2} text-center`} style={{ fontSize: v(48, 28) }}>What made the <span className="text-purple">difference</span></h2></Reveal>
          <div className="grid gap-5 md:grid-cols-3 lg:gap-[35px]" style={{ marginTop: v(68, 32) }}>
            {DIFF.map(([t, b, bg], i) => (
              <Reveal key={t} delay={i * 0.08}>
                <div className="flex aspect-[483/477] flex-col justify-between overflow-hidden rounded-[21px] bg-cover bg-center" style={{ backgroundImage: `url(${bg})`, padding: `${v(63, 28)} ${v(34, 24)} ${v(36, 24)}` }}>
                  <h3 className="font-sans font-medium leading-[1.264] !tracking-normal !text-white" style={{ fontSize: v(48, 28) }}>{t}</h3>
                  <p className="max-w-[384px] font-sans font-bold leading-[1.234] text-white" style={{ fontSize: v(20, 16) }}>{b}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>)}

        <CtaBand title="Ready for a view on your own situation?" label="Take the Readiness Check" to="/plan-your-gcc/readiness-check" />
      </div>
    </>
  )
}

export default function CaseStudyPropertyAccounting() { return <CaseStudy /> }
