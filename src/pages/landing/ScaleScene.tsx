// ENTERPRISE-GRADE DELIVERY, SIZED TO YOUR SCALE: one field, three scales (the 3D field itself is ScaleField.tsx).
// Copy from the website content walkthrough ("Who we help").
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useTransform, type MotionValue } from 'motion/react'
import { A, u, fs } from './u'
import { HOLDS, holdStart, view, win } from './journey'
import { useJ } from './Live'
import { STAGES } from './copy'

const ScaleCanvas = lazy(() => import('./ScaleField'))

const K = 4 // index of this scene's hold in HOLDS

export default function ScaleScene({ P }: { P: MotionValue<number> }) {
  const K0 = holdStart(K), L = HOLDS[K].len
  const T = (p: number) => (p - K0) / L
  const e = [
    useJ(P, (p) => 1 - win(T(p), 0.3, 0.42), 1),
    useJ(P, (p) => win(T(p), 0.3, 0.42) * (1 - win(T(p), 0.62, 0.74)), 0),
    useJ(P, (p) => win(T(p), 0.62, 0.74), 0),
  ]
  const closing = useJ(P, (p) => win(T(p), 0.84, 0.96), 1)
  // stays hidden while Why India is held on screen (it would peek in below it), then fades up as it scrolls in
  const indiaEnd = holdStart(K - 1) + HOLDS[K - 1].len
  const show = useJ(P, (p) => win(p, indiaEnd - 40, indiaEnd + 220), 1)
  const closingY = useTransform(closing, (v) => `${(1 - v) * 18 * view.u}px`)
  const closingBlur = useTransform(closing, (v) => `blur(${(1 - v) * 6}px)`)

  // the field (and three.js) loads once the hero has finished entering and the page is idle, so it is ready long before
  // the section arrives without ever competing with the first screen; it only draws frames while the section is near
  const box = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [near, setNear] = useState(false)
  useEffect(() => { if (near) setReady(true) }, [near]) // a fast scroller gets it at once
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
    const go = () => setReady(true)
    let id = 0
    const t = window.setTimeout(() => { id = w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 1200 }) : window.setTimeout(go, 200) }, 2200)
    const el = box.current
    const io = el ? new IntersectionObserver(([en]) => setNear(en.isIntersecting), { rootMargin: '1600px 0px' }) : null
    if (el && io) io.observe(el)
    return () => { io?.disconnect(); clearTimeout(t); clearTimeout(id); (w as Window & { cancelIdleCallback?: (n: number) => void }).cancelIdleCallback?.(id) }
  }, [])

  return (
    <motion.div className="pointer-events-none absolute inset-0 z-[45]" style={{ opacity: show }}>
      <A x={200} y={5100} w={1115} reveal>
        <h2 className="!font-sans font-medium !tracking-normal" style={{ fontSize: fs(50, 30), lineHeight: 'normal' }}>
          <span className="!text-white">Enterprise-grade delivery, sized </span><span className="!text-purple">to your scale</span>
        </h2>
      </A>

      {/* the field */}
      <A x={700} y={5180} w={1220} h={780} className="pointer-events-none">
        <div ref={box} className="absolute inset-0" style={{ WebkitMaskImage: 'radial-gradient(ellipse 60% 62% at 50% 50%, #000 55%, transparent 100%)', maskImage: 'radial-gradient(ellipse 60% 62% at 50% 50%, #000 55%, transparent 100%)' }}>
          {ready && <Suspense fallback={null}><ScaleCanvas P={P} run={near} /></Suspense>}
        </div>
      </A>

      {/* the three scales, read as a list; the active one is bright and carries its line */}
      <A x={200} y={5290} w={520}>
        {STAGES.map((s, i) => (
          <motion.div key={s.t} className="flex items-baseline" style={{ gap: u(18), marginBottom: u(22), opacity: useTransform(e[i], (v) => 0.32 + 0.68 * v) }}>
            <span className="tabular-nums font-body font-medium text-[#ffd166]" style={{ fontSize: fs(16, 11) }}>0{i + 1}</span>
            <span className="whitespace-nowrap font-sans font-medium text-white" style={{ fontSize: fs(34, 22), lineHeight: 1.15 }}>{s.t}</span>
          </motion.div>
        ))}
      </A>
      <A x={200} y={5600} w={700} style={{ opacity: closing, y: closingY, filter: closingBlur }}>
        {/* the landing shows the three scales only; the full story (risks, needs, your situation) is on Who We Help */}
        <Link to="/solutions/who-we-help" className="group inline-flex items-center whitespace-nowrap font-sans font-medium text-[#ffd166]" style={{ fontSize: fs(26, 17), gap: u(12) }}>
          <span className="rounded-full bg-[#ffd166]" style={{ width: u(9), height: u(9) }} />Who We Help<span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </Link>
      </A>
    </motion.div>
  )
}
