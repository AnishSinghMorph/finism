import InsightBanner from '../components/InsightBanner'
import bg from '../assets/insights/research-bg.jpg'
import grid from '../assets/insights/grid-faq.svg'
import roundtables from '../assets/insights/roundtables.svg'
import Reveal from '../components/Reveal'
import CtaBand from '../components/CtaBand'

// Placeholder items until Finism supplies research and event details.
const items = [
  ['Original research', 'Placeholder: title and summary of the first Finism research report.', 'Coming soon'],
  ['Invite-only roundtable', 'Placeholder: topic, date and format of the next leadership roundtable.', 'By invitation'],
  ['Event', 'Placeholder: upcoming event details.', 'Coming soon'],
]

export default function Research() {
  return (
    <>
      <InsightBanner img={bg} pos="50% 73%" tint="rgba(59,31,112,.62)" grid={grid} line1="Original research and" line2="invite-only" word={{ src: roundtables, alt: 'roundtables.', w: 429.21, h: 53.63 }} intro="What is new from Finism." />
      <section className="px-6">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3">
          {items.map(([t, d, tag], n) => (
            <Reveal key={t} delay={n * 0.1}>
              <div className="h-full rounded-3xl border border-hairline p-8">
                <span className="rounded-full bg-pale px-3 py-1 text-xs text-purple">{tag}</span>
                <h2 className="mt-5 text-2xl font-medium">{t}</h2>
                <p className="mt-3 text-muted">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      <CtaBand title="Want to be invited to future roundtables?" label="Book a Strategy Session" to="/plan-your-gcc/strategy-session" />
    </>
  )
}
