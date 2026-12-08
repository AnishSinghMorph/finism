import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { animate, useMotionValue, useInView } from 'motion/react'
import { Field } from '../landing/ScaleField'
import { rich } from '../../components/rich'

// The scale field from the landing page as the Who We Help opening: with no scroll story here it plays on its own,
// forming one centre, then the same centre five times, then one globe, and back to one centre, on a loop.
// Sits a little low in its box (the shapes fill its upper middle) and a touch brighter, for the dark banner.
// Frames are drawn only while it is on screen. The canvas is wide (3:2) so the five-centre shape never touches its sides. (Its own chunk: three.js loads with this page only.)
export default function FieldArt() {
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box, { margin: '200px' })
  const P = useMotionValue(0)
  const prog = useMotionValue(rich ? -0.2 : 1)
  const [run, setRun] = useState(false)
  useEffect(() => setRun(seen), [seen])
  useEffect(() => {
    if (!rich) return
    // the field's own timing (Field): 0 = one centre, ~.43 = five centres, ~.73 = the globe. The centre forms once, then
    // the story plays forward and back again at the same pace (mirrored), holding on each shape: no jump at the seam
    let loop: ReturnType<typeof animate> | undefined
    const intro = animate(prog, 0.1, { duration: 1.1, ease: 'easeOut' })
    intro.then(() => {
      loop = animate(prog, [0.1, 0.1, 0.56, 0.56, 0.95, 0.95], { duration: 4.6, times: [0, 0.16, 0.4, 0.6, 0.84, 1], ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' })
    })
    return () => { intro.stop(); loop?.stop() }
  }, [prog])
  return (
    <div ref={box} className="relative aspect-[3/2] w-full translate-y-[9%]" style={{ filter: 'brightness(1.35) saturate(1.1)' }}>
      <Canvas frameloop={run ? 'always' : 'never'} dpr={[1, 1.75]} gl={{ alpha: true, antialias: true }} camera={{ position: [0, 0, 1550], fov: 30, near: 10, far: 4000 }} style={{ position: 'absolute', inset: 0 }}>
        <Field P={P} prog={prog} />
      </Canvas>
    </div>
  )
}
