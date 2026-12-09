import { useEffect, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { rich } from './rich'

// sparks that drift down into the open head: [where they start, sideways from centre (x 3px), delay s, duration s, colour]
const SPARKS: [number, number, number, string][] = [
  [-28, 0, 4.2, '#cdb8ff'], [-12, 1.3, 3.6, '#ffd166'], [6, 0.6, 4.6, '#cdb8ff'], [20, 2.1, 3.9, '#2cc7c2'],
  [32, 0.9, 4.4, '#cdb8ff'], [-20, 2.8, 4.1, '#2cc7c2'], [12, 3.4, 3.7, '#ffd166'], [-4, 1.9, 4.8, '#e3d8ff'],
]
const ease = [0.22, 1, 0.36, 1] as const

// The Insights pages' opening (inside the Solutions pages' dark purple DarkBlock): the heading centred, and an open
// head (each page its own illustration) rising from the bottom edge. The head floats a little, a glow breathes above it and sparks drift down into it.
// questions that pop around the top of the head: [left %, top %, size px, delay s, colour]
const POPS: [number, number, number, number, string][] = [
  [8, 22, 22, 0, '#cdb8ff'], [86, 14, 18, 1.2, '#ffd166'], [30, 4, 16, 2.1, '#a98ddd'], [70, 30, 24, 0.6, '#cdb8ff'], [52, -2, 20, 2.8, '#2cc7c2'], [18, 36, 14, 1.7, '#e3d8ff'],
]

// layers: the illustration cut in two at the head's rim (`cut`, a fraction of its height; each image is clipped to its
// side, so one drawing can serve as both): `top` (what spills out)
// sways on its own over `base` (the head). pops: little question marks keep popping up around it.
type Layers = { top: string; base: string; cut: number }
// every illustrated banner: one height on every page (shorter than the screen), and the picture fills the room under
// the paragraph by HEIGHT (its width follows from its own proportions), with the same gap above and below it, so all
// read the same size whatever their shape. (A very wide one stops at the banner's width.)
// Phones: no set height (a wide picture would leave an empty band above it); the banner is as tall as its words and
// its picture, the picture as wide as the screen (a tall one stops at about half the screen's height).
export const BANNER_H = 'sm:h-[clamp(520px,min(41vw,74svh),900px)]'
// full: a page whose opening takes the whole screen (the picture grows with it)
export const ART_W = '' // kept so pages can still pass it; the size comes from the height now
// art: any other illustration (its own layers and motion), with its wrapper's width classes and its width / height
// ratio (of the part that must stay clear of the heading); no sparks. flush: it runs off the foot (no gap under it)
type Art = { node: ReactNode; className: string; ratio: number; flush?: boolean; max?: number; still?: boolean } // still: fades in where it rests, without rising (a picture cut by the banner's foot, like the globe, would seem to grow as it rose) // max: widest it may be, as a share of the banner (cqw)
export default function HeadHero({ title, intro, img, imgW = 734, imgH = 1485, layers, art, pops = false, pad = 'pt-28 lg:pt-[max(7rem,6.6vw)]', full = false, overlapCopy = false }: { title: ReactNode; intro: string; img?: string; imgW?: number; imgH?: number; layers?: Layers; art?: Art; pops?: boolean; pad?: string; full?: boolean; overlapCopy?: boolean }) {
  // the head rises in once its picture has loaded; the sparks and pops start only after that, so nothing appears
  // before the head does
  const [loaded, setLoaded] = useState(false)
  const [live, setLive] = useState(false)
  useEffect(() => { if (!loaded) return; const t = setTimeout(() => setLive(true), 1300); return () => clearTimeout(t) }, [loaded])
  const onLoad = () => setLoaded(true)
  useEffect(() => { const t = setTimeout(() => setLoaded(true), art ? 50 : 2500); return () => clearTimeout(t) }, [art]) // never wait longer than this (inline art is ready at once)
  const fig = img || layers || art
  const ratio = art ? art.ratio : imgW / imgH
  const enter = (d: number) => (rich ? { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease } } : {})
  return (
    // every banner with a picture is the same height on every page, never more than about three quarters of the
    // screen; the picture fits the room left under the heading (a size container), with a small gap under it (the heads
    // and the globe sit on the foot)
    <section className={`relative overflow-hidden px-6 text-center ${fig ? `flex flex-col ${full ? 'sm:h-svh sm:min-h-[560px]' : BANNER_H}` : 'pb-24 lg:pb-[7vw]'}`}>
      {/* as the design: the purple deepens to near black at the foot and in the lower corners */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(12,7,22,0)_35%,rgba(12,7,22,.55)_75%,rgba(10,6,18,.92)_100%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_90%_at_50%_30%,rgba(12,7,22,0)_55%,rgba(10,6,18,.6)_100%)]" />
      <div className={`relative z-10 shrink-0 ${pad}`}>
        <motion.h1 {...enter(0.15)} className="!font-sans font-bold !tracking-normal !text-white" style={{ fontSize: 'clamp(34px, 3.906vw, 75px)', lineHeight: 1.1 }}>
          {title}
        </motion.h1>
        <motion.p {...enter(0.35)} className="mx-auto mt-[max(12px,0.8vw)] max-w-[684px] font-body text-[17px] text-white lg:text-[clamp(17px,1.042vw,20px)]">{intro}</motion.p>
      </div>
      {fig && (<div className={`flex min-h-0 flex-1 items-end justify-center ${overlapCopy ? '-mt-20 sm:-mt-[clamp(52px,6vw,96px)] [mask-image:linear-gradient(to_bottom,transparent,rgba(0,0,0,.25)_22%,black_42%)]' : ''} pt-7 sm:pt-[clamp(14px,1.6vw,28px)] sm:[container-type:size] ${art ? (art.flush ? '' : 'pb-7 sm:pb-[clamp(12px,1.2vw,24px)]') : ''}`}>
      {/* the head, rising from the bottom edge */}
      <motion.div className="relative w-[var(--wm)] shrink-0 sm:w-[var(--wd)]" style={{ '--wd': art?.flush ? `calc(100cqh * ${ratio})` : `min(calc(100cqh * ${ratio}), ${art?.max ?? 94}cqw)`, '--wm': `min(calc(100vw - 32px), calc(${overlapCopy ? 'min(44svh, 66vw)' : '50svh'} * ${ratio}))` } as React.CSSProperties}
        initial={rich ? { opacity: 0, y: art?.still ? 0 : 60 } : false} animate={!rich || loaded ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 1.2, delay: 0.1, ease }}>
        {/* a glow breathing above the open head */}
        {!art && <div aria-hidden className={`absolute left-[-30%] right-[-30%] top-[-6%] aspect-square rounded-full bg-[radial-gradient(closest-side,rgba(169,141,221,.35),rgba(109,63,192,.15)_55%,rgba(109,63,192,0))] ${rich ? 'brain-breathe' : ''}`} />}
        <div className={`relative ${rich && !art ? 'head-float' : ''}`}>
          {art ? art.node : layers ? (
            <>
              <img src={layers.base} alt="" width={imgW} height={imgH} decoding="async" onLoad={onLoad} className="relative block w-full" style={{ clipPath: `inset(${layers.cut * 100}% 0 0 0)` }} />
              <img src={layers.top} alt="" width={imgW} height={imgH} decoding="async" className={`absolute inset-0 block w-full ${rich ? 'marks-sway' : ''}`} style={{ transformOrigin: `50% ${layers.cut * 100}%`, clipPath: `inset(0 0 ${100 - layers.cut * 100}% 0)` }} />
            </>
          ) : <img src={img} alt="" width={imgW} height={imgH} decoding="async" onLoad={onLoad} className="relative block w-full" />}
          {rich && live && pops && POPS.map(([x, y, sz, d, c], i) => (
            <span key={i} aria-hidden className="q-pop absolute font-sans font-extrabold leading-none" style={{ left: `${x}%`, top: `${y}%`, fontSize: sz, color: c, animationDelay: `${d}s`, textShadow: `0 0 12px ${c}66` }}>?</span>
          ))}
        </div>
        {/* sparks falling into the open head: ideas going in */}
        {rich && live && !art && SPARKS.map(([x, d, t, c], i) => (
          <span key={i} aria-hidden className="spark absolute left-1/2 h-1.5 w-1.5 rounded-full" style={{ top: '38%', '--dx': `${x * 3}px`, background: c, boxShadow: `0 0 8px 2px ${c}`, animationDelay: `${d}s`, animationDuration: `${t}s` } as React.CSSProperties} />
        ))}
      </motion.div>
      </div>)}
    </section>
  )
}

// a heading's last word in the light lavender gradient (reads on the dark purple)
export const Glow = ({ children }: { children: ReactNode }) => <span className="bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(180deg, #e3d8ff 0%, #b69af0 60%, #8f6fd8 100%)' }}>{children}</span>
