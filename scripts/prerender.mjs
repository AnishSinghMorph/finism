// Pre-render: after `vite build`, open every page in a headless browser (on the build machine, once per deploy), and
// save what it shows into that page's own HTML file, so search engines, link previews and AI tools that do not run
// JavaScript still get each page's text, title and description. Visitors are unaffected: the saved text sits in a
// visually hidden box inside #root, and the app replaces it the moment it starts (React clears #root on first render).
// Also writes sitemap.xml, robots.txt and llms.txt, and structured data (the company on every page, the FAQ on the FAQ).
//
// Run: node scripts/prerender.mjs   (after `vite build`; CHROME_PATH may point at a Chrome binary)
import { createServer } from 'node:http'
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'
import puppeteer from 'puppeteer-core'

const DIST = 'dist'
const SITE = 'https://finismsolutions.com'
const ORG = {
  '@context': 'https://schema.org', '@type': 'Organization', name: 'Finism Solutions', alternateName: 'Finism', url: SITE + '/',
  logo: SITE + '/favicon.png', email: 'contact@finismsolutions.com',
  description: 'Finism designs, builds and runs Global Capability Centres (GCCs) in India for mid and small-scale companies, PE-backed portfolios and enterprises.',
  address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressCountry: 'IN' },
}

// every page: the route list and the guides, from the source (so new pages are picked up)
const routes = ['/', ...[...readFileSync('src/routes.ts', 'utf8').matchAll(/path: '([^']+)'/g)].map((m) => m[1]),
  ...[...readFileSync('src/content.ts', 'utf8').matchAll(/slug: '([^']+)'/g)].map((m) => `/insights/guides/${m[1]}`)]
// the address every link on the site uses (no trailing slash): GitHub Pages serves /page from page.html with no redirect,
// so Google never meets a redirecting address (/page/ still works, from page/index.html, and names /page as canonical)
const pageUrl = (r) => SITE + r

// a tiny static server for the build output; unknown paths get the app (as the real host does)
const shell = readFileSync(join(DIST, 'index.html'), 'utf8')
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2' }
const server = createServer((req, res) => {
  const p = join(DIST, decodeURIComponent(req.url.split('?')[0]))
  if (existsSync(p) && statSync(p).isFile()) { res.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' }); res.end(readFileSync(p)); return }
  res.writeHead(200, { 'content-type': 'text/html' }); res.end(shell)
}).listen(0)
const port = server.address().port

const chrome = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync)
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox'] })

// in the page: the visible content as plain, attribute-free HTML (headings, paragraphs, lists, links)
async function extract() {
  const root = document.getElementById('root').cloneNode(true)
  // a line drawn letter by letter keeps its words in aria-label: give it back as text before decorations go
  root.querySelectorAll('[aria-label]').forEach((el) => {
    const live = [...el.childNodes].some((n) => n.nodeType === 3 ? n.textContent.trim() : !(n.getAttribute?.('aria-hidden') === 'true') && n.textContent.trim())
    if (!live && el.tagName !== 'BUTTON') el.textContent = el.getAttribute('aria-label')
  })
  root.querySelectorAll('script,style,svg,canvas,iframe,noscript,video,audio,template,img,[aria-hidden="true"],.invisible').forEach((el) => el.remove())
  root.querySelectorAll('*').forEach((el) => { for (const a of [...el.attributes]) if (!(el.tagName === 'A' && a.name === 'href')) el.removeAttribute(a.name) })
  for (let i = 0; i < 6; i++) root.querySelectorAll('div,span,section,li,ul,p').forEach((el) => { if (!el.textContent.trim()) el.remove() })
  // interactive sections show one state at a time (a tab, a model, an open question): go through every tab and closed
  // panel in the page body and keep any text that appears, so the whole of each section is in the file
  const main = document.querySelector('main') ?? document.body
  const blocks = () => [...main.querySelectorAll('h2,h3,h4,p,li')].filter((e) => !e.closest('[aria-hidden="true"]') && !e.querySelector('p,li')).map((e) => e.textContent.replace(/\s+/g, ' ').trim()).filter((t) => t.length > 2)
  const seen = new Set(blocks()), extra = []
  const take = () => { for (const t of blocks()) if (!seen.has(t)) { seen.add(t); extra.push(t) } }
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms))
  const tabs = [...main.querySelectorAll('[role="tab"]')]
  for (const t of tabs.length ? tabs : [null]) {
    if (t) { t.click(); await wait(1300); take() }
    for (const b of [...main.querySelectorAll('button[aria-expanded="false"]')].slice(0, 12)) { if (b.getAttribute('aria-controls')?.startsWith('faq-')) continue; b.click(); await wait(450); take() }
  }
  // and scroll-driven sections (a step per scroll, as on Operating Models): scroll down once, picking up each step
  for (let y = 0; y < document.documentElement.scrollHeight; y += Math.round(innerHeight * 0.6)) { scrollTo(0, y); await wait(180); take() }
  const more = extra.length ? `<div>${extra.map((t) => `<p>${t.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`).join('')}</div>` : ''
  const faq = [...document.querySelectorAll('button[aria-controls^="faq-"]')].map((b) => ({ q: b.textContent.trim(), a: document.getElementById(b.getAttribute('aria-controls'))?.textContent.trim() ?? '' })).filter((x) => x.a)
  return { title: document.title, desc: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '', html: (root.innerHTML + more).replace(/\s+/g, ' '), faq }
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`
const done = []
for (const r of routes) {
  // a page can come out empty on the build machine (no graphics card: a 3D scene may fail and take the page down a moment
  // later), so try it up to 3 times, logging its errors, before giving up
  let x = { html: '' }
  for (let attempt = 1; attempt <= 3 && x.html.length < 200; attempt++) {
    const page = await browser.newPage()
    page.on('pageerror', (e) => console.log(`  ${r}: ${e.message}`))
    // never count the build's own visits in Google Analytics
    await page.setRequestInterception(true)
    page.on('request', (q) => (/googletagmanager\.com|google-analytics\.com|analytics\.google\.com/.test(q.url()) ? q.abort() : q.continue()))
    await page.setViewport({ width: 1440, height: 900 })
    console.log(`pre-rendering ${r}${attempt > 1 ? ` (try ${attempt})` : ''}`)
    // wait for the page to load and its content to be drawn, not for the network to go quiet (a page with live
    // animation may never go quiet, especially on a build machine with no graphics card)
    await page.goto(`http://localhost:${port}${r}`, { waitUntil: 'load', timeout: 90000 })
    await page.waitForFunction(() => (document.querySelector('main')?.textContent.trim().length ?? 0) > 100, { timeout: 60000 })
    await new Promise((ok) => setTimeout(ok, 1500))
    x = await page.evaluate(extract).catch(() => ({ html: '' }))
    await page.close()
  }
  if (x.html.length < 200) throw new Error(`pre-render: ${r} came out (nearly) empty`)
  const head = [
    `<link rel="canonical" href="${pageUrl(r)}" />`,
    `<meta property="og:type" content="website" />`, `<meta property="og:site_name" content="Finism" />`,
    `<meta property="og:title" content="${esc(x.title)}" />`, `<meta property="og:description" content="${esc(x.desc)}" />`,
    `<meta property="og:url" content="${pageUrl(r)}" />`, `<meta name="twitter:card" content="summary" />`,
    ld(ORG),
    ...(x.faq.length ? [ld({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: x.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) })] : []),
  ].join('\n    ')
  const html = shell
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(x.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(x.desc)}" />`)
    .replace('</head>', `    ${head}\n  </head>`)
    // the text, visually hidden (never seen by visitors); the app replaces it as soon as it starts
    .replace('<div id="root"></div>', `<div id="root"><div style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap">${x.html}</div></div>`)
  if (html === shell) throw new Error('pre-render: index.html markers not found')
  const dir = r === '/' ? DIST : join(DIST, r)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), html)
  if (r !== '/') writeFileSync(join(DIST, r.slice(1) + '.html'), html)
  done.push({ r, title: x.title, desc: x.desc, chars: x.html.replace(/<[^>]+>/g, '').length })
}
await browser.close(); server.close()

const today = new Date().toISOString().slice(0, 10)
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${done.map((d) => `  <url><loc>${pageUrl(d.r)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`)
writeFileSync(join(DIST, 'robots.txt'), `# Everyone, search engines and AI crawlers included, is welcome to read this site.\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
writeFileSync(join(DIST, 'llms.txt'), `# Finism\n\n> ${ORG.description}\n\nBased in Bengaluru, India. Contact: contact@finismsolutions.com\n\n## Pages\n\n${done.map((d) => `- [${d.title.replace(/ \| Finism$/, '')}](${pageUrl(d.r)}): ${d.desc}`).join('\n')}\n`)
for (const d of done) console.log(`${d.r.padEnd(40)} ${String(d.chars).padStart(6)} chars  ${d.title}`)
console.log(`pre-rendered ${done.length} pages; wrote sitemap.xml, robots.txt, llms.txt`)
