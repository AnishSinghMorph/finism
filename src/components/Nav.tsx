import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import Logo from './Logo'
import logoNav from '../assets/landing/logo-nav.svg'
import { cta, nav } from '../routes'
import { openContact } from './web3forms'

// inner pages that open on the dark hero (see components/DarkHero)
export const DARK_PAGES = ['/solutions/services', '/solutions/operating-models', '/solutions/who-we-help', '/insights', '/insights/faq', '/insights/research', '/plan-your-gcc', '/plan-your-gcc/readiness-check', '/plan-your-gcc/business-case', '/plan-your-gcc/strategy-session', '/why-finism', '/why-gcc/why-india']

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const [drop, setDrop] = useState<string | null>(null) // open desktop dropdown
  const closeT = useRef<number>(0)
  const openDrop = (l: string | null) => { clearTimeout(closeT.current); setDrop(l) }
  const closeDrop = () => { clearTimeout(closeT.current); closeT.current = window.setTimeout(() => setDrop(null), 140) }
  const { pathname } = useLocation()
  const home = pathname === '/'
  // pages that open on a black hero: transparent nav, white type, gold button
  const dark = home || DARK_PAGES.includes(pathname) || pathname.startsWith('/insights/guides/')
  const light = dark && !scrolled

  useEffect(() => { setMenu(false); setDrop(null) }, [pathname])
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && setDrop(null); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [])
  useEffect(() => { document.documentElement.style.overflow = menu ? 'hidden' : ''; return () => { document.documentElement.style.overflow = '' } }, [menu])

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4">
      <motion.nav
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className={`mx-auto flex ${light ? 'max-w-none px-0 lg:max-w-[79.17vw]' : 'max-w-6xl px-6'} items-center justify-between rounded-full border py-3 transition-[colors,max-width,padding] duration-300 ${
          scrolled ? 'border-hairline bg-white/80 shadow-[0_8px_30px_-12px_rgba(59,31,112,.25)] backdrop-blur-xl' : 'border-transparent bg-transparent'
        }`}
        aria-label="Primary"
      >
        <Link to="/" className="text-2xl" aria-label="Finism home">{light ? <img src={logoNav} alt="Finism" className="h-auto w-[max(96px,6.15vw)]" /> : <Logo reverse={light} />}</Link>
        <ul className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => {
            const open = drop === item.label, kids = item.children
            // a section's tab stays selected on any of its pages (Operating Models lights Solutions)
            const inSection = pathname === item.to || pathname.startsWith(item.to + '/') || !!kids?.some((c) => pathname === c.to || pathname.startsWith(c.to + '/'))
            return (
            <li key={item.label} className="relative"
              onMouseEnter={() => kids && openDrop(item.label)} onMouseLeave={() => kids && closeDrop()}
              onFocus={() => kids && openDrop(item.label)} onBlur={(e) => kids && !e.currentTarget.contains(e.relatedTarget as Node) && closeDrop()}>
              <NavLink
                to={item.to} aria-haspopup={kids ? 'true' : undefined} aria-expanded={kids ? open : undefined}
                className={() => `relative flex items-center rounded-full px-4 py-2 text-sm transition-colors ${light ? (inSection ? 'border border-solid border-white/40 bg-[rgba(109,63,192,.4)] font-semibold text-[#ffd166] backdrop-blur-[8px]' : `border border-transparent ${open ? 'text-[#9b74e3]' : 'text-white'} hover:text-[#9b74e3]`) : `hover:text-purple ${inSection || open ? 'text-purple' : 'text-ink'}`}`}
              >
                {dark && <span aria-hidden className="mr-[0.45em] size-[0.36em] shrink-0 rounded-full bg-gradient-to-br from-[#a98ddd] to-[#6d3fc0]" />}
                {item.label}
              </NavLink>
              <AnimatePresence>
                {kids && open && (
                  <motion.div key="drop" className="absolute left-1/2 top-full z-50 pt-3"
                    initial={{ opacity: 0, y: 8, x: '-50%', scale: 0.97 }} animate={{ opacity: 1, y: 0, x: '-50%', scale: 1 }} exit={{ opacity: 0, y: 6, x: '-50%', scale: 0.98 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} style={{ transformOrigin: '50% 0' }}>
                    {/* notch */}
                    <span aria-hidden className="absolute left-1/2 top-[7px] h-3 w-3 -translate-x-1/2 rotate-45 rounded-[3px] border-l border-t border-white/60 bg-white" />
                    <div className="relative w-[268px] overflow-hidden rounded-[22px] border border-white/60 bg-white p-2 shadow-[0_24px_60px_-18px_rgba(36,22,64,.45),0_2px_8px_rgba(36,22,64,.08)]">
                      <div aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full" style={{ background: 'radial-gradient(circle closest-side, rgba(169,141,221,.35), transparent)' }} />
                      <p className="relative px-3 pb-1.5 pt-2 font-body text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a98ddd]">{item.label}</p>
                      <ul className="relative">
                        {kids.map((c, ci) => (
                          <motion.li key={c.to} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 + ci * 0.05, duration: 0.3 }}>
                            <NavLink to={c.to} end onClick={() => setDrop(null)}
                              className={({ isActive }) => `group/i flex items-center gap-3 rounded-[14px] px-3 py-2.5 font-sans text-[15px] font-medium transition-colors duration-200 hover:bg-[#f1ecfb] focus-visible:bg-[#f1ecfb] focus-visible:outline-none ${isActive ? 'text-purple' : 'text-ink'}`}>
                              <span className="tabular-nums font-body text-[11px] font-semibold text-[#e0b54a]">0{ci + 1}</span>
                              <span className="flex-1">{c.label}</span>
                              <span aria-hidden className="grid h-7 w-7 place-items-center rounded-full bg-[#241640] text-[13px] text-white opacity-0 transition-all duration-300 -translate-x-1 group-hover/i:translate-x-0 group-hover/i:opacity-100 group-focus-visible/i:translate-x-0 group-focus-visible/i:opacity-100">↗</span>
                            </NavLink>
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
            )
          })}
        </ul>
        <div className="flex items-center gap-2">
          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="hidden lg:block">
            <Link to={cta.to} className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-medium sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm ${dark ? 'bg-cta font-bold text-deep' : 'bg-purple text-white'}`}>
              {cta.label} <span aria-hidden>↗</span>
            </Link>
          </motion.div>
          <button aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)} className="grid h-10 w-10 place-items-center rounded-full border border-hairline bg-white lg:hidden">
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-0.5 w-5 rounded bg-deep transition-all duration-300 ${menu ? 'top-1/2 rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 h-0.5 w-5 rounded bg-deep transition-all duration-300 ${menu ? 'top-1/2 -rotate-45' : 'bottom-0'}`} />
            </span>
          </button>
        </div>
      </motion.nav>
      <AnimatePresence>
        {menu && (
          <motion.div
            key="menu"
            initial={{ clipPath: 'circle(0% at calc(100% - 36px) 36px)' }} animate={{ clipPath: 'circle(150% at calc(100% - 36px) 36px)' }} exit={{ clipPath: 'circle(0% at calc(100% - 36px) 36px)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="no-scrollbar fixed inset-0 -z-10 overflow-y-auto overflow-x-hidden overscroll-contain bg-[#160d29] lg:hidden"
          >
            {/* glows: clipped in their own layer so they can never widen (and sideways-scroll) the menu */}
            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <div aria-hidden className="pointer-events-none absolute -left-1/3 top-[-10%] h-[90vw] w-[90vw] rounded-full" style={{ background: 'radial-gradient(circle closest-side, rgba(109,63,192,.5), rgba(109,63,192,0))', filter: 'blur(30px)' }} />
            <div aria-hidden className="pointer-events-none absolute -right-1/4 bottom-[-5%] h-[80vw] w-[80vw] rounded-full" style={{ background: 'radial-gradient(circle closest-side, rgba(255,209,102,.14), rgba(255,209,102,0))', filter: 'blur(30px)' }} />
            <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[.07]" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '34px 34px', WebkitMaskImage: 'radial-gradient(ellipse 80% 60% at 50% 40%, #000, transparent)', maskImage: 'radial-gradient(ellipse 80% 60% at 50% 40%, #000, transparent)' }} />
            </div>
            <div aria-hidden className="pointer-events-none sticky top-0 z-10 -mb-[88px] h-[88px]" style={{ background: 'linear-gradient(#160d29 62%, rgba(22,13,41,0))' }} />
            <div className="relative flex min-h-[100dvh] flex-col px-6 pb-[max(20px,env(safe-area-inset-bottom))] pt-[84px]">
              {nav.map((g, gi) => (
                <motion.div key={g.label} className="border-b border-white/10 py-2.5"
                  initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.25 + gi * 0.07, ease: [0.22, 1, 0.36, 1] }}>
                  <p className="flex items-center gap-2 font-body text-[10px] font-medium uppercase tracking-[0.22em] text-[#a98ddd]"><span className="tabular-nums text-[#ffd166]">0{gi + 1}</span>{g.label}</p>
                  <ul className="mt-1">
                    {(g.children ?? [{ label: g.label, to: g.to }]).map((c) => (
                      <li key={c.to}>
                        <Link to={c.to} className="group flex items-center justify-between py-[3px] font-sans text-[clamp(18px,5vw,22px)] font-medium leading-tight text-white">
                          <span className="transition-colors group-active:text-[#ffd166]">{c.label}</span>
                          <span aria-hidden className="text-lg text-white/40 transition-transform group-active:translate-x-1">→</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
              <motion.div className="mt-auto pt-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}>
                <Link to={cta.to} className="flex h-[52px] items-center justify-center gap-2 rounded-full bg-[#ffd166] font-body text-[16px] font-semibold text-[#241640]">{cta.label} <span aria-hidden>↗</span></Link>
                <div className="mt-3 flex items-center justify-between font-body text-[11.5px] text-white/55">
                  <span>Made to build. Made to last.</span>
                  <a href="mailto:contact@finismsolutions.com" onClick={openContact} className="underline-offset-4 hover:underline">contact@finismsolutions.com</a>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
