// ENTERPRISE-GRADE DELIVERY, SIZED TO YOUR SCALE: the heading and the moving row of centres (ScaleRow).
import type { MotionValue } from 'motion/react'
import { motion } from 'motion/react'
import { A, fs } from './u'
import { HOLDS, holdStart, win } from './journey'
import { useJ } from './Live'
import ScaleRow from './ScaleRow'

const K = 4 // index of this scene's hold in HOLDS

export default function ScaleScene({ P }: { P: MotionValue<number> }) {
  // stays hidden while Why India is held on screen (it would peek in below it), then fades up as it scrolls in
  const indiaEnd = holdStart(K - 1) + HOLDS[K - 1].len
  const show = useJ(P, (p) => win(p, indiaEnd - 40, indiaEnd + 220), 1)
  return (
    <motion.div className="pointer-events-none absolute inset-0 z-[45]" style={{ opacity: show }}>
      <A x={0} y={5090} w={1920} reveal className="text-center">
        <h2 className="!font-sans font-medium !tracking-normal" style={{ fontSize: fs(50, 30), lineHeight: 1.25 }}>
          <span className="!text-white">Enterprise-grade delivery,</span><br /><span className="!text-[#b9a2ec]">sized to your scale</span>
        </h2>
      </A>
      <A x={0} y={5250} w={1920} h={350}><ScaleRow span={2300} /></A>
    </motion.div>
  )
}
