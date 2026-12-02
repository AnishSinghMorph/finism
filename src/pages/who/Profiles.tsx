import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { rich } from '../../components/rich'
import { segments } from '../../content'
import { Motif } from './Motif'

// The three groups as tall panels side by side (desktop): the open one is wide and dark, the others narrow with their
// name set vertically. In the open panel the risk is struck through and the need writes in beneath it. The panels move
// on by themselves until the visitor hovers or picks one. Phones: the same panels stacked, one open at a time.

const ease = [0.22, 1, 0.36, 1] as const
// the wireframe walkthrough sends the PE operating partner to a Strategy Session; the others: our call
const NEXT = [{ l: 'Take the Readiness Check', to: '/plan-your-gcc/readiness-check' }, { l: 'Book a Strategy Session', to: '/plan-your-gcc/strategy-session' }, { l: 'Book a Strategy Session', to: '/plan-your-gcc/strategy-session' }]

function Body({ i, wide }: { i: number; wide: boolean }) {
  const s = segments[i]
  const [struck, setStruck] = useState(!rich)
  useEffect(() => { if (!rich) return; setStruck(false); const id = setTimeout(() => setStruck(true), 900); return () => clearTimeout(id) }, [i])
  return (
    <motion.div key={i} initial={rich ? { opacity: 0, y: 18 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: wide ? 0.25 : 0, ease }} className="relative">
      <div className={wide ? 'absolute right-0 top-0 w-[34%] max-w-[240px]' : 'mb-5 w-[70%] max-w-[220px]'}><Motif g={i} d={0.3} /></div>
      {wide && <>
        <p className="font-body text-[12px] font-semibold tracking-[.22em] text-[#b69af0]">0{i + 1} <span className="text-white/35">/ 03</span></p>
        <h3 className="mt-2 max-w-[60%] !font-sans font-semibold !tracking-normal !text-white" style={{ fontSize: 'clamp(30px, 3vw, 50px)', lineHeight: 1.05 }}>{s.name}</h3>
      </>}
      <p className={`${wide ? 'mt-8' : 'mt-1'} font-body text-[11px] font-semibold uppercase tracking-[.2em] text-white/45`}>Risk</p>
      <p className={`mt-2 max-w-[30em] font-sans font-medium leading-[1.35] text-white/70 line-through decoration-2 transition-[text-decoration-color] duration-700 ${struck ? 'decoration-[#e8836f]' : 'decoration-transparent'}`} style={{ fontSize: wide ? 'clamp(18px, 1.4vw, 22px)' : '18px' }}>{s.risk}</p>
      <motion.div initial={false} animate={{ opacity: struck ? 1 : 0, y: struck ? 0 : 12 }} transition={{ duration: 0.6, delay: struck && rich ? 0.35 : 0, ease }}>
        <p className="mt-7 font-body text-[11px] font-semibold uppercase tracking-[.2em] text-[#b69af0]">Need</p>
        <p className="mt-2 max-w-[30em] font-sans font-semibold leading-[1.3] text-white" style={{ fontSize: wide ? 'clamp(20px, 1.7vw, 28px)' : '20px' }}>{s.need}</p>
        <Link to={NEXT[i].to} className="group mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-[#ffd166] px-6 font-sans text-[15px] font-bold text-deep">{NEXT[i].l}<span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span></Link>
      </motion.div>
    </motion.div>
  )
}

export default function Profiles() {
  const [a, setA] = useState(0)
  const [hold, setHold] = useState(false)
  useEffect(() => {
    // desktop only: on phones the panels stack, and opening one by itself would move the page under the reader
    if (!rich || hold || !matchMedia('(min-width: 1024px)').matches) return
    const id = setInterval(() => setA((x) => (x + 1) % 3), 8000)
    return () => clearInterval(id)
  }, [hold])

  return (
    <section className="px-5 pb-24 pt-20 sm:px-8 lg:px-[max(2.5rem,calc(50%-47.5rem))] lg:pb-32 lg:pt-28">
      {/* desktop: panels side by side */}
      <div className="hidden h-[min(640px,78svh)] gap-4 lg:flex" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} role="tablist" aria-label="Who we help">
        {segments.map((s, i) => {
          const on = a === i
          return (
            <motion.div key={s.name} role="tab" tabIndex={0} aria-selected={on} onClick={() => setA(i)} onMouseEnter={() => setA(i)} onFocus={() => setA(i)}
              className={`relative cursor-pointer overflow-hidden rounded-[32px] transition-[flex-grow,background-color,box-shadow] duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${on ? 'bg-[#241640] shadow-[0_50px_100px_-50px_rgba(36,22,64,.8)]' : 'border border-solid border-[#3b1f70]/10 bg-white hover:bg-[#f9f7fe]'}`}
              style={{ flexGrow: on ? 3.4 : 1, flexBasis: 0 }}
              initial={rich ? { opacity: 0, y: 30 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -10% 0px' }} transition={{ duration: 0.8, delay: i * 0.1, ease }}>
              {on && <span aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(124,79,214,.45),rgba(124,79,214,0)_70%)]" />}
              <AnimatePresence mode="wait" initial={false}>
                {on ? (
                  <div key="open" className="relative h-full p-10 xl:p-12"><Body i={i} wide /></div>
                ) : (
                  <motion.div key="closed" className="flex h-full flex-col justify-between p-7" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                    <p className="font-body text-[12px] font-semibold tracking-[.22em] text-purple">0{i + 1}</p>
                    <p className="self-start whitespace-nowrap font-sans text-[26px] font-semibold text-deep" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>{s.name}</p>
                    <span className="grid h-11 w-11 place-items-center rounded-full border border-solid border-[#3b1f70]/20 text-deep">+</span>
                  </motion.div>
                )}
              </AnimatePresence>
              {on && rich && !hold && <motion.span aria-hidden key={`bar${a}`} className="absolute inset-x-10 bottom-6 h-[2px] origin-left rounded-full bg-white/30" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 8, ease: 'linear' }} />}
            </motion.div>
          )
        })}
      </div>

      {/* phones and tablets: stacked */}
      <div className="flex flex-col gap-3 lg:hidden">
        {segments.map((s, i) => {
          const on = a === i
          return (
            <div key={s.name} className={`overflow-hidden rounded-[26px] transition-colors duration-500 ${on ? 'bg-[#241640]' : 'border border-solid border-[#3b1f70]/10 bg-white'}`}>
              <button type="button" aria-expanded={on} onClick={() => { setA(i); setHold(true) }} className="flex w-full items-center gap-4 px-6 py-5 text-left">
                <span className={`font-body text-[12px] font-semibold tracking-[.2em] ${on ? 'text-[#b69af0]' : 'text-purple'}`}>0{i + 1}</span>
                <span className={`flex-1 font-sans text-[20px] font-semibold ${on ? 'text-white' : 'text-deep'}`}>{s.name}</span>
                <span aria-hidden className={`grid h-9 w-9 place-items-center rounded-full border border-solid transition-transform duration-500 ${on ? 'rotate-45 border-white/30 text-white' : 'border-[#3b1f70]/20 text-deep'}`}>+</span>
              </button>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div key="b" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.5, ease }} className="overflow-hidden">
                    <div className="px-6 pb-7"><Body i={i} wide={false} /></div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </section>
  )
}
