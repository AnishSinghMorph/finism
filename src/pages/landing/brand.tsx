// Brand pieces shared by the landing page and the site footer on every page (kept free of the landing's heavy scenes).
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import Magnetic from '../../components/Magnetic'
import { rich } from '../../components/rich'
import { A as IMG } from './assets'
import { u } from './u'

export const SITEMAP = [
  { h: 'Solutions', links: [['Services', '/solutions/services'], ['Operating Models', '/solutions/operating-models'], ['Who We Help', '/solutions/who-we-help']] },
  { h: 'Why a GCC?', links: [['Why a GCC?', '/why-gcc'], ['Why India?', '/why-gcc/why-india']] },
  { h: 'Why Finism?', links: [['Why Finism?', '/why-finism'], ['Contact us', '/contact']] },
  { h: 'Insights', links: [['Guides', '/insights'], ['FAQ', '/insights/faq'], ['Research and events', '/insights/research']] },
] as const
// the closing call to action as a seal: a gold core with an arrow, ringed by slowly turning type; speeds up on hover
const RING_TEXT = '\u00a0PLAN YOUR GCC RIGHT THE FIRST TIME\u00a0\u00a0\u2022\u00a0'
// core: optional size of the gold centre as a share of the badge (phones); desktop keeps its design-unit size
export function PlanBadge({ core }: { core?: string } = {}) {
  return (
    <Magnetic className="h-full w-full">
      <Link to="/plan-your-gcc" aria-label="Plan Your GCC" className="group relative block h-full w-full">
        <motion.svg viewBox="0 0 140 140" className="absolute inset-0 h-full w-full overflow-visible" animate={rich ? { rotate: 360 } : undefined} transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}>
          <defs><path id="plan-ring" d="M70,70 m-56,0 a56,56 0 1,1 112,0 a56,56 0 1,1 -112,0" /></defs>
          <text className="fill-white/80 font-sans font-bold uppercase transition-[fill] duration-300 group-hover:fill-[#ffd166]" style={{ fontSize: 10.2, letterSpacing: 2.6 }}>
            <textPath href="#plan-ring" textLength={348} lengthAdjust="spacing">{RING_TEXT}</textPath>
          </text>
        </motion.svg>
        <span className="absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#ffd166] shadow-[0_0_0_0_rgba(255,209,102,.5)] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110 group-hover:shadow-[0_0_0_10px_rgba(255,209,102,.12),0_12px_40px_rgba(255,209,102,.45)]" style={{ width: core ?? u(112), height: core ?? u(112) }}>
          <img alt="" src={IMG.arrowDark} className="transition-transform duration-500 group-hover:rotate-45" style={{ width: core ? '34%' : u(38), height: core ? '34%' : u(38) }} />
        </span>
      </Link>
    </Magnetic>
  )
}

export function WordmarkSheen({ src }: { src: string }) {
  return (
    <motion.div aria-hidden className="pointer-events-none absolute inset-0"
      style={{ WebkitMaskImage: `url("${src}")`, maskImage: `url("${src}")`, WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat", WebkitMaskSize: '100% 100%', maskSize: '100% 100%', backgroundImage: 'linear-gradient(105deg, transparent 35%, rgba(255,209,102,.9) 48%, rgba(255,255,255,.95) 50%, rgba(169,141,221,.9) 52%, transparent 65%)', backgroundSize: '300% 100%' }}
      animate={rich ? { backgroundPosition: ['120% 0', '-20% 0'] } : undefined} transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 4.5, ease: [0.45, 0, 0.2, 1] }} />
  )
}
