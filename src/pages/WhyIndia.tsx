import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { DarkBlock } from '../components/DarkHero'
import HeadHero, { ART_W, Glow } from '../components/HeadHero'
import CtaBand from '../components/CtaBand'
import IndiaMap, { MAP_RATIO } from './why/IndiaMap'
import { rich } from '../components/rich'
import { india } from '../content'

import pic1 from '../assets/why/india-1.webp'
import pic2 from '../assets/why/india-2.webp'
import pic3 from '../assets/why/india-3.webp'

const PICS = [pic1, pic2, pic3] // talent, ecosystem, policy

const W = 440 // the numeral's viewBox width
const P = 220 // wavelength; sliding a wave by exactly P loops seamlessly
const EMPTY = 318, FULL = 18 // water-line y: below the digits / above them (viewBox height 300)
const wave = (amp: number, phase: number) => {
  let d = `M ${-P * 2} 0`
  for (let x = -P * 2; x <= W + P * 2; x += 10) d += ` L ${x} ${(amp * Math.sin(((x + phase) / P) * Math.PI * 2)).toFixed(2)}`
  return `${d} L ${W + P * 2} 700 L ${-P * 2} 700 Z`
}

// A big numeral that fills with rippling purple water as its row scrolls into view (and drains on the way back): two
// waves drifting opposite ways (CSS, the translate property) ride a water line set by the scroll (the transform).
function WaterNumber({ n, row }: { n: number; row: React.RefObject<HTMLDivElement | null> }) {
  const { scrollYProgress } = useScroll({ target: row, offset: ['start 60%', 'center 30%'] })
  const y = useTransform(scrollYProgress, (t) => (rich ? EMPTY + (FULL - EMPTY) * t : FULL))
  const id = `water-${n}`
  return (
    <svg viewBox={`0 0 ${W} 300`} aria-hidden className="h-auto w-full overflow-visible">
      <defs>
        <linearGradient id={`${id}-g`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#6D3FC0" />
          <stop offset="1" stopColor="#3B1F70" />
        </linearGradient>
        <clipPath id={id}>
          <motion.path className={rich ? 'wave-a' : ''} d={wave(9, 0)} style={{ y }} />
          <motion.path className={rich ? 'wave-b' : ''} d={wave(6, 90)} style={{ y }} />
        </clipPath>
      </defs>
      <text x={W} y="275" textAnchor="end" fontSize="330" fontWeight="500" className="font-sans" fill="#e3def2">0{n + 1}</text>
      <text x={W} y="275" textAnchor="end" fontSize="330" fontWeight="500" className="font-sans" fill={`url(#${id}-g)`} clipPath={`url(#${id})`}>0{n + 1}</text>
    </svg>
  )
}

// One reason per row: its title, line and picture on the left, its numeral filling with water on the right
function Row({ n, t, d }: { n: number; t: string; d: string }) {
  const row = useRef<HTMLDivElement>(null)
  return (
    <div ref={row} className="grid items-center gap-8 border-t border-[#3b1f70]/25 py-12 first:border-t-0 md:grid-cols-[1fr_1fr] md:py-16 lg:py-20">
      <div>
        <h2 className="!font-sans font-normal leading-[1.15] !tracking-normal text-deep" style={{ fontSize: 'clamp(28px, 2.6vw, 44px)' }}>{t}</h2>
        <p className="mt-4 max-w-[26em] font-body text-[16px] leading-snug text-black md:text-[17px]">{d}</p>
        <div className="relative mt-6 w-full max-w-[470px]">
          <img src={PICS[n]} alt="" loading="lazy" decoding="async" className="block aspect-[470/264] w-full rounded-[16px] bg-[#46307f] object-cover" />
          {/* the purple dot in the corner, as on the Services pages' capability cards */}
          <span aria-hidden className="absolute rounded-full bg-[#6d3fc0] shadow-[0_0_0_6px_rgba(109,63,192,.25)]" style={{ left: '4%', top: '7%', width: '5.5%', aspectRatio: '1' }} />
        </div>
      </div>
      <div aria-hidden className="w-40 justify-self-end md:w-[min(40vw,440px)]"><WaterNumber n={n} row={row} /></div>
    </div>
  )
}

export default function WhyIndia() {
  return (
    <>
      {/* the purple opening shared with the other pages: the map of India */}
      <DarkBlock round={false} fade="0px">
        <HeadHero full title={<>Where the talent, the ecosystem<br className="hidden sm:block" /> and <Glow>the support</Glow> already are.</>} intro="Three reasons companies place their centres in India."
          art={{ node: <IndiaMap />, className: ART_W, ratio: MAP_RATIO }} />
      </DarkBlock>
      <section className="px-6 pt-10 lg:pt-14">
        <div className="mx-auto max-w-6xl">
          {india.map(([t, d], n) => <Row key={t} n={n} t={t} d={d} />)}
        </div>
      </section>
      <CtaBand title="Tell us where you are and we will plan your location." label="Book a Strategy Session" to="/plan-your-gcc/strategy-session" />
    </>
  )
}
