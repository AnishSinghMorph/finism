import { lazy, Suspense, useEffect, useLayoutEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Nav from './components/Nav'
import Footer from './components/Footer'
import ContactDialog from './components/ContactDialog'
import { jumpTo, useSmoothScroll } from './components/useSmoothScroll'
import { pages } from './routes'
import { guides } from './content'
import Home from './pages/Home'
import Stub from './pages/Stub'

const Services = lazy(() => import('./pages/Services'))
const OperatingModels = lazy(() => import('./pages/OperatingModels'))
const WhoWeHelp = lazy(() => import('./pages/WhoWeHelp'))
const WhyGcc = lazy(() => import('./pages/WhyGcc'))
const WhyIndia = lazy(() => import('./pages/WhyIndia'))
const WhyFinism = lazy(() => import('./pages/WhyFinism'))
const CaseStudyPropertyAccounting = lazy(() => import('./pages/CaseStudyPropertyAccounting'))
const CaseStudyRoadmap = lazy(() => import('./pages/CaseStudyRoadmap'))
const Insights = lazy(() => import('./pages/Insights'))
const Faq = lazy(() => import('./pages/Faq'))
const Research = lazy(() => import('./pages/Research'))
const Guide = lazy(() => import('./pages/Guide'))
const PlanYourGcc = lazy(() => import('./pages/PlanYourGcc'))
const ReadinessCheck = lazy(() => import('./pages/ReadinessCheck'))
const BusinessCase = lazy(() => import('./pages/BusinessCase'))
const StrategySession = lazy(() => import('./pages/StrategySession'))
const Contact = lazy(() => import('./pages/Contact'))

// once the first page has loaded and the browser is idle, fetch the other pages' code in the background, so moving
// between pages is instant (no blank screen while a page downloads). Heavy parts stay with their own pages (the 3D
// field and the globe load only when those pages open).
const PAGES = [() => import('./pages/Services'), () => import('./pages/OperatingModels'), () => import('./pages/WhoWeHelp'), () => import('./pages/WhyGcc'), () => import('./pages/WhyIndia'), () => import('./pages/WhyFinism'), () => import('./pages/CaseStudyPropertyAccounting'), () => import('./pages/CaseStudyRoadmap'), () => import('./pages/Insights'), () => import('./pages/Faq'), () => import('./pages/Research'), () => import('./pages/Guide'), () => import('./pages/PlanYourGcc'), () => import('./pages/ReadinessCheck'), () => import('./pages/BusinessCase'), () => import('./pages/StrategySession'), () => import('./pages/Contact')]
function usePrefetchPages() {
  useEffect(() => {
    const go = () => PAGES.forEach((load) => load().catch(() => {}))
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
    const t = w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 4000 }) : window.setTimeout(go, 2500)
    return () => { if (!w.requestIdleCallback) window.clearTimeout(t) }
  }, [])
}

// Built pages by path; everything else in `pages` still renders a stub.
const built: Record<string, React.ComponentType> = {
  '/solutions/services': Services,
  '/solutions/operating-models': OperatingModels,
  '/solutions/who-we-help': WhoWeHelp,
  '/why-gcc': WhyGcc,
  '/why-gcc/why-india': WhyIndia,
  '/why-finism': WhyFinism,
  '/why-finism/case-studies/property-accounting-gcc': CaseStudyPropertyAccounting,
  '/why-finism/case-studies/india-gcc-roadmap': CaseStudyRoadmap,
  '/insights': Insights,
  '/insights/faq': Faq,
  '/insights/research': Research,
  '/plan-your-gcc': PlanYourGcc,
  '/plan-your-gcc/readiness-check': ReadinessCheck,
  '/plan-your-gcc/business-case': BusinessCase,
  '/plan-your-gcc/strategy-session': StrategySession,
  '/contact': Contact,
}

// For now the site is the landing page only: links to other pages do nothing (the logo still returns home and the
// email link still opens mail). Flip to false when the inner pages are ready.
const LANDING_ONLY = false

const HOME_TITLE = 'Finism | Build your Global Capability Centre. Right, the first time.'
const HOME_DESC = 'Finism designs, builds and runs Global Capability Centres in India. Made to build. Made to last.'

export default function App() {
  usePrefetchPages()
  useSmoothScroll()
  const location = useLocation()

  useEffect(() => {
    if (!LANDING_ONLY) return
    const stop = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest('a')
      const href = a?.getAttribute('href')
      if (a && href && href.startsWith('/') && href !== '/') e.preventDefault() // react-router skips prevented clicks
    }
    document.addEventListener('click', stop, true)
    return () => document.removeEventListener('click', stop, true)
  }, [])

  // New route: back to top (through Lenis, which otherwise carries the old position over); once more after the lazy
  // page has painted
  useLayoutEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    jumpTo(0)
    const raf = requestAnimationFrame(() => jumpTo(0))
    // ponytail: client-side titles only; add pre-rendering if per-page SEO snippets matter.
    const t = pages.find((p) => p.path === location.pathname)?.title ?? guides.find((g) => location.pathname.endsWith(g.slug))?.title
    document.title = t ? `${t} | Finism` : HOME_TITLE
    // each page's own description (the pre-render step saves it into the page's file for search and AI tools)
    const d = pages.find((p) => p.path === location.pathname)?.desc ?? guides.find((g) => location.pathname.endsWith(g.slug))?.intro ?? HOME_DESC
    document.querySelector('meta[name="description"]')?.setAttribute('content', d)
    return () => cancelAnimationFrame(raf)
  }, [location.pathname])

  return (
    <>
      <Nav />
      {/* One lasting Suspense boundary, no fade: the router changes pages inside a transition, so the old page stays on
          screen until the new one is ready and then swaps in one frame (no white flash, no blank loading box). */}
      <main className="min-h-screen">
        <Suspense fallback={<div className="min-h-screen" />}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            {pages.map((p) => { const Page = built[p.path]; return <Route key={p.path} path={p.path} element={Page ? <Page /> : <Stub title={p.title} />} /> })}
            <Route path="/insights/guides/:slug" element={<Guide />} />
            <Route path="*" element={<Stub title="Page not found" />} />
          </Routes>
        </Suspense>
      </main>
      {location.pathname !== '/' && <Footer />}
      <ContactDialog />
    </>
  )
}
