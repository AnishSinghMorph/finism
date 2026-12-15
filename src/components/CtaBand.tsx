import { Link } from 'react-router-dom'
import Reveal from './Reveal'

// the band's light (design fills: #EAE9F4, #794CC9, #6D3FC0 and a radial): pale lavender on the left, a violet glow
// rising from the lower middle and spreading to the right
export const BAND_BG = 'radial-gradient(ellipse 42% 75% at 50% 112%, rgba(121,76,201,.95) 0%, rgba(121,76,201,.55) 40%, rgba(121,76,201,0) 100%), radial-gradient(ellipse 60% 130% at 92% 70%, rgba(121,76,201,.75) 0%, rgba(169,141,221,.55) 45%, rgba(234,233,244,0) 100%)'

// The closing call to action (Figma 396:550): a pale lavender band with a violet glow; the question on the left (with an optional second line), the purple pill on the right with
// its arrow in a deep purple circle. 1520 wide at the design size, 40px corners.
export default function CtaBand({ title, body, label, to }: { title: string; body?: string; label: string; to: string }) {
  return (
    // the box lines up with the footer's content below it: the same side margins (24px, 40px from sm) inside the same
    // 1520 column (1520 - 2 x 40 = 1440)
    <section className="px-6 pb-24 pt-20 sm:px-10 lg:pt-24">
      <Reveal className="relative mx-auto max-w-[1440px] overflow-hidden rounded-[28px] bg-[#eae9f4] lg:rounded-[40px]">
        <div aria-hidden className="absolute inset-0" style={{ backgroundImage: BAND_BG }} />
        <div className="relative flex flex-col gap-7 px-7 py-10 sm:px-12 md:flex-row md:items-center md:justify-between lg:px-[4.2%] lg:py-12">
          <div className="max-w-[760px]">
            <h2 className="!font-sans font-normal leading-tight !tracking-normal !text-black" style={{ fontSize: 'clamp(24px, 2.1vw, 34px)' }}>{title}</h2>
            {body && <p className="mt-3 font-body text-[15px] leading-relaxed text-ink lg:text-[16px]">{body}</p>}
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
