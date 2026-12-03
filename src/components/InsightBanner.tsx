import { motion } from 'motion/react'
import { rich } from './rich'

// The Insights banners (Figma 265:439, 273:484, 273:492): a full-bleed photograph with a tint, the faint grid, and a
// centred two-line title whose last word is the design's gradient word (an SVG, sized in em so it scales with the type).
const ease = [0.22, 1, 0.36, 1] as const

type Props = {
  img: string
  pos: string // object-position: which part of the 1920 x 1080 photograph the 1920 x 424 banner shows
  tint?: string // a layer over the photograph
  grid: string
  line1: string
  line2?: string
  word?: { src: string; alt: string; w: number; h: number; drop?: number } // the gradient word, design px at 75px type; drop = its descender
  accent?: string // or the last words as gradient text
  still?: boolean // no entrance animation
  className?: string // extra classes on the banner (e.g. rounded corners)
  intro: string
  dark?: boolean
}

export default function InsightBanner({ img, pos, tint, grid, line1, line2, word, accent, intro, dark = true, still = false, className = '' }: Props) {
  const enter = (d: number) => (rich && !still ? { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease } } : {})
  const ink = dark ? '!text-white' : '!text-black'
  return (
    <section className={`relative mb-16 flex min-h-[460px] lg:mb-24 items-center justify-center overflow-hidden px-6 pb-14 pt-32 text-center lg:min-h-[max(22.083vw,520px)] lg:pb-[3vw] lg:pt-[max(7rem,5.5vw)] ${className}`}>
      <img alt="" src={img} decoding="async" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos }} />
      {tint && <div aria-hidden className="absolute inset-0" style={{ background: tint }} />}
      <img aria-hidden alt="" src={grid} className="pointer-events-none absolute left-1/2 top-1/2 w-[77.5vw] min-w-[700px] max-w-none -translate-x-1/2 -translate-y-1/2" />
      <div className="relative">
        <motion.h1 {...enter(0.15)} className={`!font-sans font-bold !tracking-normal ${ink}`} style={{ fontSize: 'clamp(30px, 3.906vw, 75px)', lineHeight: 1.36 }}>
          {line1}<br />
          {line2 && <>{line2} </>}
          {accent && <span className="bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(100deg, #f3eeff 0%, #cdb8ff 45%, #a98ddd 100%)' }}>{accent}</span>}
          {word && <img src={word.src} alt={word.alt} className="inline-block" style={{ width: `${word.w / 75}em`, height: `${word.h / 75}em`, verticalAlign: `-${(word.drop ?? 0) / 75}em` }} />}
        </motion.h1>
        <motion.p {...enter(0.35)} className={`mx-auto mt-[max(16px,1.6vw)] max-w-[684px] font-body text-[17px] lg:text-[clamp(17px,1.042vw,20px)] ${dark ? 'text-white' : 'text-black'}`}>{intro}</motion.p>
      </div>
    </section>
  )
}
