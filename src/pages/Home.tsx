import { useEffect, useState } from 'react'
import Desktop from './landing/Desktop'
import Mobile from './landing/Mobile'

// Landing page, built from the Figma design (node 36:4). Desktop uses the design's 1920 canvas; below 1280px a stacked layout.
// landscape tablets (iPad landscape) get the desktop canvas; portrait tablets and phones the stacked layout
const WIDE = '(min-width: 1280px), (min-width: 1024px) and (min-aspect-ratio: 5/4)'
function useWide() {
  const [wide, setWide] = useState(() => matchMedia(WIDE).matches)
  useEffect(() => {
    const mq = matchMedia(WIDE); const s = () => setWide(mq.matches)
    mq.addEventListener('change', s); return () => mq.removeEventListener('change', s)
  }, [])
  return wide
}

export default function Home() {
  return useWide() ? <Desktop /> : <Mobile />
}
