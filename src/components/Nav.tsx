import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import Logo from './Logo'
import logoNav from '../assets/landing/logo-nav.svg'
import { cta, nav } from '../routes'

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const { pathname } = useLocation()
  const home = pathname === '/'
  const light = home && !scrolled // landing: transparent over the black hero, white type, gold button

  useEffect(() => setMenu(false), [pathname])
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
        className={`mx-auto flex ${light ? 'max-w-none px-0 md:max-w-[79.17vw]' : 'max-w-6xl px-6'} items-center justify-between rounded-full border py-3 transition-[colors,max-width,padding] duration-300 ${
          scrolled ? 'border-hairline bg-white/80 shadow-[0_8px_30px_-12px_rgba(59,31,112,.25)] backdrop-blur-xl' : 'border-transparent bg-transparent'
        }`}
        aria-label="Primary"
      >
        <Link to="/" className="text-2xl" aria-label="Finism home">{light ? <img src={logoNav} alt="Finism" className="h-auto w-[max(96px,6.15vw)]" /> : <Logo reverse={light} />}</Link>
        <ul className="hidden items-center gap-1 md:flex">
          {nav.map((item) => (
            <li key={item.label} className="relative">
              <NavLink
                to={item.to}
                className={({ isActive }) => `relative flex items-center rounded-full px-4 py-2 text-sm transition-colors ${light ? 'text-white hover:text-[#9b74e3]' : `hover:text-purple ${isActive ? 'text-purple' : 'text-ink'}`}`}
              >
                {home && <span aria-hidden className="mr-[0.45em] size-[0.36em] shrink-0 rounded-full bg-gradient-to-br from-[#a98ddd] to-[#6d3fc0]" />}
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="hidden md:block">
            <Link to={cta.to} className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-medium sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm ${home ? 'bg-cta font-bold text-deep' : 'bg-purple text-white'}`}>
              {cta.label} <span aria-hidden>↗</span>
            </Link>
          </motion.div>
          <button aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)} className="grid h-10 w-10 place-items-center rounded-full border border-hairline bg-white md:hidden">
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
            className="no-scrollbar fixed inset-0 -z-10 overflow-y-auto overflow-x-hidden overscroll-contain bg-[#160d29] md:hidden"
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
                  <a href="mailto:contact@finismsolutions.com" className="underline-offset-4 hover:underline">contact@finismsolutions.com</a>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
