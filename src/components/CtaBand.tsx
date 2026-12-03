import { Link } from 'react-router-dom'
import Reveal from './Reveal'
import light from '../assets/cta-band.jpg'

// The closing call to action (Figma 396:550): a dark band lit from a bright line along its top edge (the design's own
// lighting, from its image layer, held to the top centre); the question on the left (with an optional second line), the purple pill on the right with
// its arrow in a deep purple circle. 1520 wide at the design size, 40px corners.
export default function CtaBand({ title, body, label, to }: { title: string; body?: string; label: string; to: string }) {
  return (
    <section className="px-4 pb-24 pt-20 sm:px-6 lg:pt-24">
      <Reveal className="relative mx-auto max-w-[1520px] overflow-hidden rounded-[28px] bg-[#0d0920] lg:rounded-[40px]">
        <div aria-hidden className="absolute inset-0 bg-cover bg-top bg-no-repeat" style={{ backgroundImage: `url(${light})` }} />
        <div className="relative flex flex-col gap-7 px-7 py-10 sm:px-12 md:flex-row md:items-center md:justify-between lg:px-[4.2%] lg:py-12">
          <div className="max-w-[760px]">
            <h2 className="!font-sans font-normal leading-tight !tracking-normal !text-white" style={{ fontSize: 'clamp(24px, 2.1vw, 34px)' }}>{title}</h2>
            {body && <p className="mt-3 font-body text-[15px] leading-relaxed text-white/85 lg:text-[16px]">{body}</p>}
          </div>
          <Link to={to} className="group inline-flex shrink-0 items-center gap-4 self-start rounded-full bg-purple py-2.5 pl-7 pr-2.5 shadow-[0_12px_30px_-10px_rgba(109,63,192,.75)] font-sans text-[15px] font-semibold text-white transition-[background-color,color,transform] duration-300 hover:-translate-y-0.5 hover:bg-cta hover:text-deep md:self-auto lg:text-[16px]">
            {label}
            <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-deep text-white transition-transform duration-300 group-hover:rotate-45">↗</span>
          </Link>
        </div>
      </Reveal>
    </section>
  )
}
