import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { rich } from './rich'
import heroGrid from '../assets/solutions/hero-grid.svg'

// The dark opening shared by the Solutions pages: black, lit by a purple glow from above (a plain radial gradient, cheap
// to paint), a faint grid, then the purple block that ends in a 40px rounded bottom. Pages put their hero and their
// signature scene inside it.
const ease = [0.22, 1, 0.36, 1] as const

// the block: background and the glow/grid live here (not in the hero), so nothing clips them into a hard edge.
// The glow is a plain radial gradient (the design's blurred 2283px circle, centre far above the page): cheap to paint.
// fade: where the black gives way to purple (Solutions' tall hero needs the design's 70vw; shorter heroes less)
export function DarkBlock({ children, fade = 'max(70vw, 980px)' }: { children: ReactNode; fade?: string }) {
  return (
    <div className="relative overflow-clip rounded-b-[40px] bg-[#241640]">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0" style={{ height: fade, background: 'linear-gradient(180deg, #000 0%, #000 62%, #100a1d 71%, #180f2b 81%, rgba(31,19,56,.84) 88%, rgba(36,22,64,0) 100%)' }} />
      <motion.div aria-hidden className="pointer-events-none absolute left-1/2 rounded-full"
        style={{ width: 'max(170vw, 1400px)', aspectRatio: '1', top: 'calc(max(170vw, 1400px) * -0.71)', x: '-50%', background: 'radial-gradient(closest-side, #5b3899 0%, #5b3899 50%, rgba(91,56,153,.82) 62%, rgba(75,45,128,.45) 78%, rgba(59,31,112,.12) 90%, rgba(59,31,112,0) 100%)' }}
        initial={rich ? { opacity: 0, y: '-8%' } : false} animate={{ opacity: 1, y: '0%' }} transition={{ duration: 1.8, ease }} />
      <motion.img aria-hidden alt="" src={heroGrid} className="pointer-events-none absolute left-1/2 top-[1.8vw] w-[77.5vw] min-w-[700px] max-w-none -translate-x-1/2 [mask-image:radial-gradient(ellipse_62%_75%_at_50%_28%,#000_25%,transparent_78%)]"
        initial={rich ? { opacity: 0 } : false} animate={{ opacity: 0.75 }} transition={{ duration: 1.6, delay: 0.3, ease }} />
      <div className="relative">{children}</div>
    </div>
  )
}


// hero copy for the dark pages: eyebrow, title (words rise in), intro, optional actions
export function DarkHeroText({ eyebrow, title, accent, intro, actions }: { eyebrow?: string; title: string; accent?: string; intro: string; actions?: ReactNode }) {
  const enter = (d: number) => (rich ? { initial: { opacity: 0, y: 26 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1, delay: d, ease } } : {})
  const words = title.split(' ')
  return (
    <section className="relative px-6 pb-20 pt-36 text-center lg:pb-24 lg:pt-[12vw]">
      {eyebrow && <motion.p {...enter(0.15)} className="font-body text-[12px] font-semibold uppercase tracking-[.22em] text-[#b69af0]">{eyebrow}</motion.p>}
      <h1 className="mx-auto mt-4 max-w-[900px] !font-sans font-bold !tracking-normal !text-white" style={{ fontSize: 'clamp(38px, 3.9vw, 72px)', lineHeight: 1.12 }}>
        {words.map((w, i) => <motion.span key={i} className="inline-block" {...enter(0.25 + i * 0.06)}>{w}&nbsp;</motion.span>)}
        {accent && <motion.span className="inline-block bg-clip-text text-transparent" {...enter(0.25 + words.length * 0.06)} style={{ backgroundImage: 'linear-gradient(100deg, #fff 0%, #e3d8ff 22%, #a98ddd 55%, #6d3fc0 100%)' }}>{accent}</motion.span>}
      </h1>
      <motion.p {...enter(0.6)} className="mx-auto mt-6 max-w-[640px] font-body text-[17px] leading-[1.5] text-white/85 lg:text-[clamp(17px,1.05vw,20px)]">{intro}</motion.p>
      {actions && <motion.div {...enter(0.75)} className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">{actions}</motion.div>}
    </section>
  )
}

// the two hero buttons: gold primary, glass secondary
export const GoldLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="group inline-flex h-[54px] items-center gap-2 rounded-full bg-[#ffd166] px-7 font-sans text-[15px] font-bold text-deep transition-transform duration-300 hover:-translate-y-0.5">{children}<span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span></Link>
)
export const GhostLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="inline-flex h-[54px] items-center rounded-full border border-solid border-white/30 px-7 font-sans text-[15px] font-semibold text-white transition-colors duration-300 hover:border-white hover:bg-white/10">{children}</Link>
)
