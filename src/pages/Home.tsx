import { lazy, Suspense } from 'react'
import { useWide } from './landing/layout'
import Splash from '../components/Splash'

// Landing page (Figma node 36:4). Each layout is its own chunk: phones never download or parse the desktop canvas,
// desktops never load the phone scenes. The fallback is the hero's own black, so the swap is invisible.
const Desktop = lazy(() => import('./landing/Desktop'))
const Mobile = lazy(() => import('./landing/Mobile'))

export default function Home() {
  const wide = useWide()
  return (
    <>
      {/* the first-visit intro: the wordmark on deep purple, then it dissolves to the page */}
      <Splash />
      <Suspense fallback={<div className="h-[100svh] bg-[#2a1a4f]" />}>
        {wide ? <Desktop /> : <Mobile />}
      </Suspense>
    </>
  )
}
