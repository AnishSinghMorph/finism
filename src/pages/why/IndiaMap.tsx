import { rich } from '../../components/rich'
import indiaMap from '../../assets/why/india-map.svg'

// The Why India banner: the map (the design's SVG, 940 x 984, the whole country) with a little life over it, drawn in
// its own coordinates: a ring breathes out from each of the four cities, and small lights travel the links between them.
const CITIES = [[356.9, 349.5], [531.7, 461.5], [280.5, 553.8], [364.3, 711.4]] as const
const LINKS = [
  'M356.863 349.461C421.7 359.31 479.972 396.653 531.678 461.49',
  'M280.539 553.822C365.074 486.522 448.788 455.745 531.681 461.49',
  'M280.538 553.822C272.331 468.467 297.774 400.347 356.866 349.462',
  'M280.539 553.822C317.472 588.292 345.376 640.818 364.253 711.401',
  'M364.252 711.401C400.364 607.99 456.173 524.686 531.68 461.491',
]
export default function IndiaMap() {
  return (
    <div className="relative" style={{ aspectRatio: '720 / 790' }}>
      {/* the file is drawn whole (its soft glow is never cut) and laid over the box that sizes it, which is just the
          country (720 x 790 from x 100, y 110): the glow spills softly past it */}
      <div className="absolute" style={{ left: `${(-100 / 720) * 100}%`, top: `${(-110 / 790) * 100}%`, width: `${(940 / 720) * 100}%`, height: `${(984 / 790) * 100}%` }}>
      <img src={indiaMap} alt="" width={940} height={984} decoding="async" className="block h-full w-full" />
      {rich && (
        <svg viewBox="0 0 940 984" className="absolute inset-0 h-full w-full" aria-hidden>
          {CITIES.map(([x, y], i) => (
            <circle key={i} className="map-ring" cx={x} cy={y} r={18} fill="none" stroke="#e3d8ff" strokeWidth={2} style={{ animationDelay: `${i * 0.7}s` }} />
          ))}
          {LINKS.map((d, i) => (
            <circle key={d} r={4.5} fill="#fff" opacity={0} style={{ filter: 'drop-shadow(0 0 6px #cdb8ff)' }}>
              <animateMotion dur="3.2s" begin={`${i * 1.1}s`} repeatCount="indefinite" path={d} />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="3.2s" begin={`${i * 1.1}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </svg>
      )}
      </div>
    </div>
  )
}
