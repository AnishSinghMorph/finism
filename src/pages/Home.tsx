import { lazy, Suspense } from 'react'
import { useWide } from './landing/layout'

// Landing page (Figma node 36:4). Each layout is its own chunk: phones never download or parse the desktop canvas,
// desktops never load the phone scenes. The fallback is the hero's own black, so the swap is invisible.
const Desktop = lazy(() => import('./landing/Desktop'))
const Mobile = lazy(() => import('./landing/Mobile'))

export default function Home() {
  const wide = useWide()
  return (
    <Suspense fallback={<div className="h-[100svh] bg-black" />}>
      {wide ? <Desktop /> : <Mobile />}
    </Suspense>
  )
}
