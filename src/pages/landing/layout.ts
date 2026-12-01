import { useEffect, useState } from 'react'

// Which landing layout a screen gets: the 1920 desktop canvas on wide or landscape-tablet screens, the stacked layout
// otherwise. Shared by Home (which layout to load) and App (phones skip the global 3D canvas on the landing page).
export const WIDE = '(min-width: 1280px), (min-width: 1024px) and (min-aspect-ratio: 5/4)'

export function useWide() {
  const [wide, setWide] = useState(() => matchMedia(WIDE).matches)
  useEffect(() => {
    const mq = matchMedia(WIDE), on = () => setWide(mq.matches)
    mq.addEventListener('change', on); return () => mq.removeEventListener('change', on)
  }, [])
  return wide
}
