import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { rich } from '../../components/rich'
import { loaded } from '../../components/shimmer'
import { photos } from '../../components/Photo'
import { matrix, stages } from '../../content'
import consultingImg from '../../assets/landing/journey-photo.jpg'

// The wireframe's capability table ("Six capabilities run across all three stages"), the page's finale and the only
// place the six capabilities are spelled out stage by stage. Desktop: the full table; it fills in stage order (each
// column after the one before, like the path above), and pointing at any cell lights its row and stage. Phones: one
// stage at a time behind a three-way switch, the same six rows.

const ease = [0.22, 1, 0.36, 1] as const
const thumb = (k?: keyof typeof photos) => (k ? `https://images.unsplash.com/photo-${photos[k].id}?auto=format&fit=crop&w=160&h=160&q=60` : consultingImg)
const PHOTO: (keyof typeof photos | undefined)[] = ['team', 'workspace', 'servers', 'operations', undefined, 'towers'] // matrix row order
const short = ['Strategy', 'Setup', 'Operations'] // first word of each stage title, for the phone switch

function Thumb({ r, className = '' }: { r: number; className?: string }) {
  return <img alt="" src={thumb(PHOTO[r])} loading="lazy" decoding="async" onLoad={loaded} className={`shimmer shrink-0 rounded-full object-cover ring-2 ring-white ${className}`} />
}

function Heading() {
  return (
    <motion.div initial={rich ? { opacity: 0, y: 24 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -10% 0px' }} transition={{ duration: 0.9, ease }}>
      <h2 className="max-w-[16em] !font-sans font-medium !tracking-normal text-deep" style={{ fontSize: 'clamp(30px, 3.2vw, 52px)', lineHeight: 1.1 }}>
        Six capabilities run across <span className="text-purple">all three stages</span>
      </h2>
    </motion.div>
  )
}

function DesktopTable() {
  const [hov, setHov] = useState<{ r: number; c: number } | null>(null)
  const v = { once: true, margin: '0px 0px -15% 0px' } as const
  const tint = (r: number, c: number) => {
    if (!hov) return ''
    if (hov.r === r && hov.c === c) return 'bg-[#e9e1fa]'
    if (hov.r === r || hov.c === c) return 'bg-[#f5f1fd]'
    return ''
  }
  return (
    <motion.div className="mt-12 hidden overflow-hidden rounded-[32px] border border-solid border-[#3b1f70]/8 bg-white shadow-[0_40px_90px_-50px_rgba(59,31,112,.45)] lg:block"
      initial={rich ? { opacity: 0, y: 40 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={v} transition={{ duration: 1, ease }}
      onMouseLeave={() => setHov(null)}>
      <div className="grid grid-cols-[1.15fr_1fr_1fr_1fr]">
        {/* header: the three stages, numbered like the path above; each bar fills as its column arrives */}
        <div className="flex items-end px-8 pb-5 pt-8 font-sans text-[15px] font-semibold uppercase tracking-[.14em] text-muted">Capability</div>
        {stages.map((st, c) => (
          <div key={st.n} className={`relative px-6 pb-5 pt-8 transition-colors duration-300 ${hov?.c === c ? 'bg-[#f5f1fd]' : ''}`}>
            <span className="font-body text-[12px] font-semibold tracking-[.2em] text-purple">0{c + 1}</span>
            <p className="mt-1 font-sans text-[clamp(17px,1.25vw,22px)] font-semibold leading-tight text-ink">{st.title}</p>
            <span aria-hidden className="absolute inset-x-6 bottom-0 h-[3px] overflow-hidden rounded-full bg-[#3b1f70]/8">
              <motion.span className="block h-full origin-left rounded-full bg-gradient-to-r from-[#6d3fc0] to-[#a98ddd]" initial={rich ? { scaleX: 0 } : false} whileInView={{ scaleX: 1 }} viewport={v} transition={{ duration: 0.9, delay: 0.35 + c * 0.45, ease }} />
            </span>
          </div>
        ))}

        {matrix.map(([name, ...cells], r) => (
          <div key={name} className="contents">
            <motion.div className={`flex items-center gap-4 border-t border-solid border-[#3b1f70]/8 px-8 py-5 transition-colors duration-300 ${hov?.r === r ? 'bg-[#f5f1fd]' : ''}`}
              initial={rich ? { opacity: 0, x: -16 } : false} whileInView={{ opacity: 1, x: 0 }} viewport={v} transition={{ duration: 0.6, delay: 0.2 + r * 0.06, ease }}>
              <Thumb r={r} className="h-11 w-11" />
              <span className="font-sans text-[clamp(16px,1.15vw,20px)] font-semibold text-deep">{name}</span>
            </motion.div>
            {cells.map((t, c) => (
              <motion.div key={c} onMouseEnter={() => setHov({ r, c })}
                className={`flex items-center border-l border-t border-solid border-[#3b1f70]/8 px-6 py-5 font-body text-[clamp(14px,1vw,17px)] leading-snug text-ink/85 transition-colors duration-300 ${tint(r, c)}`}
                initial={rich ? { opacity: 0, y: 10 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={v} transition={{ duration: 0.5, delay: 0.55 + c * 0.45 + r * 0.05, ease }}>
                {t}
              </motion.div>
            ))}
          </div>
        ))}
      </div>
    </motion.div>
  )
}

function PhoneTable() {
  const [c, setC] = useState(0)
  return (
    <div className="mt-8 lg:hidden">
      <div role="tablist" aria-label="Stage" className="relative grid grid-cols-3 rounded-full bg-white p-1 shadow-[0_10px_30px_-18px_rgba(59,31,112,.5)]">
        {short.map((l, i) => (
          <button key={l} role="tab" aria-selected={c === i} onClick={() => setC(i)} className="relative z-10 h-11 rounded-full font-sans text-[14px] font-semibold">
            {c === i && <motion.span layoutId="stage-pill" className="absolute inset-0 -z-10 rounded-full bg-deep" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <span className={`transition-colors duration-300 ${c === i ? 'text-white' : 'text-deep'}`}><span className="mr-1 text-[11px] opacity-60">0{i + 1}</span>{l}</span>
          </button>
        ))}
      </div>
      <p className="mt-4 px-1 font-sans text-[17px] font-semibold text-ink">{stages[c].title}</p>
      <ul className="mt-3 overflow-hidden rounded-[24px] bg-white shadow-[0_30px_60px_-40px_rgba(59,31,112,.5)]">
        {matrix.map(([name, ...cells], r) => (
          <li key={name} className="flex items-center gap-3 border-t border-solid border-[#3b1f70]/8 px-4 py-3.5 first:border-t-0">
            <Thumb r={r} className="h-10 w-10" />
            <div className="min-w-0">
              <p className="font-body text-[11px] font-semibold uppercase tracking-[.12em] text-purple">{name}</p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p key={c} className="mt-0.5 font-body text-[15px] leading-snug text-ink/85"
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25, delay: r * 0.03, ease }}>
                  {cells[c]}
                </motion.p>
              </AnimatePresence>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Matrix() {
  return (
    <section className="bg-pale px-5 pb-28 pt-24 sm:px-8 lg:px-[max(2.5rem,calc(50%-47.5rem))] lg:pb-36 lg:pt-32">
      <Heading />
      <DesktopTable />
      <PhoneTable />
    </section>
  )
}
