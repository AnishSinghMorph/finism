import InsightBanner from '../components/InsightBanner'
import bg from '../assets/insights/faq-bg.jpg'
import grid from '../assets/insights/grid-faq.svg'
import plainly from '../assets/insights/plainly.svg'
import Accordion from '../components/Accordion'
import CtaBand from '../components/CtaBand'
import { faq } from '../content'

export default function Faq() {
  return (
    <>
      <InsightBanner dark={false} img={bg} pos="50% 65%" tint="linear-gradient(182deg, rgba(255,255,255,.24) 28.9%, rgba(109,63,192,.24) 134.8%)" grid={grid} line1="Building a GCC," line2="answered" word={{ src: plainly, alt: 'plainly.', w: 241.49, h: 67.2, drop: 12.75 }} intro="Straight answers to the questions teams ask before they start." />
      <section className="px-6">
        <div className="mx-auto max-w-4xl"><Accordion items={faq} /></div>
      </section>
      <CtaBand title="Still have a question? Tell us where you are and what you are trying to build. We will prepare an initial business assessment at no cost, based on the information you share." label="Request a Business Case" to="/plan-your-gcc/business-case" />
    </>
  )
}
