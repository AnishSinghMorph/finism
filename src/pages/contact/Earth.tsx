import { useEffect, useRef } from 'react'
import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath, type GeoPermissibleObjects } from 'd3-geo'
import { feature, mesh } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import world from 'world-atlas/countries-110m.json'
import { rich } from '../../components/rich'

// The Contact banner's globe: the real Earth (Natural Earth 110m, via world-atlas), drawn on a canvas, rising from the
// banner's foot. Chicago and Bengaluru are pinned and joined by a gold arc over the Arctic (their great circle,
// lifted off the surface) that draws in, then a light runs along it. The globe sways on its axis, bringing each city forward in turn.
// Frames are drawn only while it is on screen; reduced motion gets one still frame.
const CHI: [number, number] = [-87.63, 41.88], BLR: [number, number] = [77.59, 12.97]
const topo = world as unknown as Topology<{ countries: GeometryCollection }>
const LAND = feature(topo, topo.objects.countries)
const BORDERS = mesh(topo, topo.objects.countries, (a, b) => a !== b)
const GRID = geoGraticule10()
const ARC = geoInterpolate(CHI, BLR)

// unit vectors, for placing the view
const vec = ([l, p]: [number, number]) => { const L = (l * Math.PI) / 180, P = (p * Math.PI) / 180; return [Math.cos(P) * Math.cos(L), Math.cos(P) * Math.sin(L), Math.sin(P)] }
const ll = ([x, y, z]: number[]): [number, number] => [(Math.atan2(y, x) * 180) / Math.PI, (Math.asin(Math.max(-1, Math.min(1, z))) * 180) / Math.PI]
const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: number[]) => { const n = Math.hypot(a[0], a[1], a[2]); return a.map((v) => v / n) }

// the view: centred a little off the pair's midpoint (towards the equator), so the two cities sit up on the globe's
// shoulders with the arc over its crown
const TILT = 58
// biased towards Bengaluru: India is small and needs to sit well on the face; North America still reads at the edge
const M = vec(ARC(0.5)), N = norm(cross(vec(CHI), vec(BLR)))
const t = (TILT * Math.PI) / 180
const C = ll(norm(M.map((m, i) => m * Math.cos(t) - N[i] * Math.sin(t))))

export default function Earth() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!
    const proj = geoOrthographic().clipAngle(90)
    const path = geoPath(proj, ctx)
    let W = 0, H = 0, R = 0, cx = 0, cy = 0, gamma = 0
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      W = cv.clientWidth; H = cv.clientHeight
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      R = W * 0.42; cx = W / 2; cy = H + R * 0.1
      // roll the view so Chicago sits level with Bengaluru, Chicago on the left
      proj.scale(R).translate([cx, cy]).rotate([-C[0], -C[1], 0])
      const a = proj(CHI)!, b = proj(BLR)!
      gamma = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
    }
    size()
    const ro = new ResizeObserver(size); ro.observe(cv)

    const start = performance.now()
    const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x))
    // a point on the arc, lifted off the surface (orthographic: scale its offset from the centre)
    const lifted = (f: number, rot: [number, number, number]) => {
      proj.rotate(rot)
      const g = ARC(f), p = proj(g)
      if (!p) return null
      const k = 1 + 0.07 * Math.sin(Math.PI * f)
      // towards the rim it fades out, so the arc slips behind the globe instead of stopping dead (projected points
      // are not clipped)
      const d = geoDistance(g, proj.invert!([cx, cy])!)
      const a = Math.min(1, Math.max(0, (k * Math.cos(d) - 0.02) / 0.3))
      return a > 0 ? ([cx + (p[0] - cx) * k, cy + (p[1] - cy) * k, a] as [number, number, number]) : null
    }
    const draw = (now: number) => {
      const s = rich ? (now - start) / 1000 : 9
      const rot: [number, number, number] = [-C[0] + (rich ? 30 * Math.tanh(2.4 * Math.sin(s * 0.5)) / Math.tanh(2.4) : 0), -C[1], gamma]
      proj.rotate(rot)
      ctx.clearRect(0, 0, W, H)
      // the sphere: deep purple, lit from the top
      const g = ctx.createRadialGradient(cx, cy - R * 0.75, R * 0.1, cx, cy, R)
      g.addColorStop(0, 'rgba(124,79,214,.55)'); g.addColorStop(0.6, 'rgba(76,42,150,.45)'); g.addColorStop(1, 'rgba(36,22,64,.2)')
      ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = g; ctx.fill()
      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(169,141,221,.6)'; ctx.stroke()
      ctx.beginPath(); path(GRID); ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(169,141,221,.16)'; ctx.stroke()
      // the land
      ctx.beginPath(); path(LAND as GeoPermissibleObjects); ctx.fillStyle = 'rgba(205,184,255,.30)'; ctx.fill()
      ctx.beginPath(); path(BORDERS); ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(227,216,255,.28)'; ctx.stroke()
      // the arc: draws in, then stays
      const drawn = ease((s - 0.6) / 1.6)
      ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.strokeStyle = '#ffd166'; ctx.shadowColor = 'rgba(255,209,102,.7)'; ctx.shadowBlur = 10
      let prev = lifted(0, rot)
      for (let i = 1; i <= 80 * drawn; i++) {
        const p = lifted(i / 80, rot)
        if (p && prev) { ctx.globalAlpha = Math.min(p[2], prev[2]); ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]); ctx.stroke() }
        prev = p
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0
      // a light running the arc, there and back
      if (rich && drawn >= 1) {
        const ph = ((s - 2.2) / 3.4) % 2, f = ph < 1 ? ph : 2 - ph
        const p = lifted(ease(f), rot)
        if (p) { ctx.globalAlpha = p[2]; ctx.beginPath(); ctx.arc(p[0], p[1], 4.5, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 12; ctx.fill(); ctx.shadowBlur = 0; ctx.globalAlpha = 1 }
      }
      // the cities
      proj.rotate(rot)
      for (const [c, label, d] of [[CHI, 'CHICAGO', 0], [BLR, 'BENGALURU', 1.3]] as const) {
        const p = proj(c as [number, number]), vis = Math.min(1, Math.max(0, (Math.cos(geoDistance(c as [number, number], proj.invert!([cx, cy])!)) - 0.03) / 0.2)); if (!p || !vis) continue
        ctx.globalAlpha = vis
        if (rich) { const q = ((s + d) % 2.6) / 2.6; ctx.beginPath(); ctx.arc(p[0], p[1], 6 + 20 * q, 0, Math.PI * 2); ctx.strokeStyle = `rgba(255,209,102,${0.9 * (1 - q)})`; ctx.lineWidth = 1.5; ctx.stroke() }
        ctx.beginPath(); ctx.arc(p[0], p[1], 5.5, 0, Math.PI * 2); ctx.fillStyle = '#ffd166'; ctx.fill()
        ctx.font = `500 ${Math.max(11, W * 0.0135)}px Inter, sans-serif`; ctx.fillStyle = '#e3d8ff'; ctx.textAlign = 'center'
        ctx.letterSpacing = '3px'
        ctx.fillText(label, p[0] + (label === "CHICAGO" ? 1 : -1) * W * 0.05, p[1] - Math.max(14, W * 0.016))
        ctx.globalAlpha = 1
      }
    }

    let raf = 0, visible = true
    const loop = (now: number) => { draw(now); if (rich && visible) raf = requestAnimationFrame(loop) }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible) raf = requestAnimationFrame(loop) })
    io.observe(cv)
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [])
  return <canvas ref={ref} aria-hidden className="block aspect-[8/5] w-full" />
}
