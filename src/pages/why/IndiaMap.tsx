import { motion } from 'motion/react'
import { rich } from '../../components/rich'
import { BORDERS, HUB_XY, MAP_H, MAP_W, OUTLINE, STATES } from './india-states'

// The Why India banner: India as India draws it (the official boundary: all of Jammu and Kashmir and Ladakh), every
// state and union territory its own shape, in the Contact globe's lavender. On load the states light up in a ripple
// spreading out from Bengaluru, then a slow wave of light keeps rolling across the country from there; the GCC hubs
// sit on top in gold, pulsing, labelled like the globe's cities. Data: india-states.ts (scripts/india-map.mjs).
export const MAP_RATIO = MAP_W / MAP_H

// label side per hub (Pune and Mumbai sit close: one each way)
const SIDE: Record<string, 'left' | 'right'> = { Bengaluru: 'left', Hyderabad: 'right', Chennai: 'right', Pune: 'right', Mumbai: 'left', 'Delhi NCR': 'right' }
const [, BX, BY] = HUB_XY[0] // Bengaluru: where the ripple starts
const dist = (c: [number, number]) => Math.hypot(c[0] - BX, c[1] - BY) / Math.hypot(MAP_W, MAP_H) // 0..~0.8
const ease = [0.22, 1, 0.36, 1] as const

export default function IndiaMap() {
  return (
    <div className="relative" style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}>
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="absolute inset-0 h-full w-full overflow-visible" role="img"
        aria-label="Map of India, by state, with Finism's GCC hubs: Bengaluru, Hyderabad, Chennai, Pune, Mumbai and Delhi NCR">
        <defs>
          <radialGradient id="in-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#7c4fd6" stopOpacity=".45" />
            <stop offset="1" stopColor="#7c4fd6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx={MAP_W / 2} cy={MAP_H / 2} rx={MAP_W * 0.52} ry={MAP_H * 0.5} fill="url(#in-glow)" />

        {/* the states: each lights up as the ripple from Bengaluru reaches it, then the wave keeps rolling through */}
        {STATES.map((s) => {
          const t = dist(s.c)
          return (
            <motion.g key={s.name} {...(rich ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.9, delay: 0.2 + t * 2.2, ease } } : {})}>
              <path d={s.d} fill="#cdb8ff" fillOpacity={0.24} />
              {rich && <path d={s.d} fill="#e3d8ff" className="in-wave" style={{ animationDelay: `${2.4 + t * 4}s` }} />}
            </motion.g>
          )
        })}
        {/* state borders, then the country's edge a little brighter */}
        <path d={BORDERS} fill="none" stroke="#e3d8ff" strokeOpacity={0.45} strokeWidth={0.8} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <path d={OUTLINE} fill="none" stroke="#cdb8ff" strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />

        {/* the hubs: gold, pulsing, labelled like the globe's cities */}
        {HUB_XY.map(([name, x, y], i) => {
          const hq = i === 0, left = SIDE[name] === 'left'
          return (
            <motion.g key={name} {...(rich ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.6, delay: 1.2 + i * 0.12, ease } } : {})}>
              {rich && <circle className="map-ring" cx={x} cy={y} r={hq ? 13 : 9} fill="none" stroke="#ffd166" strokeWidth={1.5} style={{ animationDelay: `${i * 0.5}s` }} />}
              <circle cx={x} cy={y} r={hq ? 9 : 6} fill="#ffd166" />
              <text x={x + (left ? -20 : 20)} y={y + 9} textAnchor={left ? 'end' : 'start'} fill="#f3eeff" fontFamily="Inter, sans-serif" fontWeight={500} fontSize={hq ? 30 : 26} letterSpacing={3}
                style={{ paintOrder: 'stroke', stroke: 'rgba(36,22,64,.55)', strokeWidth: 4 }}>{name.toUpperCase()}</text>
            </motion.g>
          )
        })}
      </svg>
    </div>
  )
}
