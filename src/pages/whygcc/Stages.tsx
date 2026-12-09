import Reveal from '../../components/Reveal'

// Three stages, one outcome (the design's closing row on Why GCC): one square card per stage, each on its own gradient
// (deep purple into black; black lit from the corner; violet washing to white), with its number, its steps as pills,
// and the milestone and outcome it ends in.
const STAGES = [
  {
    n: '01', name: 'Set up', pills: ['Decide', 'Design', 'Build'], milestone: 'Ready to operate', outcome: 'A centre built around your objective',
    bg: 'radial-gradient(145% 125% at 82% -12%, #efe9f8 0%, #ddd1f2 12%, #b9a2e5 22%, #8d6bd2 32%, #6844ad 42%, #4b2a8a 52%, #2a1752 62%, #120a22 72%, #050309 82%, #000000 92%)',
    label: '!text-[#7c4fd6]', pill: 'bg-[#6d3fc0]/60 border-white/38', num: 'text-white/45',
  },
  {
    n: '02', name: 'Stabilise', pills: ['Working rhythm', 'Governance', 'Visibility'], milestone: 'Runs to plan', outcome: 'Confidence in quality, cost and control.',
    bg: 'radial-gradient(80% 80% at 104% 74%, #d6c9ee 0%, #ae95df 9%, #7a52c6 20%, #4c2b8c 33%, #26153f 48%, #0d0718 64%, #000000 80%)',
    label: '!text-[#7c4fd6]', pill: 'bg-[#6d3fc0]/40 border-white/38', num: 'text-white/40',
  },
  {
    n: '03', name: 'Scale', pills: ['Grow capability', 'Maturity'], milestone: 'Takes on more.', outcome: 'Sustained business value.',
    bg: 'linear-gradient(180deg, rgba(231,222,247,.55) 0%, rgba(231,222,247,0) 32%), radial-gradient(110% 130% at 106% 6%, #f4f0fb 0%, #e6dcf7 13%, #cdbaf0 26%, #ad91e4 39%, #9270d9 51%, #8058ce 62%, #794cc9 72%)',
    label: '!text-white', pill: 'bg-transparent border-white/38', num: 'text-white/40',
  },
]

export default function Stages() {
  return (
    <section className="bg-pale px-6 py-20 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal><h2 className="!font-sans font-medium !tracking-normal !text-black" style={{ fontSize: 'clamp(30px, 2.6vw, 48px)', lineHeight: 1.15 }}>Three stages, <span className="!text-[#6d3fc0]">one outcome</span></h2></Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-3 lg:mt-14">
          {STAGES.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.1}>
              <article className="group relative flex aspect-[483/477] flex-col [container-type:inline-size] overflow-hidden rounded-[21px] p-6 text-white transition-transform duration-500 hover:-translate-y-1 lg:p-[7%]" style={{ background: s.bg }}>
                <span aria-hidden className={`font-sans font-bold leading-none ${s.num}`} style={{ fontSize: '15.6cqw' }}>{s.n}</span>
                {/* as the design: the words sit at the card's foot, from the bottom-left. All type is sized by the card's own width
                    (cqw), so the three keep the design's proportions and their stage names line up at any screen size */}
                <div className="mt-auto">
                  <h3 className={`!font-sans font-normal uppercase !tracking-normal ${s.label}`} style={{ fontSize: 'max(13px, 3.9cqw)' }}>{s.name}</h3>
                  <ul className="mt-[3cqw] flex flex-wrap gap-[1.6cqw]">
                    {s.pills.map((p) => <li key={p} className={`whitespace-nowrap rounded-full border border-solid px-[2.7cqw] py-[1cqw] font-body text-[max(11px,3cqw)] text-white ${s.pill}`}>{p}</li>)}
                  </ul>
                  <p className="mt-[4cqw] font-sans text-[max(15px,4.35cqw)] text-white"><b className="font-bold">Milestone:</b> {s.milestone}</p>
                  <p className="mt-[1cqw] font-sans text-[max(13px,3.5cqw)] text-white"><b className="font-bold">Outcome:</b> {s.outcome}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
