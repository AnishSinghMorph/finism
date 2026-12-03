import { useEffect, useRef } from 'react'
import { rich } from '../../components/rich'
import brainImg from '../../assets/why/brain-3d.webp'

// The GCC Brain, alive: the rendered glass brain with electricity running through it. Teal lightning crackles between
// points inside the brain's outline (read from the image's alpha), branches, flickers and fades; when a card's signal
// lands (`fire` changes), a burst erupts from that point with a flash. A soft glow breathes behind it, and on desktop
// it tilts a little towards the pointer. Drawing is one canvas; it only runs while `active` (in view).

type P = [number, number] // 0..1 across the image
type Bolt = { pts: P[]; born: number; life: number; w: number; flash?: P }

const rnd = (a: number, b: number) => a + Math.random() * (b - a)

// a jagged line from a to b: midpoint displacement, `depth` times
function jag(a: P, b: P, depth: number, rough: number): P[] {
  let pts: P[] = [a, b]
  for (let d = 0; d < depth; d++) {
    const next: P[] = [pts[0]]
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i - 1], [x2, y2] = pts[i]
      const len = Math.hypot(x2 - x1, y2 - y1)
      const off = (Math.random() - 0.5) * len * rough
      next.push([(x1 + x2) / 2 + (-(y2 - y1) / (len || 1)) * off, (y1 + y2) / 2 + ((x2 - x1) / (len || 1)) * off], pts[i])
    }
    pts = next
  }
  return pts
}

export default function BrainLive({ fire, at, active, tilt = false }: { fire: number; at: P | null; active: boolean; tilt?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null)
  const cvs = useRef<HTMLCanvasElement>(null)
  const inside = useRef<P[]>([]) // points inside the brain
  const bolts = useRef<Bolt[]>([])
  const live = useRef(active)
  live.current = active

  // read the outline once: sample the image's alpha on a small grid
  useEffect(() => {
    if (!rich) return
    const img = new Image()
    img.onload = () => {
      const W = 160, H = Math.round((160 * img.height) / img.width)
      const c = document.createElement('canvas'); c.width = W; c.height = H
      const g = c.getContext('2d', { willReadFrequently: true }); if (!g) return
      g.drawImage(img, 0, 0, W, H)
      const a = g.getImageData(0, 0, W, H).data, pts: P[] = []
      for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (a[(y * W + x) * 4 + 3] > 220) pts.push([x / W, y / H])
      inside.current = pts
    }
    img.src = brainImg
  }, [])

  const isIn = (p: P) => {
    const pts = inside.current
    for (let i = 0; i < pts.length; i += 7) if (Math.abs(pts[i][0] - p[0]) < 0.02 && Math.abs(pts[i][1] - p[1]) < 0.03) return true
    return false
  }

  // one bolt from a (or a random point inside), with an occasional branch
  const spawn = (now: number, from?: P, big = false) => {
    const pts = inside.current; if (!pts.length) return
    const a = from ?? pts[(Math.random() * pts.length) | 0]
    for (let t = 0; t < 8; t++) {
      const ang = rnd(0, Math.PI * 2), len = big ? rnd(0.1, 0.2) : rnd(0.05, 0.13)
      const b: P = [a[0] + Math.cos(ang) * len, a[1] + Math.sin(ang) * len * 1.5]
      if (!isIn(b)) continue
      const main = jag(a, b, 4, 0.55)
      bolts.current.push({ pts: main, born: now, life: big ? rnd(420, 650) : rnd(260, 520), w: big ? 1.4 : 1 })
      if (Math.random() < 0.55) {
        const s = main[(main.length * rnd(0.3, 0.7)) | 0], ang2 = ang + rnd(-1, 1)
        const e: P = [s[0] + Math.cos(ang2) * len * 0.5, s[1] + Math.sin(ang2) * len * 0.75]
        if (isIn(e)) bolts.current.push({ pts: jag(s, e, 3, 0.6), born: now, life: rnd(200, 380), w: 0.7 })
      }
      return
    }
  }

  // a card's signal lands: a burst and a flash from its point
  useEffect(() => {
    if (!rich || !at || fire < 0) return
    const t = window.setTimeout(() => {
      const now = performance.now()
      bolts.current.push({ pts: [at], born: now, life: 700, w: 0, flash: at })
      for (let i = 0; i < 5; i++) spawn(now, at, true)
    }, 720) // as the line's signal arrives
    return () => clearTimeout(t)
  }, [fire]) // eslint-disable-line react-hooks/exhaustive-deps

  // the drawing loop
  useEffect(() => {
    if (!rich) return
    const c = cvs.current!, g = c.getContext('2d')!
    let raf = 0, next = 0, w = 0, h = 0
    const size = () => {
      const r = c.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 1.25) // thin glowing lines need few pixels
      w = r.width; h = r.height; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const ro = new ResizeObserver(size); ro.observe(c); size()
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!live.current) { if (bolts.current.length) { bolts.current = []; g.clearRect(0, 0, w, h) } return }
      if (now > next) { spawn(now); next = now + rnd(110, 260) }
      g.clearRect(0, 0, w, h)
      g.lineCap = 'round'; g.lineJoin = 'round'
      bolts.current = bolts.current.filter((b) => now - b.born < b.life)
      for (const b of bolts.current) {
        const k = 1 - (now - b.born) / b.life
        const a = k * (0.75 + Math.random() * 0.25) // flicker
        if (b.flash) {
          const [x, y] = [b.flash[0] * w, b.flash[1] * h], r = (1 - k) * w * 0.12 + 6
          const gr = g.createRadialGradient(x, y, 0, x, y, r)
          gr.addColorStop(0, `rgba(200,255,252,${0.9 * k})`); gr.addColorStop(0.4, `rgba(44,199,194,${0.5 * k})`); gr.addColorStop(1, 'rgba(44,199,194,0)')
          g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill()
          continue
        }
        g.beginPath()
        b.pts.forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h)))
        g.strokeStyle = `rgba(44,199,194,${0.3 * a})`; g.lineWidth = 4.5 * b.w; g.stroke() // glow
        g.strokeStyle = `rgba(225,255,253,${0.95 * a})`; g.lineWidth = 1.1 * b.w; g.stroke() // core
        const [ex, ey] = b.pts[b.pts.length - 1] // a spark where it ends
        g.fillStyle = `rgba(210,255,252,${0.8 * a})`; g.beginPath(); g.arc(ex * w, ey * h, 1.8 * b.w, 0, Math.PI * 2); g.fill()
      }
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // desktop: lean towards the pointer
  useEffect(() => {
    const el = wrap.current
    if (!rich || !tilt || !el) return
    const host = el.parentElement!
    const move = (e: PointerEvent) => {
      const r = host.getBoundingClientRect()
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5
      el.style.transform = `perspective(1100px) rotateY(${nx * 10}deg) rotateX(${-ny * 8}deg)`
    }
    const leave = () => { el.style.transform = 'perspective(1100px) rotateY(0deg) rotateX(0deg)' }
    const sec = el.closest('section') ?? host
    sec.addEventListener('pointermove', move); sec.addEventListener('pointerleave', leave)
    return () => { sec.removeEventListener('pointermove', move); sec.removeEventListener('pointerleave', leave) }
  }, [tilt])

  return (
    <div ref={wrap} className="relative h-full w-full transition-transform duration-700 ease-out will-change-transform">
      {/* the breathing glow behind */}
      <div aria-hidden className={`absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgba(44,199,194,.28),rgba(109,63,192,.18)_55%,rgba(109,63,192,0))] ${rich ? 'brain-breathe' : ''}`} />
      <img alt="The GCC Brain" src={brainImg} decoding="async" className="relative h-full w-full object-contain" />
      {rich && <canvas ref={cvs} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />}
    </div>
  )
}
