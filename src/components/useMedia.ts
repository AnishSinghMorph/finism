import { useEffect, useState } from 'react'

// whether a media query matches now, kept up to date as the window changes
export function useMedia(q: string) {
  const [on, setOn] = useState(() => matchMedia(q).matches)
  useEffect(() => {
    const mq = matchMedia(q), f = () => setOn(mq.matches)
    f(); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f)
  }, [q])
  return on
}

// scroll-held sections hold only where their content fits on one screen: a laptop or larger, not too short
export const HOLD = '(min-width: 1024px) and (min-height: 640px)'
