import { useRef } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { DarkBlock } from '../components/DarkHero'
import HeadHero, { ART_W, Glow } from '../components/HeadHero'
import CtaBand from '../components/CtaBand'
import IndiaMap from './why/IndiaMap'
import { rich } from '../components/rich'
import { india } from '../content'

import pic1 from '../assets/why/india-1.webp'
import pic2 from '../assets/why/india-2.webp'
import pic3 from '../assets/why/india-3.webp'

const N = india.length
const PICS = [pic1, pic2, pic3] // talent, ecosystem, policy

// One reason, as a white card: the big number on the left; on the right the title, a picture and the line.
// Cards stick one after another, each only a sliver lower than the last, so the next slides up and covers the one
// before completely (just its top edge shows, as a stack). A covered card sinks back slightly as the next arrives.
function Card({ n, t, d, progress }: { n: number; t: string; d: string; progress: MotionValue<number> }) {
  const scale = useTransform(progress, [n / N, (n + 1) / N], [1, n === N - 1 ? 1 : 0.96])
  return (
    <div className="sticky" style={{ top: `calc(96px + ${n} * 14px)` }}>
      <motion.article style={rich ? { scale, transformOrigin: '50% 0%' } : undefined}
        className="grid gap-6 rounded-[24px] border border-hairline bg-white px-7 py-9 shadow-[0_-18px_40px_-24px_rgba(36,22,64,.25)] md:grid-cols-2 md:px-[8%] md:py-[clamp(34px,3.4vw,56px)] lg:rounded-[32px]">
        <p className="!font-sans leading-none text-black" style={{ fontSize: 'clamp(60px, 7.4vw, 124px)' }}>0{n + 1}</p>
        <div>
          <h2 className="!font-sans font-normal leading-[1.15] !tracking-normal text-deep" style={{ fontSize: 'clamp(28px, 2.7vw, 46px)' }}>{t}</h2>
          <img src={PICS[n]} alt="" loading="lazy" decoding="async" className="mt-5 aspect-[470/264] w-full max-w-[470px] rounded-[16px] bg-[#46307f] object-cover" />
          <p className="mt-5 max-w-[420px] font-body text-[16px] leading-snug text-black md:text-[17px]">{d}</p>
        </div>
      </motion.article>
    </div>
  )
}

export default function WhyIndia() {
  const stack = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: stack, offset: ['start start', 'end end'] })
  return (
    <>
      {/* the Insights pages' purple opening; the model: three glass cards floating over their platform */}
      <DarkBlock fade="0px" round={false}>
        <HeadHero title={<>Where the talent, the ecosystem<br className="hidden sm:block" /> and <Glow>the support</Glow> already are.</>} intro="Three reasons companies place their centres in India."
          art={{ node: <IndiaMap />, className: ART_W, ratio: 720 / 790 }} />
      </DarkBlock>
      <section className="px-4 pt-14 sm:px-6 lg:pt-20">
        <div ref={stack} className="mx-auto flex max-w-[1520px] flex-col gap-[30vh] pb-[10vh]">
          {india.map(([t, d], n) => <Card key={t} n={n} t={t} d={d} progress={scrollYProgress} />)}
        </div>
      </section>
      <CtaBand title="Tell us where you are and we will plan your location." label="Book a Strategy Session" to="/plan-your-gcc/strategy-session" />
    </>
  )
}
