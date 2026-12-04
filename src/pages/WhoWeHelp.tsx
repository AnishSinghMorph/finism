import { lazy, Suspense } from 'react'
import { DarkBlock } from '../components/DarkHero'
import HeadHero, { Glow } from '../components/HeadHero'
import Profiles from './who/Profiles'
import Router from './who/Router'

// Who We Help (wireframe page 9): the purple opening with the scale field, the three groups as panels (risk struck through, need written in), then "Find your
// situation" as a router. Wireframe copy only.
const FieldArt = lazy(() => import('./who/FieldArt'))

export default function WhoWeHelp() {
  return (
    <>
      {/* the Insights pages' purple opening; the model is the landing page's scale field, playing on its own */}
      <DarkBlock fade="0px" round={false}>
        <HeadHero title={<>Enterprise-grade delivery,<br className="hidden sm:block" /> <Glow>sized to your scale.</Glow></>}
          intro="For mid and small-scale companies, PE-backed portfolios and large enterprises. These groups overlap, so start from your situation."
          art={{ node: <Suspense fallback={null}><FieldArt /></Suspense>, className: 'bottom-[-2%] w-[min(100vw,520px)] sm:w-[min(50vw,740px)]', height: 'h-[800px] sm:h-[max(54vw,860px)]' }} />
      </DarkBlock>
      <Profiles />
      <Router />
    </>
  )
}
