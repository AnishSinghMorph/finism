import { motion, useTransform, type MotionValue } from 'motion/react'

const originX = '7.86%', originY = '8.65%'

// one photograph layer, opened out of the orb as `open` goes 0 -> 1
export function OrbPhotoLayer({ src, open, grayscale = false }: { src: string; open: MotionValue<number>; grayscale?: boolean }) {
  const clipPath = useTransform(open, (v) => `circle(${v * 150}% at ${originX} ${originY})`)
  const scale = useTransform(open, [0, 1], [1.14, 1])
  return (
    <motion.div className="absolute inset-0" style={{ clipPath }}>
      <motion.img alt="" src={src} loading="lazy" decoding="async" className={`h-full w-full object-cover ${grayscale ? 'grayscale' : ''}`} style={{ scale }} />
    </motion.div>
  )
}

export function PhotoOrb({ id = false, compact = false }: { id?: boolean; compact?: boolean }) {
  return <span data-cap-dot={id ? '' : undefined} aria-hidden className={`absolute z-10 rounded-full bg-[#6d3fc0] ${compact ? 'w-[6%] shadow-[0_0_0_4px_rgba(109,63,192,.25)]' : 'w-[7.67%] shadow-[0_0_0_6px_rgba(109,63,192,.25)]'}`} style={{ left: originX, top: originY, transform: 'translate(-50%, -50%)', aspectRatio: '1', opacity: id ? 'var(--cap-dot, 1)' : 1 }} />
}
