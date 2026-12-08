import { Link, useParams } from 'react-router-dom'
import { DarkBlock } from '../components/DarkHero'
import HeadHero, { Glow } from '../components/HeadHero'
import Reveal from '../components/Reveal'
import CtaBand from '../components/CtaBand'
import Stub from './Stub'
import { guides } from '../content'

// A guide: why it matters (the banner line), then what to know, what to decide and what to do next.
export default function Guide() {
  const { slug } = useParams()
  const i = guides.findIndex((g) => g.slug === slug)
  if (i < 0) return <Stub title="Guide not found" />
  const g = guides[i], nxt = guides[(i + 1) % guides.length]
  return (
    <>
      <DarkBlock fade="0px" round={false}>
        <HeadHero title={<>{g.title}<Glow>.</Glow></>} intro={g.intro} />
      </DarkBlock>
      <div className="h-10 lg:h-14" />
      <section className="px-6">
        <div className="mx-auto max-w-3xl space-y-12">
          {([['What to know', g.know], ['What to decide', g.decide], ['What to do next', g.next]] as const).map(([h, items]) => (
            <Reveal key={h}>
              <h2 className="text-3xl font-medium">{h}</h2>
              <ul className="mt-5 space-y-3">
                {items.map((t) => (
                  <li key={t} className="flex gap-4 text-lg leading-relaxed text-muted">
                    <span aria-hidden className="mt-[.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-purple" />{t}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
          <Reveal><Link to={`/insights/guides/${nxt.slug}`} className="inline-block text-[15px] font-medium text-purple">Next guide: {nxt.title} →</Link></Reveal>
        </div>
      </section>
      <CtaBand title="Want this applied to your own situation?" label="Take the Readiness Check" to="/plan-your-gcc/readiness-check" />
    </>
  )
}
