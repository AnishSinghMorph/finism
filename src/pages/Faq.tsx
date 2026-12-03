import { DarkBlock } from '../components/DarkHero'
import HeadHero, { Glow } from '../components/HeadHero'
import head from '../assets/insights/faq-head-base.webp'
import marks from '../assets/insights/faq-head-top.webp'
import Accordion from '../components/Accordion'
import CtaBand from '../components/CtaBand'
import { faq } from '../content'

export default function Faq() {
  return (
    <>
      <DarkBlock fade="0px" round={false}>
        <HeadHero layers={{ top: marks, base: head, cut: 530 / 1456 }} pops imgW={829} imgH={1456} intro="Straight answers to the questions teams ask before they start."
          title={<>Building a GCC,<br />answered <Glow>plainly.</Glow></>} />
      </DarkBlock>
      <div className="h-10 lg:h-14" />
      <section className="px-6">
        <div className="mx-auto max-w-4xl"><Accordion items={faq} /></div>
      </section>
      <CtaBand title="Still have a question?" body="Tell us where you are and what you are trying to build. We will prepare an initial business assessment at no cost, based on the information you share." label="Request a Business Case" to="/plan-your-gcc/business-case" />
    </>
  )
}
