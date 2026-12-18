import type { CSSProperties } from 'react'
import Reveal from '../components/Reveal'
import { ACCENT, CaseStudy, TILE_BG, TILE_NUM, type CaseContent } from './CaseStudyPropertyAccounting'

// Case study 2: case study 1's layout, with "Where the gaps were" in place of the three tiers
const v = (px: number, min: number) => `clamp(${min}px, ${(px / 19.2).toFixed(3)}vw, ${px}px)`
// the design's bar: deep purple at the top, brighter violet below, turning lavender only along the lower right
const CURRENT = 'linear-gradient(175deg, rgba(185,166,228,0) 70%, rgba(185,166,228,.95) 100%), linear-gradient(90deg, rgba(42,24,84,.35) 0%, rgba(42,24,84,0) 70%), linear-gradient(180deg, #4b3189 0%, #5b3ea8 45%, #6849ba 85%, #6b4cbc 100%)'

const GAPS = [
  ['Hiring cycle, staff augmentation', 'Current: about 120 days', 'Target: 60 to 90 days'],
  ['Annual office space cost', 'Current: about $468K', 'Target: about $349K'],
]

// now: the purple bar (else grey); width: its share of the row
function Bar({ label, now, width = now ? '100%' : '72%' }: { label: string; now: boolean; width?: string }) {
  return (
    <div className="flex items-center rounded-full font-body text-white" style={{ background: now ? CURRENT : '#726887', width, minWidth: 'min(100%, 260px)', height: v(73, 52), paddingLeft: v(113, 24), fontSize: v(24, 15) } as CSSProperties}>{label}</div>
  )
}

function Gaps() {
  return (
    <section className="mx-auto max-w-[1568px] px-6" style={{ marginTop: v(168, 64) }}>
      <Reveal>
        <h2 className="!font-sans font-medium leading-[1.264] !tracking-normal !text-black" style={{ fontSize: v(48, 28) }}>Where the <span className="text-purple">gaps were</span></h2>
        <p className="mt-3 max-w-[830px] font-body font-medium leading-[1.2] text-[#726887]" style={{ fontSize: v(24, 16) }}>Finism diagnosed five workstreams end to end and put numbers on the gaps between where the center was and where it should be.</p>
      </Reveal>
      <div className="flex flex-col" style={{ marginTop: v(96, 40), gap: v(56, 36) }}>
        {GAPS.map(([title, now, target]) => (
          <Reveal key={title}>
            <h3 className="!font-sans font-bold !tracking-normal !text-black" style={{ fontSize: v(36, 22) }}>{title}</h3>
            <div className="flex flex-col" style={{ marginTop: v(30, 16), gap: v(18, 12) }}>
              <Bar label={now} now />
              <Bar label={target} now={false} />
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

// the savings in the gaps section's bars: each as long as its share of the $180K
function Impact() {
  return (
    <section className="mx-auto max-w-[1568px] px-6" style={{ marginTop: v(168, 64) }}>
      <Reveal>
        <h2 className="!font-sans font-medium leading-[1.264] !tracking-normal !text-black" style={{ fontSize: v(48, 28) }}>Impact <span className="text-purple">identified</span></h2>
        <p className="mt-3 max-w-[900px] font-body font-medium leading-[1.2] text-[#726887]" style={{ fontSize: v(24, 16) }}>Overhead run-rate mapped down about 8%, from $2.20M to $2.02M: about $180K in annual savings identified.</p>
      </Reveal>
      <Reveal className="block" >
        <h3 className="!font-sans font-bold !tracking-normal !text-black" style={{ fontSize: v(36, 22), marginTop: v(96, 40) }}>Where the savings sit</h3>
        <div className="flex flex-col" style={{ marginTop: v(30, 16), gap: v(18, 12) }}>
          <Bar label="Facilities right-sizing: about $120K" now />
          <Bar label="HR support: about $60K" now={false} width="50%" />
        </div>
        <p className="mt-4 font-body text-[#726887]" style={{ fontSize: v(18, 13) }}>These are savings identified in the roadmap, not savings already realised.</p>
      </Reveal>
    </section>
  )
}

const { big, grad, G_PURPLE, G_WHITE } = TILE_NUM
const CASE2: CaseContent = {
  title: <>A data-backed roadmap to a leaner, <br className="hidden lg:block" /><span style={grad(ACCENT)}>better-governed India GCC</span></>,
  intro: 'How a global multi-brand restaurant company found where its established India centre had outgrown its operating model, and what to do about it.',
  facts: [['Client', 'Global multi-brand restaurant company'], ['Engagement', 'Brownfield GCC consulting'], ['Centre', 'About 140 FTEs, India'], ['Scope', 'Five workstreams diagnosed end to end']],
  tiles: [
    { bg: TILE_BG[0], num: <span style={{ ...big, ...grad(G_WHITE(185)) }}>$180K</span>, cap: 'in annual savings identified', capColor: '#fff' },
    { bg: TILE_BG[1], border: true, num: <span style={{ ...big, ...grad(G_PURPLE(142)) }}>~8%</span>, cap: 'overhead run-rate reduction mapped', capColor: '#3b1f70' },
    { bg: TILE_BG[2], border: true, num: <span style={{ ...big, ...grad('linear-gradient(134deg, #8e55c2 7%, #5f3498 26%, #38205e 60%, #32194e 90%, #76439d 103%)') }}>3-tier</span>, cap: 'governance model designed', capColor: '#6d3fc0' },
    { bg: TILE_BG[3], num: <span style={{ ...big, ...grad(G_PURPLE(164)) }}>5</span>, cap: 'workstreams diagnosed end to end', capColor: '#3b1f70' },
  ],
  story: [],
}

const STEPS2 = [
  ['A three-tier governance model', 'Gave every stakeholder a clear forum and a fixed cadence.'],
  ['Clear decision rights', 'Rebuilt decision rights across all parties to end the overlap that slowed delivery.'],
  ['A formal service menu', 'Defined services backed by KPIs and SLAs, so the centre runs as a service and not a staffing desk.'],
  ['Faster, lower-cost hiring', 'Rebalanced hiring toward faster, lower-cost channels and consolidated a fragmented vendor pool.'],
]

export default function CaseStudyRoadmap() { return <CaseStudy content={CASE2} middle={<Gaps />} steps={STEPS2} stepsIntro="" after={<Impact />} difference={false} /> }
