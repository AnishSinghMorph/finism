import { useEffect, useMemo, useRef, useState } from 'react'
import { rich } from '../../components/rich'
import raw from '../../assets/why/growth-journey.svg?raw'

// The Why GCC banner: the growth journey (the design's SVG, 1105 x 323) played as a build. Its flat list of shapes is
// gathered into parts by their order in the file: [kind, first, last, delay s]. Platform 1 rises and its cube drops
// in, the path draws to platform 2, which catches three cubes, the path draws on to platform 3 and its slabs stack
// up. Then it lives on: blocks bob, the rims breathe, a light runs along the path. Animation is CSS (index.css, gj-*),
// transforms and opacity only; it starts when the banner is on screen, and reduced motion gets the still drawing.
const PARTS: [string, number, number, number][] = [
  ['plat', 0, 0, 0], ['plat', 7, 13, 0], ['drop', 14, 17, 0.45],
  ['link', 3, 4, 0.95],
  ['plat', 1, 1, 1.25], ['plat', 18, 24, 1.25], ['drop', 25, 28, 1.7], ['drop', 29, 32, 1.85], ['drop', 33, 36, 2],
  ['link', 5, 6, 2.4],
  ['plat', 2, 2, 2.7], ['plat', 37, 43, 2.7], ['drop', 44, 47, 3.1], ['drop', 48, 51, 3.3], ['drop', 52, 55, 3.5],
]
const RIMS = [[10, 13, 0.8], [21, 24, 2.3], [40, 43, 4]] as const
const SPEED = 0.5 // the build plays at half the timings above (about two seconds end to end) // each platform's glowing ring: breathes once its blocks are in

function build(): string {
  const doc = new DOMParser().parseFromString(raw, 'image/svg+xml')
  const svg = doc.documentElement
  const root = svg.querySelector(':scope > g')!
  root.removeAttribute('clip-path') // the file clips to its frame; the floating slabs rise past its top edge
  const kids = [...root.children]
  const ns = 'http://www.w3.org/2000/svg'
  for (const [kind, a, b, d0] of PARTS) {
    const d = d0 * SPEED
    const g = doc.createElementNS(ns, 'g'), inner = doc.createElementNS(ns, 'g')
    g.setAttribute('class', `gj-${kind}`); g.setAttribute('style', `--d:${d}s`)
    inner.setAttribute('class', kind === 'drop' ? 'gj-bob' : 'gj-in')
    inner.setAttribute('style', `--b:${(d * 0.7) % 2.4}s`)
    kids[b].after(g); g.appendChild(inner)
    for (let i = a; i <= b; i++) inner.appendChild(kids[i])
    // a bright copy of each path that a light runs along
    if (kind === 'link') { const spark = kids[b].cloneNode(true) as Element; spark.setAttribute('class', 'gj-spark'); spark.setAttribute('style', `--d:${d + 0.6}s`); g.after(spark) }
  }
  // the rim's layered glow (its own faint opacities) breathes as one group, so each layer keeps its look
  for (const [a, b, d] of RIMS) {
    const g = doc.createElementNS(ns, 'g'); g.setAttribute('class', 'gj-rim'); g.setAttribute('style', `--d:${d * SPEED}s`)
    kids[a].before(g); for (let i = a; i <= b; i++) g.appendChild(kids[i])
  }
  svg.removeAttribute('width'); svg.removeAttribute('height')
  svg.setAttribute('class', 'block h-auto w-full overflow-visible')
  return new XMLSerializer().serializeToString(svg)
}

export default function GrowthJourney() {
  const html = useMemo(build, [])
  const ref = useRef<HTMLDivElement>(null)
  const [go, setGo] = useState(!rich)
  useEffect(() => {
    if (!rich) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setGo(true); io.disconnect() } }, { threshold: 0.3 })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} aria-hidden className={`${rich ? 'gj' : ''} ${go && rich ? 'gj-go' : ''}`} style={{ aspectRatio: '1105 / 323' }} dangerouslySetInnerHTML={{ __html: html }} />
}
