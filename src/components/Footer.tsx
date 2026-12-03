import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { rich } from './rich'
import { A as IMG } from '../pages/landing/assets'
import { PlanBadge, SITEMAP, WordmarkSheen } from '../pages/landing/brand'
import { openContact } from './web3forms'

// The landing page's closing block + footer, in normal flow, for every other page: the gradient question with the three
// CTAs and the rotating seal, the site map, the wordmark (the travelling dot docks on its dot) and the legal line.
const rise = { initial: rich ? { opacity: 0, y: 24 } : false, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '0px 0px -8% 0px' }, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } } as const
const CTAS = [
  ['/plan-your-gcc/readiness-check', 'Readiness Check', 'bg-[#ffd166] text-ink', IMG.arrowDark],
  ['/plan-your-gcc/business-case', 'Business Case', 'border border-solid border-white/70 text-white hover:bg-white/10', IMG.arrowWhite],
  ['/plan-your-gcc/strategy-session', 'Strategy Session', 'border border-solid border-white/70 text-white hover:bg-white/10', IMG.arrowWhite],
] as const

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <motion.div className="absolute rounded-full" style={{ left: '-15%', top: '-20%', width: 'max(70vw, 600px)', aspectRatio: '1', background: 'radial-gradient(circle closest-side, rgba(109,63,192,.45), rgba(109,63,192,0))' }} animate={rich ? { x: [0, 40, 0], y: [0, 24, 0] } : undefined} transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div className="absolute rounded-full" style={{ right: '-20%', bottom: '-30%', width: 'max(60vw, 520px)', aspectRatio: '1', background: 'radial-gradient(circle closest-side, rgba(169,141,221,.22), rgba(169,141,221,0))' }} animate={rich ? { x: [0, -30, 0], y: [0, -18, 0] } : undefined} transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div className="absolute rounded-full" style={{ right: '8%', top: '20%', width: 'max(30vw, 300px)', aspectRatio: '1', background: 'radial-gradient(circle closest-side, rgba(255,209,102,.12), rgba(255,209,102,0))' }} animate={rich ? { x: [0, -20, 0] } : undefined} transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }} />
      </div>

      <div className="relative mx-auto max-w-[1520px] px-6 pb-8 pt-16 sm:px-10 lg:pt-24">
        {/* closing question, CTAs, seal */}
        <div className="flex items-start justify-between gap-8">
          <div className="min-w-0">
            <motion.h2 {...rise} className="!font-sans font-medium !tracking-normal leading-[1.15]" style={{ fontSize: 'clamp(28px, 3.4vw, 50px)' }}>
              <span className="bg-clip-text !text-transparent" style={{ backgroundImage: 'linear-gradient(90deg, #f9f8f5 0%, #f9f8f5 45%, #cdb8ff 80%, #ffd166 100%)' }}>Ready to build a centre that <br className="hidden sm:block" />keeps delivering?</span>
            </motion.h2>
            <motion.div {...rise} className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {CTAS.map(([to, l, c, a]) => (
                <Link key={l} to={to} className={`flex h-12 items-center justify-center gap-2 rounded-full px-7 font-body text-[15px] font-semibold transition-colors ${c}`}>{l}<img alt="" src={a} className="h-4 w-4" /></Link>
              ))}
            </motion.div>
          </div>
          <motion.div {...rise} className="hidden h-[clamp(140px,12vw,210px)] w-[clamp(140px,12vw,210px)] shrink-0 md:block"><PlanBadge core="40%" /></motion.div>
        </div>

        <div className="mt-14 h-px bg-white/15 lg:mt-20" />

        {/* site map + wordmark */}
        <div className="mt-12 flex flex-col gap-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:gap-x-16">
            {SITEMAP.map((col) => (
              <div key={col.h}>
                <p className="whitespace-nowrap font-sans text-[15px] font-medium uppercase text-muted lg:text-[17px]">{col.h}</p>
                <div className="mt-4 flex flex-col gap-3">
                  {col.links.map(([l, to]) => <Link key={l} to={to} className="whitespace-nowrap font-body text-[15px] font-medium text-white transition-colors hover:text-[#ffd166]">{l}</Link>)}
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between gap-6 lg:flex-col lg:items-end">
            <div>
              <div className="relative w-[min(46vw,220px)]">
                <img alt="Finism" src={IMG.logoBig} className="w-full" />
                <WordmarkSheen src={IMG.logoBig} />
                {/* the orb already sits in the logo on inner pages (no travelling orb here): the landing page's glossy ball */}
                <div aria-hidden className="bead pointer-events-none absolute" style={{ left: 0, top: '74%', width: '6.84%', aspectRatio: '1' }} />
              </div>
              <p className="mt-3 font-body text-[15px] leading-snug text-[#d4d4d4] lg:text-right lg:text-[18px]">Made to build. <br className="lg:hidden" />Made to last.</p>
            </div>
            <div className="h-[min(27vw,112px)] w-[min(27vw,112px)] shrink-0 md:hidden"><PlanBadge core="40%" /></div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-1.5 border-t border-white/15 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <a href="mailto:contact@finismsolutions.com" onClick={openContact} className="font-body text-[13px] text-white/85 underline-offset-4 hover:text-[#ffd166] hover:underline">contact@finismsolutions.com</a>
          <p className="font-body text-[12px] text-[#d4d4d4]/70">© 2026 Finism Solutions Pvt Ltd</p>
        </div>
      </div>
    </footer>
  )
}
