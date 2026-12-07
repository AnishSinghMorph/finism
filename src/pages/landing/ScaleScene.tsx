// WHERE ARE YOU ON THE JOURNEY (dark band after Why India): the heading and the arc of moving circles (JourneyArc).
import type { MotionValue } from 'motion/react'
import { motion } from 'motion/react'
import { A, fs } from './u'
import { HOLDS, holdStart, win } from './journey'
import { useJ } from './Live'
import { Link } from 'react-router-dom'
import JourneyArc, { ARC_DESKTOP, WHO } from './JourneyArc'

const K = 4 // index of this scene's hold in HOLDS

export default function ScaleScene({ P }: { P: MotionValue<number> }) {
  // stays hidden while Why India is held on screen (it would peek in below it), then fades up as it scrolls in
  const indiaEnd = holdStart(K - 1) + HOLDS[K - 1].len
  const show = useJ(P, (p) => win(p, indiaEnd - 40, indiaEnd + 220), 1)
  return (
    <motion.div className="pointer-events-none absolute inset-0 z-[45]" style={{ opacity: show }}>
      <A x={0} y={5000} w={1920} h={1140}><JourneyArc g={ARC_DESKTOP} /></A>
      <A x={198} y={5171} w={700} reveal>
        <h2 className="!font-sans font-bold !tracking-normal" style={{ fontSize: fs(80, 34), lineHeight: 1.68 }}>
          <span className="!text-white">Where are<br />you on</span><br /><span className="!text-[#b9a2ec]">the journey?</span>
        </h2>
      </A>
      <A x={198} y={5585} w={520} reveal delay={0.15} className="pointer-events-auto font-body text-white/80" style={{ fontSize: fs(20, 14), lineHeight: 1.45 }}>
        {WHO}
        <Link to="/solutions/who-we-help" className="mt-[0.9em] flex w-max items-center gap-2 font-sans font-medium text-[#ffd166] underline-offset-4 hover:underline">See who we help <span aria-hidden>→</span></Link>
      </A>
    </motion.div>
  )
}
