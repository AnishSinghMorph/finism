export type NavItem = { label: string; to: string; children?: { label: string; to: string }[] }

export const nav: NavItem[] = [
  {
    label: 'Solutions', to: '/solutions/services', children: [
      { label: 'Services', to: '/solutions/services' },
      { label: 'Operating Models', to: '/solutions/operating-models' },
      { label: 'Who We Help', to: '/solutions/who-we-help' },
    ]
  },
  {
    label: 'Why a GCC', to: '/why-gcc', children: [
      { label: 'Why a GCC', to: '/why-gcc' },
      { label: 'Why India', to: '/why-gcc/why-india' },
    ]
  },
  { label: 'Why Finism', to: '/why-finism' },
  {
    label: 'Insights', to: '/insights', children: [
      { label: 'Guides', to: '/insights' },
      { label: 'FAQ', to: '/insights/faq' },
      { label: 'Research and Events', to: '/insights/research' },
    ]
  },
  { label: 'Contact us', to: '/contact' },
]

export const cta = { label: 'Plan Your GCC', to: '/plan-your-gcc' }

// Every page route, so stubs and the router share one list.
// desc: the page's own one-line description (its meta description, and what search and AI tools show for it)
export const pages: { path: string; title: string; desc: string }[] = [
  { path: '/solutions/services', title: 'Services', desc: 'What Finism does for a GCC in India: advisory, set-up, build and running the centre, with one senior team accountable throughout.' },
  { path: '/solutions/operating-models', title: 'Operating Models', desc: 'Compare GCC operating models in India: Employer of Record, Managed GCC, Build-Operate-Transfer, Hybrid and Company-owned, on control, speed and investment.' },
  { path: '/solutions/who-we-help', title: 'Who We Help', desc: 'Finism helps mid and small-scale companies, PE-backed portfolios and enterprises build, repeat or fix Global Capability Centres in India.' },
  { path: '/why-gcc', title: 'Why a GCC', desc: 'Why companies build a GCC, the five questions every leadership team asks, and how each is handled from set-up to stabilisation and scale.' },
  { path: '/why-gcc/why-india', title: 'Why India', desc: 'Why India for a Global Capability Centre: talent availability, a large GCC ecosystem and government policies that support GCCs.' },
  { path: '/why-finism', title: 'Why Finism', desc: 'Meet the senior practitioners behind every Finism build and the GCC Brain, the method they bring to yours.' },
  { path: '/why-finism/case-studies/property-accounting-gcc', title: 'Case Study: A 300-Person Property Accounting GCC', desc: 'How a global commercial real estate services firm built a greenfield property accounting GCC in Hyderabad, from zero to 300 people, without disrupting client service.' },
  { path: '/why-finism/case-studies/india-gcc-roadmap', title: 'Case Study: A Data-Backed Roadmap to a Leaner India GCC', desc: 'How Finism diagnosed an India GCC end to end and put numbers on the gaps, from hiring cycles to office cost, to build a leaner, better-governed centre.' },
  { path: '/insights', title: 'Insights', desc: 'Guides, answers and research on building and running a Global Capability Centre in India.' },
  { path: '/insights/faq', title: 'FAQ', desc: 'Answers to common questions about GCCs in India: what a GCC is, size and fit, cost and payback, operating models and how to choose a partner.' },
  { path: '/insights/research', title: 'Research and Events', desc: 'Original research and invite-only roundtables on Global Capability Centres in India.' },
  { path: '/plan-your-gcc', title: 'Plan Your GCC', desc: 'Plan your GCC in India: take the Readiness Check, request a Business Case or book a Strategy Session.' },
  { path: '/plan-your-gcc/readiness-check', title: 'Readiness Check', desc: 'A short Readiness Check to see whether a GCC in India fits your business and which model to consider first.' },
  { path: '/plan-your-gcc/business-case', title: 'Business Case', desc: 'Request a GCC business case: an initial view of costs, staffing and financial feasibility for a centre in India.' },
  { path: '/plan-your-gcc/strategy-session', title: 'Strategy Session', desc: 'Book a Strategy Session to plan a new GCC or review, optimise and scale an existing centre.' },
  { path: '/contact', title: 'Contact us', desc: 'Contact Finism in Bengaluru about building, running or scaling a Global Capability Centre in India.' },
]
