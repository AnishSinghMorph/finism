import { motion } from 'motion/react'
import { rich } from '../../components/rich'

// Small orb drawings, one per group: one centre (mid and small-scale), five matching centres in a row (PE-backed, a
// repeatable blueprint), a connected network (enterprise). Used in the hero (all three, building in) and on each group
// panel. SVG only, no filters.

const ease = [0.22, 1, 0.36, 1] as const
export function Orb({ cx, cy, r, d = 0 }: { cx: number; cy: number; r: number; d?: number }) {
  return (
    <motion.g initial={rich ? { opacity: 0, scale: 0.3 } : false} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: d, ease }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
      <circle cx={cx} cy={cy} r={r * 1.7} fill="#a98ddd" opacity=".18" />
      <circle cx={cx} cy={cy} r={r} fill="url(#who-orb)" />
    </motion.g>
  )
}
export const OrbDefs = () => (
  <defs><radialGradient id="who-orb" cx=".5" cy=".5" r=".5" fx=".34" fy=".28"><stop offset="0" stopColor="#fff" /><stop offset=".12" stopColor="#e7dcfb" /><stop offset=".34" stopColor="#b69af0" /><stop offset=".62" stopColor="#7c4fd6" /><stop offset=".88" stopColor="#4a2a8c" /><stop offset="1" stopColor="#321b62" /></radialGradient></defs>
)
const NET = [[30, 20], [90, 12], [150, 24], [60, 58], [120, 52], [180, 60], [24, 92], [96, 96], [162, 96]] as const
const LINKS = [[0, 1], [1, 2], [0, 3], [1, 3], [1, 4], [2, 4], [2, 5], [3, 4], [4, 5], [3, 6], [3, 7], [4, 7], [5, 8], [4, 8], [6, 7], [7, 8]] as const

// one group's motif in a 200 x 110 box
export function Motif({ g, d = 0 }: { g: number; d?: number }) {
  return (
    <svg viewBox="0 0 200 110" className="h-auto w-full overflow-visible" aria-hidden>
      <OrbDefs />
      {g === 0 && <Orb cx={100} cy={55} r={22} d={d} />}
      {g === 1 && [0, 1, 2, 3, 4].map((i) => <Orb key={i} cx={20 + i * 40} cy={55} r={11} d={d + i * 0.08} />)}
      {g === 2 && (
        <>
          {LINKS.map(([a, b], i) => (
            <motion.line key={i} x1={NET[a][0]} y1={NET[a][1]} x2={NET[b][0]} y2={NET[b][1]} stroke="#a98ddd" strokeWidth="1.2"
              initial={rich ? { pathLength: 0, opacity: 0 } : false} whileInView={{ pathLength: 1, opacity: 0.7 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: d + 0.2 + i * 0.03, ease }} />
          ))}
          {NET.map(([x, y], i) => <Orb key={i} cx={x} cy={y} r={7} d={d + i * 0.05} />)}
        </>
      )}
    </svg>
  )
}
