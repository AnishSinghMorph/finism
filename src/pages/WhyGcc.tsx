import { DarkBlock } from '../components/DarkHero'
import HeadHero, { ART_W, Glow } from '../components/HeadHero'
import GrowthJourney from './whygcc/GrowthJourney'
import Lifecycle from './whygcc/Lifecycle'
import Stages from './whygcc/Stages'
import CtaBand from '../components/CtaBand'

export default function WhyGcc() {
  return (
    <>
      {/* the purple opening shared with the other pages: a centre growing from one block to many, platform by platform */}
      <DarkBlock round={false} fade="0px">
        <HeadHero full title={<>A launch is a milestone.<br className="hidden sm:block" />{' '}<Glow>Sustained business value</Glow> is the outcome.</>}
          intro="Buyers want talent, a sound business case, control, integration and results that last. Explore how each is handled through the lifecycle."
          art={{ node: <GrowthJourney />, className: ART_W, ratio: 1105 / 323, max: 62 }} />
      </DarkBlock>
      <div className="h-10 bg-pale lg:h-14" />
      {/* why companies build one: the five questions the lifecycle below answers */}
      <section className="bg-pale px-6 pb-16 text-center lg:pb-24">
        <h2 className="!font-sans font-medium !tracking-normal !text-black" style={{ fontSize: 'clamp(32px, 2.9vw, 52px)', lineHeight: 1.15 }}>Why companies <span className="!text-[#3b1f70]">build a GCC</span></h2>
        <p className="mx-auto mt-4 max-w-[64em] font-body text-[16px] text-muted lg:text-[clamp(16px,1.05vw,20px)]">Companies build one to reach talent they cannot find at home, add capacity as the business grows, or build lasting capability. Whatever the reason, leadership teams ask the same five questions, and they come back at every stage.</p>
      </section>
      <Lifecycle />
      <Stages />
      <CtaBand title="See how it plays out for your centre." label="Take the Readiness Check" to="/plan-your-gcc/readiness-check" />
    </>
  )
}
