import { rich } from './rich'

// A drawing split into layers, brought to life as a hologram: a soft cone of light rises from its centre (a table, an
// open book) to the pieces floating above it; each piece floats on its own beat, and a glint sweeps across it in turn,
// clipped to its exact shape (the piece's own layer used as a mask). Every layer is a full-canvas image, stacked.
// All motion is transform and opacity.
export type Float = { src: string; origin: string; delay: number }
type Props = {
  w: number; h: number // the drawing's canvas
  base: { src: string; className?: string }[] // static layers, bottom first
  floats: Float[]
  beam?: { x: number; y: number; top: number; width: number } // percent of the canvas: base point, top edge, top width (optional)
  shift?: number // percent: moves the drawing so its subject sits in the middle
}

export default function HoloArt({ w, h, base, floats, beam, shift = 0 }: Props) {
  return (
    <div className="relative w-full" style={{ aspectRatio: `${w} / ${h}`, transform: shift ? `translateX(${shift}%)` : undefined }}>
      {rich && beam && (
        <div aria-hidden className="holo-beam absolute" style={{ left: `${beam.x - beam.width / 2}%`, width: `${beam.width}%`, top: `${beam.top}%`, height: `${beam.y - beam.top}%`,
          clipPath: 'polygon(47% 100%, 53% 100%, 100% 0, 0 0)', background: 'linear-gradient(0deg, rgba(227,216,255,.5) 0%, rgba(169,141,221,.22) 45%, rgba(169,141,221,0) 100%)' }} />
      )}
      {base.map((b) => <img key={b.src} src={b.src} alt="" className={`absolute inset-0 h-full w-full ${b.className ?? ''}`} />)}
      {floats.map((f, i) => (
        <div key={f.src} className={`absolute inset-0 ${rich ? 'book-card' : ''}`} style={{ transformOrigin: f.origin, animationDelay: `${f.delay}s` }}>
          <img src={f.src} alt="" className="absolute inset-0 h-full w-full" />
          {rich && (
            <div aria-hidden className="absolute inset-0 overflow-hidden" style={{ maskImage: `url(${f.src})`, WebkitMaskImage: `url(${f.src})`, maskSize: '100% 100%', WebkitMaskSize: '100% 100%' }}>
              <span className="holo-sweep" style={{ animationDelay: `${i * 1.6 + 0.8}s` }} />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
