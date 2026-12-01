import { useMotionValue, type MotionValue } from 'motion/react'
import { Canvas } from '@react-three/fiber'
import { Field } from './ScaleScene'

// The phone's 3D field, in its own chunk (three.js loads only when the section comes near). It draws frames only
// while on screen (`run`), at a capped pixel ratio, with low-poly spheres.
export default function ScaleCanvasM({ prog, run }: { prog: MotionValue<number>; run: boolean }) {
  const P = useMotionValue(0)
  return (
    <Canvas frameloop={run ? 'always' : 'never'} dpr={[1, 1.5]} gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 1400], fov: 34, near: 10, far: 4000 }} style={{ position: 'absolute', inset: 0 }}>
      <Field P={P} prog={prog} lite />
    </Canvas>
  )
}
