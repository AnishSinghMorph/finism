import { useEffect, useRef } from 'react'
import { geoContains, geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath, type GeoPermissibleObjects } from 'd3-geo'
import { merge, mesh } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import world from 'world-atlas/countries-110m.json'
import { rich } from '../../components/rich'
import indiaOfficial from './india-official.json'

// The Contact banner's globe: the real Earth (Natural Earth 110m, via world-atlas; India with its official boundary), drawn on a canvas, rising from the
// banner's foot. Chicago and Bengaluru are pinned with pulsing gold dots. The globe sways on its axis, bringing each city forward in turn.
// Frames are drawn only while it is on screen; reduced motion gets one still frame.
const CHI: [number, number] = [-87.63, 41.88], BLR: [number, number] = [77.59, 12.97]
const topo = world as unknown as Topology<{ countries: GeometryCollection }>
// the land as one merged shape (not ~177 countries: filling those cost ~19ms a frame, so the globe ran at ~37fps);
// the countries still show through the border lines drawn over it
const LAND = merge(topo, topo.objects.countries.geometries as Parameters<typeof merge>[1])
// India as India draws it (all of Jammu and Kashmir and Ladakh; scripts/india-official.mjs). The world map gives parts
// of it to other countries, so its border lines that run through India's official territory are dropped, and India's
// own outline is drawn instead
const INDIA = indiaOfficial as unknown as GeoPermissibleObjects
const inIndia = (a: number[], b: number[]) => { const m: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return m[0] > 66 && m[0] < 99 && m[1] > 5 && m[1] < 38 && geoContains(INDIA, m) }
const RAW_BORDERS = mesh(topo, topo.objects.countries, (a, b) => a !== b)
const BORDERS = {
  type: 'MultiLineString' as const,
  coordinates: RAW_BORDERS.coordinates.flatMap((line) => {
    const runs: number[][][] = []; let run: number[][] = []
    for (let i = 1; i < line.length; i++) {
      if (inIndia(line[i - 1], line[i])) { if (run.length > 1) runs.push(run); run = [] }
      else { if (!run.length) run.push(line[i - 1]); run.push(line[i]) }
    }
    if (run.length > 1) runs.push(run)
    return runs
  }),
}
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
    const proj = geoOrthographic().clipAngle(90).precision(0) // no adaptive resampling: the outlines are dense enough, and it roughly halves the per-frame maths
    const path = geoPath(proj, ctx)
    let W = 0, H = 0, R = 0, cx = 0, cy = 0, gamma = 0
    const size = () => {
      const dpr = Math.min(1.25, window.devicePixelRatio || 1) // redrawn every frame (it spins): 1.25x is sharp enough for a soft globe, and holds 60fps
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
    const draw = (now: number) => {
      const s = rich ? (now - start) / 1000 : 9
      // it turns like the Earth (eastward, about its own axis, a full turn every 30 s), from the view that frames both
      // cities on load, keeping the same tilt
      const rot: [number, number, number] = [-C[0] + (rich ? (12 * s) % 360 : 0), -C[1], gamma]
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
      ctx.beginPath(); path(BORDERS as GeoPermissibleObjects); path(INDIA); ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(227,216,255,.28)'; ctx.stroke()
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
