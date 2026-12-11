import { useEffect, useRef } from 'react'
import { rich } from './rich'

// THE PARTICLES AND THE DOT (homepage): a few tiny lavender particles float over the opening. As the page scrolls they
// drift together into one small purple dot at the right edge, beside the scrollbar, which then travels down that edge
// with the scroll, like a marker of where you are; at the very end it settles into the dot of the footer's wordmark
// (#dot-end). Scrolling back up releases the particles again. Written straight to the elements on scroll (transforms
// and opacity only), nothing drawn while the page is still.
const N = 14
// fixed seeds (the same every load): where each particle floats, its size, its drift and its turn in the gathering
const PARTS = [...Array(N).keys()].map((i) => ({ x: (i * 0.618034 * 100) % 100, y: 8 + ((i * 37) % 84), s: 2 + ((i * 7) % 4), d: 6 + ((i * 5) % 7), k: (i * 13) % N / N }))
const DOT = 18 // the dot's diameter, px
const sm = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x) }

export default function ScrollDot() {
  const parts = useRef<(HTMLSpanElement | null)[]>([])
  const dot = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!rich) return
    let raf = 0
    const draw = () => {
      raf = 0
      const vw = window.innerWidth, vh = window.innerHeight, sy = window.scrollY
      const max = Math.max(1, document.documentElement.scrollHeight - vh)
      // the dot: beside the scrollbar, its height following the scroll (from 22% to 78% of the screen)
      // (phones: smaller and tight to the edge, clear of the text)
      const nar = vw < 768
      let dx = vw - (nar ? 9 : 26), dy = vh * (0.22 + 0.56 * Math.min(1, sy / max)), size = nar ? 10 : DOT
      // the last screen of the page: it glides into the footer wordmark's dot
      const end = document.getElementById('dot-end')
      if (end) {
        const k = sm(1 - (max - sy) / (vh * 0.8)), r = end.getBoundingClientRect()
        dx += (r.left + r.width / 2 - dx) * k; dy += (r.top + r.height / 2 - dy) * k; size += (r.width - size) * k
      }
      // the gathering: over the first ~60% of a screen of scroll, each particle in its turn
      const g = Math.min(1, sy / (vh * 0.6))
      PARTS.forEach((p, i) => {
        const el = parts.current[i]; if (!el) return
        const e = sm((g - p.k * 0.45) / 0.55)
        const x0 = (p.x / 100) * vw, y0 = (p.y / 100) * vh
        el.style.transform = `translate3d(${x0 + (dx - x0) * e}px, ${y0 + (dy - y0) * e}px, 0)`
        el.style.opacity = String((1 - e * e) * 0.75)
      })
      const d = dot.current
      if (d) { const on = sm((g - 0.55) / 0.4); d.style.transform = `translate3d(${dx - size / 2}px, ${dy - size / 2}px, 0) scale(${(size / DOT) * (0.4 + 0.6 * on)})`; d.style.opacity = String(on) }
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(draw) }
    draw()
    window.addEventListener('scroll', req, { passive: true }); window.addEventListener('resize', req)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', req); window.removeEventListener('resize', req) }
  }, [])
  if (!rich) return null
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[46]">
      {PARTS.map((p, i) => (
        <span key={i} ref={(el) => { parts.current[i] = el }} className="absolute left-0 top-0 will-change-transform" style={{ opacity: 0 }}>
          {/* the float: each particle wanders a little on its own, forever */}
          <span className="particle-float block rounded-full bg-[#cdb8ff]" style={{ width: p.s, height: p.s, boxShadow: `0 0 ${p.s * 2}px rgba(205,184,255,.8)`, animationDuration: `${p.d}s`, animationDelay: `${-p.k * p.d}s` }} />
        </span>
      ))}
      <div ref={dot} className="absolute left-0 top-0 rounded-full will-change-transform" style={{ width: DOT, height: DOT, opacity: 0, transformOrigin: '50% 50%', background: 'radial-gradient(circle at 35% 30%, #8b62d8 0%, #5a33b0 55%, #3b1f70 100%)', boxShadow: '0 0 14px rgba(124,79,214,.6)' }} />
    </div>
  )
}
