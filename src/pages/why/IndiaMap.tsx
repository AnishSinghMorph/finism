import { rich } from '../../components/rich'
import { HUB_XY, LAND, MAP_H, MAP_W, OUTLINE } from './india-states'

// The Why India banner: India as India draws it (the official boundary: all of Jammu and Kashmir and Ladakh), one
// still shape in the Contact globe's lavender. As in the original design: the four hotspots blink, linked by lines with a light travelling each. Data: india-states.ts (scripts/india-map.mjs).
export const MAP_RATIO = MAP_W / MAP_H

// the links of the original design, each a gentle curve (hotspot indices: 0 Delhi, 1 Kolkata, 2 Mumbai, 3 Bengaluru)
const PAIRS = [[0, 1], [2, 0], [2, 1], [2, 3], [3, 1]] as const
const LINKS = PAIRS.map(([a, b]) => {
  const [, x0, y0] = HUB_XY[a], [, x1, y1] = HUB_XY[b], l = Math.hypot(x1 - x0, y1 - y0)
  const cx = (x0 + x1) / 2 + ((y0 - y1) / l) * l * 0.16, cy = (y0 + y1) / 2 + ((x1 - x0) / l) * l * 0.16
  return `M${x0} ${y0}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1} ${y1}`
})

export default function IndiaMap() {
  return (
    <div className="relative" style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}>
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="absolute inset-0 h-full w-full overflow-visible" role="img"
        aria-label="Map of India with GCC hubs in Delhi, Kolkata, Mumbai and Bengaluru">
        <defs>
          <radialGradient id="in-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#7c4fd6" stopOpacity=".45" />
            <stop offset="1" stopColor="#7c4fd6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx={MAP_W / 2} cy={MAP_H / 2} rx={MAP_W * 0.52} ry={MAP_H * 0.5} fill="url(#in-glow)" />
        <path d={LAND} fill="#cdb8ff" fillOpacity={0.24} />
        <path d={OUTLINE} fill="none" stroke="#cdb8ff" strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />

        {/* the links between the hotspots, a light travelling each (as in the original design) */}
        {LINKS.map((d) => <path key={d} d={d} fill="none" stroke="#cdb8ff" strokeOpacity={0.55} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />)}
        {rich && LINKS.map((d, i) => (
          <circle key={'m' + d} r={5} fill="#fff" opacity={0} style={{ filter: 'drop-shadow(0 0 6px #cdb8ff)' }}>
            <animateMotion dur="3.2s" begin={`${i * 1.1}s`} repeatCount="indefinite" path={d} />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="3.2s" begin={`${i * 1.1}s`} repeatCount="indefinite" />
          </circle>
        ))}

        {/* the hotspots, as in the original design: a white dot in a soft purple halo, a ring breathing out from each */}
        {HUB_XY.map(([name, x, y], i) => (
          <g key={name}>
            <circle cx={x} cy={y} r={34} fill="#a98ddd" fillOpacity={0.22} />
            <circle cx={x} cy={y} r={27} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={3} />
            <circle cx={x} cy={y} r={18} fill="#fff" style={{ filter: 'drop-shadow(0 0 10px rgba(205,184,255,.9))' }} />
            {rich && <circle className="map-ring" cx={x} cy={y} r={18} fill="none" stroke="#e3d8ff" strokeWidth={2} style={{ animationDelay: `${i * 0.7}s` }} />}
          </g>
        ))}
      </svg>
    </div>
  )
}
