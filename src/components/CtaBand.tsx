import { Link } from 'react-router-dom'
import Reveal from './Reveal'

// the closing prompt on inner pages: a deep purple card, lit from one corner, with the gold button
export default function CtaBand({ title, label, to }: { title: string; label: string; to: string }) {
  return (
    <section className="px-5 pb-24 pt-20 sm:px-8 lg:px-[max(2.5rem,calc(50%-47.5rem))]">
      <Reveal className="relative flex flex-col gap-7 overflow-hidden rounded-[32px] bg-[#241640] px-7 py-10 sm:px-12 sm:py-12 md:flex-row md:items-center md:justify-between">
        <span aria-hidden className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(124,79,214,.5),rgba(124,79,214,0)_70%)]" />
        <p className="relative max-w-2xl font-sans text-[clamp(22px,1.9vw,30px)] font-semibold leading-[1.25] text-white">{title}</p>
        <Link to={to} className="group relative inline-flex h-[54px] shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#ffd166] px-7 font-sans text-[15px] font-bold text-deep transition-transform duration-300 hover:-translate-y-0.5 md:self-auto">{label}<span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span></Link>
      </Reveal>
    </section>
  )
}
