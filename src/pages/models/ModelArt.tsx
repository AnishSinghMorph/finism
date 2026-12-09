import { useMemo } from 'react'
import { rich } from '../../components/rich'
import m1 from '../../assets/models/model-1.svg?raw'
import m2 from '../../assets/models/model-2.svg?raw'
import m3 from '../../assets/models/model-3.svg?raw'
import m4 from '../../assets/models/model-4.svg?raw'
import m5 from '../../assets/models/model-5.svg?raw'

// The five operating models' illustrations (the design's SVGs: Employer of Record, Managed GCC, Hybrid,
// Build-Operate-Transfer, Company-owned), on the dark plate. When a model comes up its drawing builds itself: every
// shape rises into place in drawing order (back to front), each in a wrapper so the shape's own opacity is kept; then
// the whole drawing floats. All five are drawn to one height, whatever their shape. CSS in index.css (op-*); reduced motion shows it still.
const RAW = [m1, m2, m3, m4, m5]

function build(raw: string): string {
  const doc = new DOMParser().parseFromString(raw, 'image/svg+xml')
  const svg = doc.documentElement
  const ns = 'http://www.w3.org/2000/svg'
  const parts = [...svg.children].filter((e) => e.tagName !== 'defs')
  const step = Math.min(0.06, 1 / parts.length) // the whole build takes about a second, however many shapes
  parts.forEach((e, i) => {
    const g = doc.createElementNS(ns, 'g')
    g.setAttribute('class', 'op-p'); g.setAttribute('style', `--d:${(i * step).toFixed(3)}s`)
    e.before(g); g.appendChild(e)
  })
  svg.setAttribute('class', 'mx-auto block h-full w-auto max-w-full overflow-visible')
  svg.removeAttribute('width'); svg.removeAttribute('height')
  return new XMLSerializer().serializeToString(svg)
}

export default function ModelArt({ i }: { i: number }) {
  const html = useMemo(() => RAW.map(build), [])
  return (
    <div className="relative grid aspect-[561/346] place-items-center overflow-hidden rounded-[clamp(22px,6.2cqw,35px)] border border-solid border-white/10 bg-[#24163e] shadow-[2px_2px_5px_rgba(0,0,0,.1),7px_7px_10px_rgba(0,0,0,.09),16px_16px_13px_rgba(0,0,0,.05)]">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_55%,rgba(109,63,192,.28),rgba(109,63,192,0)_70%)]" />
      {/* keyed by the model, so the build plays again each time it changes */}
      <div key={i} aria-hidden className={`${rich ? 'op-art op-float' : ''} absolute inset-x-[6%] top-[19%] h-[62%]`} dangerouslySetInnerHTML={{ __html: html[i] }} />
    </div>
  )
}
