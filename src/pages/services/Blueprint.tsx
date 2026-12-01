import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import Photo, { photos } from '../../components/Photo'
import consultingImg from '../../assets/landing/journey-photo.jpg'
import Magnetic from '../../components/Magnetic'
import { matrix, stages } from '../../content'

// THE GCC BLUEPRINT. A pinned, scroll-driven construction: an empty blueprint -> strategy (foundation) -> setup (frame)
// -> talent -> workspace -> infrastructure -> operations -> governance -> a complete GCC -> it collapses into one compact
// core that becomes the call to action. Scroll progress `p` (0..1) is the only clock; scrolling back un-builds it.
// Units: container-width percentages (cqw) on a 100 x 62.5 stage, so everything scales together. Motion values only.

const c01 = (v: number) => Math.min(1, Math.max(0, v))
const ease = (t: number) => t * t * (3 - 2 * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const win = (p: number, a: number, b: number) => ease(c01((p - a) / (b - a)))
const CX = 50, CY = 31.25
// Desktop is a 100 x 62.5 stage. Phones get a tall stage (y stretched by sy) with larger modules (k) so it stays legible.
// (Set once per render by <Blueprint>; only one exists at a time.)
const DESK = { sy: 1, k: 1, H: 62.5, big: 3.2 }
const PHONE = { sy: 1.55, k: 2, H: 96.875, big: 2.6 } // shorter stage + smaller modules: no overlaps, fits one screen
let G = DESK
const Y = (v: number) => v * G.sy
const cyv = () => CY * G.sy

type Key = 'talent' | 'workspace' | 'infrastructure' | 'operations' | 'consulting' | 'governance'
type Mod = { k: Key; n: number; row: number; x: number; y: number; from: [number, number, number]; w: [number, number]; show: [number, number]; photo?: keyof typeof photos; img?: string; big?: boolean; up?: boolean }
// Built clockwise from the top, one module at a time; its number, its arrival and its details card in the story column
// always go together (each card shows from the moment its module starts arriving until the next one starts).
const mods: Mod[] = [
  { k: 'talent', n: 1, row: 0, x: 50, y: 8, from: [0, -16, 0.9], w: [0.12, 0.2], show: [0.16, 0.28], photo: 'team' },
  { k: 'operations', n: 2, row: 3, x: 78, y: 18, from: [26, -8, 0.9], w: [0.24, 0.32], show: [0.28, 0.38], photo: 'operations' },
  { k: 'governance', n: 3, row: 5, x: 78, y: 45, from: [26, 12, 0.9], w: [0.34, 0.42], show: [0.38, 0.48], photo: 'towers', up: true },
  { k: 'consulting', n: 4, row: 4, x: 50, y: 54.5, from: [0, 16, 0.9], w: [0.44, 0.52], show: [0.48, 0.58], img: consultingImg, up: true },
  { k: 'infrastructure', n: 5, row: 2, x: 22, y: 45, from: [-26, 10, 0.9], w: [0.54, 0.62], show: [0.58, 0.68], photo: 'servers', up: true },
  { k: 'workspace', n: 6, row: 1, x: 22, y: 18, from: [0, 0, 1], w: [0.64, 0.76], show: [0.68, 0.8], photo: 'workspace', big: true },
]

function layout(v: number, m: Mod) {
  const c = 0 // the finished system stays assembled (no collapse)
  let x: number, y: number, s: number, o: number, b: number
  if (m.big) { // the workspace image arrives huge, then becomes its module: one object changing role
    const fade = win(v, m.w[0], m.w[0] + 0.03), travel = win(v, m.w[0] + 0.04, m.w[1])
    x = (CX - m.x) * (1 - travel); y = (cyv() - Y(m.y)) * (1 - travel); s = lerp(G.big, 1, travel); o = fade; b = lerp(4, 0, fade)
  } else {
    const e = win(v, m.w[0], m.w[1])
    x = m.from[0] * (1 - e); y = m.from[1] * (1 - e); s = lerp(m.from[2], 1, e); o = e; b = lerp(4, 0, e)
  }
  return { x: x * (1 - c) + (CX - m.x) * c, y: y * (1 - c) + (cyv() - Y(m.y)) * c, s: s * (1 - 0.75 * c), o: o * (1 - c), b }
}

const useW = (p: MotionValue<number>, a: number, b: number) => useTransform(p, (v) => win(v, a, b))

// ---------- modules ----------
function Glyph({ k }: { k: Key }) {
  return (
    <svg aria-hidden viewBox="0 0 120 70" className="absolute inset-0 h-full w-full">
      {k === 'consulting' ? (
        <g fill="none" stroke="#cdb8ff" strokeWidth="1.2">
          <path d="M14 35 C 34 35, 34 18, 56 18 S 84 12, 96 12" strokeOpacity=".4" /><path d="M14 35 C 34 35, 34 18, 56 18 S 84 35, 96 35" stroke="#a78bfa" strokeWidth="2" />
          <path d="M14 35 C 34 35, 34 54, 56 54 S 84 58, 96 58" strokeOpacity=".4" />
          <circle cx="14" cy="35" r="4" fill="#6D3FC0" /><circle cx="96" cy="35" r="3" fill="#fff" /><circle cx="96" cy="12" r="2.5" fill="#fff" fillOpacity=".5" /><circle cx="96" cy="58" r="2.5" fill="#fff" fillOpacity=".5" />
        </g>
      ) : (
        <g fill="none" stroke="#cdb8ff">
          <ellipse cx="60" cy="35" rx="40" ry="26" strokeOpacity=".35" /><ellipse cx="60" cy="35" rx="24" ry="15" strokeOpacity=".6" strokeDasharray="2 3" />
          {[0, 1, 2, 3, 4, 5].map((i) => { const a = (i * 60 - 90) * Math.PI / 180; return <circle key={i} cx={60 + Math.cos(a) * 40} cy={35 + Math.sin(a) * 26} r="2.4" fill="#fff" stroke="none" /> })}
          <circle cx="60" cy="35" r="7" fill="#6D3FC0" stroke="none" />
        </g>
      )}
    </svg>
  )
}

function Module({ m, p, stage, pick, sel }: { m: Mod; p: MotionValue<number>; stage: RefObject<HTMLDivElement | null>; pick: (k: Key | null) => void; sel: boolean }) {
  const L = useTransform(p, (v) => layout(v, m))
  const x = useTransform(L, (l) => `${l.x}cqw`), y = useTransform(L, (l) => `${l.y}cqw`)
  const scale = useTransform(L, (l) => l.s), opacity = useTransform(L, (l) => l.o)
  const filter = useTransform(L, (l) => (l.b < 0.1 ? 'none' : `blur(${l.b.toFixed(1)}px)`))
  const live = useTransform(p, (v) => (v > 0.76 ? 'auto' : 'none'))
  const wipe = useTransform(p, (v) => `inset(0 ${(1 - (m.big ? win(v, m.w[0], m.w[0] + 0.05) : win(v, m.w[0], m.w[0] + 0.035))) * 100}% 0 0)`) // the photograph is drawn into its plane
  const [name] = matrix[m.row]
  const big = G.k === 1

  const on = (el: HTMLElement | null, yes: boolean) => {
    if (!el || !stage.current) return
    if (yes) { stage.current.dataset.focus = m.k; el.setAttribute('data-on', '') } else { delete stage.current.dataset.focus; el.removeAttribute('data-on') }
  }
  return (
    <motion.div
      style={{ x, y, scale, opacity, filter, left: `${m.x}cqw`, top: `${Y(m.y)}cqw`, zIndex: m.big ? 30 : 10, pointerEvents: live, width: `${(G.k > 1 ? 15 : 19) * G.k}cqw` }}
      className="absolute -translate-x-1/2 -translate-y-1/2"
    >
      <div
        style={{ height: `${(G.k > 1 ? 7.6 : 11.5) * G.k}cqw`, borderRadius: `${G.k}cqw` }}
        className={`bp-mod relative cursor-pointer select-none overflow-hidden [-webkit-touch-callout:none] border transition-[border-color,box-shadow] duration-300 ${sel ? 'border-[#ffd166] !shadow-[0_0_0_2px_rgb(255_209_102/.35),0_2cqw_3cqw_-1.5cqw_rgb(0_0_0/.55)]' : 'border-white/25'} bg-[#2d1a52] shadow-[0_2cqw_3cqw_-1.5cqw_rgb(0_0_0/.55)] [translate:calc(var(--px,0)*.5cqw)_calc(var(--py,0)*.4cqw)]`}
        onPointerEnter={(e) => { if (e.pointerType !== 'mouse') return; on(e.currentTarget, true); pick(m.k) }}
        onClick={() => pick(m.k)} onContextMenu={(e) => e.preventDefault()}
        onPointerLeave={(e) => { on(e.currentTarget, false); if (e.pointerType === 'mouse') pick(null); e.currentTarget.style.setProperty('--px', '0'); e.currentTarget.style.setProperty('--py', '0') }}
        onPointerMove={(e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--px', String((e.clientX - r.left) / r.width - 0.5)); e.currentTarget.style.setProperty('--py', String((e.clientY - r.top) / r.height - 0.5)) }}
      >
        {m.photo || m.img ? (
          <motion.div style={{ clipPath: wipe }} className="absolute inset-[-4%] [translate:calc(var(--px,0)*-.7cqw)_calc(var(--py,0)*-.5cqw)]">
            <div className="h-full w-full">{m.photo ? <Photo photo={m.photo} sizes="30vw" className="saturate-[.8]" /> : <img alt="" src={m.img} className="h-full w-full object-cover saturate-[.8]" />}</div>
          </motion.div>
        ) : <Glyph k={m.k} />}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-deep/20 to-transparent" />
        <div aria-hidden className="absolute rounded-[.5cqw] border border-white/15" style={{ inset: `${0.8 * G.k}cqw` }} />
        <div className="absolute text-white" style={{ left: `${1.2 * G.k}cqw`, right: `${1.2 * G.k}cqw`, bottom: `${G.k}cqw` }}>
          <span className="block tracking-[0.18em] text-white/60" style={{ fontSize: `max(10px, ${(big ? 1 : 0.85) * G.k}cqw)` }}>0{m.n}</span>
          <span className="block font-sans font-medium leading-tight" style={{ fontSize: `max(${big ? 13 : 12}px, ${(big ? 1.75 : 1.5) * G.k}cqw)` }}>{name}</span>
        </div>
      </div>
    </motion.div>
  )
}

// ---------- structure layers (SVG) ----------
function Draw({ p, a, b, d, className = '', stroke = '#3b1f70', sw = 0.12, op = 0.35, dash, forKey }: { p: MotionValue<number>; a: number; b: number; d: string; className?: string; stroke?: string; sw?: number; op?: number; dash?: string; forKey?: string }) {
  const pathLength = useW(p, a, b)
  const opacity = useTransform(pathLength, (v) => (v > 0 ? op : 0))
  return <g data-for={forKey}><motion.path d={d} style={{ pathLength, opacity }} fill="none" stroke={stroke} strokeWidth={sw} strokeDasharray={dash} className={className} /></g>
}

const talentPts = [[44, 17], [50, 16], [56, 17], [47, 21], [53, 21], [41, 22], [59, 22], [50, 24], [45, 25], [55, 25], [38, 19], [62, 19]]
const talentLinks = [[0, 1], [1, 2], [0, 3], [1, 3], [1, 4], [2, 4], [3, 5], [4, 6], [3, 7], [4, 7], [7, 8], [7, 9], [5, 10], [6, 11], [0, 10], [2, 11]]
const routePath = (m: Mod) => (m.x === 50 ? `M${m.x} ${Y(m.y)} L${CX} ${cyv()}` : `M${m.x} ${Y(m.y)} Q${CX} ${Y(m.y)} ${CX} ${cyv()}`)
const ringLinks = (): [Mod['k'], Mod['k'], string][] => [
  ['workspace', 'infrastructure', `M22 ${Y(18)} L22 ${Y(45)}`], ['operations', 'governance', `M78 ${Y(18)} L78 ${Y(45)}`],
  ['talent', 'workspace', `M50 ${Y(8)} Q22 ${Y(8)} 22 ${Y(18)}`], ['talent', 'operations', `M50 ${Y(8)} Q78 ${Y(8)} 78 ${Y(18)}`],
  ['consulting', 'infrastructure', `M50 ${Y(54.5)} Q22 ${Y(54.5)} 22 ${Y(45)}`], ['consulting', 'governance', `M50 ${Y(54.5)} Q78 ${Y(54.5)} 78 ${Y(45)}`],
]

function TalentNode({ p, i }: { p: MotionValue<number>; i: number }) {
  const fx = talentPts[i][0], fy = Y(talentPts[i][1])
  const e = useW(p, 0.1 + i * 0.006, 0.2 + i * 0.004)
  const cx = useTransform(e, (t) => lerp(CX + (fx - CX) * 6, fx, t)), cy = useTransform(e, (t) => lerp(cyv() + (fy - cyv()) * 6, fy, t))
  return <motion.circle cx={cx} cy={cy} r={0.55} fill="#6d3fc0" style={{ opacity: e }} />
}
function TalentLink({ p, a, b }: { p: MotionValue<number>; a: number; b: number }) {
  const o = useW(p, 0.18, 0.25)
  const x1 = talentPts[a][0], y1 = Y(talentPts[a][1]), x2 = talentPts[b][0], y2 = Y(talentPts[b][1])
  return <motion.line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#8b6ad0" strokeWidth=".1" style={{ opacity: useTransform(o, (v) => v * 0.55) }} />
}

function Structure({ p }: { p: MotionValue<number> }) {
  // the finished system: everything settles, then a pulse runs out from the core and every route lights once
  const done = useW(p, 0.8, 0.9)
  const scale = 1, opacity = 1
  const plate = useW(p, 0.08, 0.2)
  const plateS = useTransform(plate, (v) => lerp(0.6, 1, v))
  const planeA = useW(p, 0.64, 0.74), planeB = useW(p, 0.44, 0.54)
  const planeAx = useTransform(planeA, (v) => (1 - v) * -30), planeBy = useTransform(planeB, (v) => (1 - v) * 12)
  const sig = useTransform(p, (v) => win(v, 0.72, 0.8) * (1 - 0.75 * win(v, 0.82, 0.88)))
  const ring = useW(p, 0.68, 0.78)
  return (
    <motion.g style={{ scale, opacity, transformBox: 'fill-box', transformOrigin: 'center' }}>
      {/* strategy: a foundation plate */}
      <motion.g style={{ opacity: plate, scale: plateS, transformBox: 'fill-box', transformOrigin: 'center' }}>
        <rect x="19" y={Y(9)} width="62" height={Y(44)} rx="1.5" fill="rgb(255 255 255 / .6)" stroke="#3b1f70" strokeOpacity=".22" strokeWidth=".15" />
        <rect x="23" y={Y(13)} width="54" height={Y(36)} rx="1" fill="none" stroke="#6d3fc0" strokeOpacity=".35" strokeWidth=".12" strokeDasharray="1 1.4" />
      </motion.g>
      {/* setup: a structural frame grows around it */}
      <Draw p={p} a={0.2} b={0.3} d={`M9 ${Y(9)} V${Y(3)} H17`} op={0.7} sw={0.22} /><Draw p={p} a={0.21} b={0.31} d={`M83 ${Y(3)} H91 V${Y(9)}`} op={0.7} sw={0.22} />
      <Draw p={p} a={0.22} b={0.32} d={`M91 ${Y(53)} V${Y(59)} H83`} op={0.7} sw={0.22} /><Draw p={p} a={0.23} b={0.33} d={`M17 ${Y(59)} H9 V${Y(53)}`} op={0.7} sw={0.22} />
      <Draw p={p} a={0.24} b={0.34} d={`M9 ${Y(9)} V${Y(53)}`} op={0.22} dash="1 1.2" /><Draw p={p} a={0.24} b={0.34} d={`M91 ${Y(9)} V${Y(53)}`} op={0.22} dash="1 1.2" />
      {/* workspace: architectural planes slide in and lock */}
      <motion.polygon points={`4,${Y(22)} 34,${Y(22)} 34,${Y(42)} 4,${Y(42)}`} fill="rgb(109 63 192 / .05)" stroke="#3b1f70" strokeOpacity=".2" strokeWidth=".12" style={{ x: planeAx, opacity: planeA }} data-for="workspace" />
      <motion.polygon points={`28,${Y(50)} 72,${Y(50)} 72,${Y(56)} 28,${Y(56)}`} fill="rgb(109 63 192 / .05)" stroke="#3b1f70" strokeOpacity=".2" strokeWidth=".12" style={{ y: planeBy, opacity: planeB }} />
      {/* talent: nodes arrive from beyond the edges and assemble */}
      <g data-for="talent">{talentLinks.map(([a, b]) => <TalentLink key={`${a}-${b}`} p={p} a={a} b={b} />)}{talentPts.map((_, i) => <TalentNode key={i} p={p} i={i} />)}</g>
      {/* infrastructure: routes draw themselves */}
      {mods.map((m) => <Draw key={m.k} p={p} a={m.w[1] - 0.02} b={m.w[1] + 0.06} d={routePath(m)} stroke="#6d3fc0" sw={0.16} op={0.7} className="[filter:drop-shadow(0_0_.35px_#a78bfa)]" forKey={m.k} />)}
      {ringLinks().map(([a, b, d]) => <Draw key={d} p={p} a={0.74} b={0.8} d={d} stroke="#6d3fc0" sw={0.12} op={0.35} dash="0.8 1" forKey={`${a} ${b}`} />)}
      {/* operations: signals travel the routes */}
      <motion.g style={{ opacity: sig }}>
        {mods.map((m, i) => (
          <g key={m.k} data-for={m.k}><circle r=".5" fill="#6d3fc0"><animateMotion dur={`${3 + (i % 3) * 0.7}s`} begin={`${i * 0.5}s`} repeatCount="indefinite" path={routePath(m)} keyPoints="1;0" keyTimes="0;1" calcMode="linear" /></circle></g>
        ))}
      </motion.g>
      {/* governance: a control ring closes around everything */}
      <motion.circle cx={CX} cy={cyv()} r={G.k > 1 ? 47 : 38} fill="none" stroke="#a78bfa" strokeWidth=".22" style={{ pathLength: ring, opacity: useTransform(ring, (v) => (v > 0 ? 0.8 : 0)) }} data-for="governance" />
      <motion.circle cx={CX} cy={cyv()} r={9.5 * G.k * 0.8} fill="none" stroke="#a78bfa" strokeWidth=".15" strokeDasharray="1 1" style={{ pathLength: ring, opacity: useTransform(ring, (v) => (v > 0 ? 0.7 : 0)) }} data-for="governance" />
      {/* complete: one wave runs out from the core across the whole system, and the routes glow gold */}
      <motion.circle cx={CX} cy={cyv()} fill="none" stroke="#e0a92e" strokeWidth=".22" style={{ r: useTransform(done, (v) => 6 + ((G.k > 1 ? 47 : 38) - 6) * v), opacity: useTransform(done, (v) => (v > 0 && v < 1 ? 0.7 * (1 - v) : 0)) }} />
      <motion.g style={{ opacity: useTransform(done, (v) => 0.9 * v) }}>
        {mods.map((m) => <path key={m.k} d={routePath(m)} fill="none" stroke="#e0a92e" strokeWidth=".22" className="[filter:drop-shadow(0_0_.5px_#ffd166)]" />)}
      </motion.g>
    </motion.g>
  )
}

// ---------- text ----------
// as each module lands, its details stay up for a beat in the story column (hover shows them on the drawing at the end)
function Detail({ p, m, forced }: { p: MotionValue<number>; m: Mod; forced: boolean }) {
  const o = useTransform(p, (v) => Math.min(win(v, m.show[0] - 0.015, m.show[0] + 0.01), 1 - win(v, m.show[1] - 0.015, m.show[1])))
  const y = useTransform(o, (v) => (1 - v) * 10)
  const [name, ...rest] = matrix[m.row]
  return (
    <motion.div style={forced ? { opacity: 1, y: 0 } : { opacity: o, y }} className="absolute inset-x-0 top-0 rounded-2xl border border-[#3b1f70]/10 bg-white p-3 shadow-[0_18px_40px_-22px_rgba(59,31,112,.45)] md:p-4">
      <p className="flex items-baseline gap-2 font-sans text-[15px] font-medium text-ink md:text-[17px]"><span className="tabular-nums text-[11px] tracking-[.18em] text-[#c99317]">0{m.n}</span>{name}</p>
      <dl className="mt-1.5 space-y-1 text-[12px] leading-snug md:mt-2 md:space-y-1.5 md:text-[13.5px]">
        {['Strategy', 'Setup', 'Operate'].map((st, i) => <div key={st} className="flex gap-2"><dt className="w-[4.6rem] shrink-0 pt-px text-[10px] uppercase tracking-[.14em] text-purple md:text-[11px]">{st}</dt><dd className="text-ink/80">{rest[i]}</dd></div>)}
      </dl>
    </motion.div>
  )
}

function Caption({ p, a, b, t, s }: { p: MotionValue<number>; a: number; b: number; t: string; s: string }) {
  const o = useTransform(p, (v) => Math.min(win(v, a, a + 0.04), 1 - win(v, b - 0.04, b)))
  const y = useTransform(p, (v) => (1 - win(v, a, a + 0.05)) * 12 - win(v, b - 0.04, b) * 8)
  return (
    <motion.div style={{ opacity: o, y }} className="absolute inset-x-0 top-0">
      <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-normal leading-[1.1] !text-deep">{t}</h2>
      {s && <p className="mt-2 max-w-md text-sm text-muted">{s}</p>}
    </motion.div>
  )
}

function Rail({ p }: { p: MotionValue<number> }) {
  const order = [...mods].sort((x, y) => x.n - y.n)
  return (
    <div aria-hidden className="absolute bottom-6 left-1/2 flex w-[min(86vw,40rem)] -translate-x-1/2 gap-1.5">
      {order.map((m) => <RailStep key={m.k} p={p} m={m} />)}
    </div>
  )
}
function RailStep({ p, m }: { p: MotionValue<number>; m: Mod }) {
  const fill = useTransform(p, (v) => win(v, m.w[0], m.w[1]))
  const on = useTransform(p, (v) => (v >= m.show[0] - 0.015 && v < m.show[1] ? 1 : 0.45))
  return (
    <motion.div className="flex-1" style={{ opacity: on }}>
      <div className="h-[3px] overflow-hidden rounded-full bg-[#3b1f70]/12"><motion.div className="h-full origin-left bg-purple" style={{ scaleX: fill }} /></div>
      <p className="mt-2 truncate text-[10px] uppercase tracking-[0.14em] text-deep md:text-[11px]"><span className="tabular-nums text-[#c99317]">0{m.n}</span><span className="ml-1.5 hidden sm:inline">{matrix[m.row][0]}</span></p>
    </motion.div>
  )
}

function useNarrow() {
  const [narrow, setNarrow] = useState(() => matchMedia('(max-width: 767px)').matches)
  useEffect(() => {
    const mq = matchMedia('(max-width: 767px)'); const s = () => setNarrow(mq.matches)
    mq.addEventListener('change', s); return () => mq.removeEventListener('change', s)
  }, [])
  return narrow
}

const cta = { label: 'Take the Readiness Check', to: '/plan-your-gcc/readiness-check' }

// phones / reduced motion: the finished blueprint as a vertical build, no pinning
function BlueprintStatic() {
  return (
    <section data-no-dot className="bg-pale px-6 py-20 text-ink">
      <p className="eyebrow">The GCC blueprint</p>
      <h2 className="mt-4 max-w-xl text-[clamp(2rem,6vw,3rem)] font-normal leading-[1.1]">Strategy, setup, operate: <em>one system, built in order.</em></h2>
      <ol className="relative mx-auto mt-12 max-w-2xl space-y-8 border-l border-[#3b1f70]/20 pl-8">
        {[...mods].sort((a, b) => a.w[0] - b.w[0]).map((m) => (
          <li key={m.k} className="relative">
            <span aria-hidden className="absolute -left-[2.45rem] top-2 h-3 w-3 rounded-full bg-purple" />
            <div className="overflow-hidden rounded-2xl border border-[#3b1f70]/10 bg-white">
              {m.photo && <div className="aspect-[16/8]"><Photo photo={m.photo} sizes="90vw" className="saturate-[.8]" /></div>}
              <div className="p-5">
                <h3 className="font-sans text-2xl font-medium">{matrix[m.row][0]}</h3>
                <dl className="mt-3 space-y-2 text-sm">
                  {stages.map((st, i) => <div key={st.n}><dt className="text-xs uppercase tracking-[0.14em] text-purple">{st.title}</dt><dd className="text-ink/80">{matrix[m.row][i + 1]}</dd></div>)}
                </dl>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-14 text-center">
        <p className="font-sans text-2xl text-deep">One partner who owns it all, from first decision to scale.</p>
        <Link to={cta.to} className="mt-6 inline-flex rounded-full bg-purple px-6 py-3.5 text-[15px] font-medium text-white">{cta.label} →</Link>
      </div>
    </section>
  )
}

export default function Blueprint(): ReactNode {
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const { scrollYProgress: p } = useScroll({ target: root, offset: ['start start', 'end end'] }) // the hand-off dot lands as it pins; the build starts from it
  const still = !!useReducedMotion()
  const narrow = useNarrow()
  G = narrow ? PHONE : DESK
  const k = G.k

  // perspective: the blueprint starts laid back and settles flat as it completes
  const gridO = useTransform(p, (v) => lerp(0.35, 0.7, win(v, 0, 0.3)))
  // the pen: the bead that fell in from the stage path draws the axis down to the centre, then the cross opens outward
  const down = useW(p, 0, 0.05), open = useW(p, 0.045, 0.1)
  const vLen = useTransform([down, open] as MotionValue<number>[], ([a, b]: number[]) => 0.5 * a + 0.5 * b)
  const axesO = useTransform(p, (v) => 0.5 - 0.3 * win(v, 0.1, 0.3))
  const beadY = useTransform(down, (v) => lerp(Y(3), cyv(), v))
  const dotO = useTransform(p, (v) => 1 - win(v, 0.07, 0.11))
  const coreS = useTransform(p, (v) => lerp(0.05, 1, win(v, 0.08, 0.22)) * (1 + 0.06 * Math.sin(Math.PI * win(v, 0.8, 0.9))))
  const coreO = useTransform(p, (v) => win(v, 0.08, 0.14))
  const ctaO = useW(p, 0.8, 0.88), ctaY = useTransform(ctaO, (v) => (1 - v) * 14)
  const ctaLive = useTransform(p, (v) => (v > 0.82 ? 'auto' : 'none'))
  // at the end the system is explorable: hover (mouse) or tap a module to read it in the story column (nothing until then)
  const [end, setEnd] = useState(false)
  const [picked, setPicked] = useState<Key | null>(null)
  useMotionValueEvent(p, 'change', (v) => { const e = v > 0.81; setEnd((o) => (o === e ? o : e)) })

  if (still) return <BlueprintStatic />

  return (
    <div ref={root} style={{ height: narrow ? '640vh' : '860vh' }} data-no-dot>
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden bg-pale px-6 pb-20 pt-24 md:grid md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] md:items-center md:gap-8 md:px-[max(2rem,calc(50%-40rem))] md:pt-20">
        {/* the story, told in the left column (never over the drawing) */}
        <div className="relative z-30 shrink-0">
          <p className="eyebrow mb-3">Six capabilities</p>
          <div className="relative h-[6.6rem] md:h-[14rem]">
            <Caption p={p} a={-0.1} b={0.8} t="Six capabilities run across all three stages." s="" />
            <motion.div style={{ opacity: ctaO, y: ctaY, pointerEvents: ctaLive }} className="absolute inset-x-0 top-0 z-10">
              <h2 className="text-[clamp(1.3rem,2.2vw,2rem)] font-normal leading-[1.12] !text-deep">One partner who owns it all, <span className="text-purple">from first decision to scale.</span></h2>
              <div className="mt-3 md:mt-5"><Magnetic><Link to={cta.to} className="group inline-flex items-center gap-2 rounded-full bg-[#ffd166] px-5 py-3 text-[14px] font-semibold text-ink md:px-6 md:py-3.5 md:text-[15px]">{cta.label} <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span></Link></Magnetic></div>
            </motion.div>
          </div>
          <div className="relative h-[6.6rem] md:mt-2 md:h-[10rem]">{mods.map((m) => <Detail key={m.k} p={p} m={m} forced={end && picked === m.k} />)}</div>
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center md:h-full">
        <motion.div ref={stage} data-bp-stage style={{ aspectRatio: `100 / ${G.H}` }} className={`bp relative [container-type:inline-size] ${narrow ? 'w-[min(94vw,calc((100svh-27rem)*1.03))]' : 'w-[min(100%,calc((100svh-9.5rem)*1.6))]'}`}>
          <motion.div aria-hidden style={{ opacity: gridO, backgroundImage: 'linear-gradient(rgb(59 31 112 / .07) 1px, transparent 1px), linear-gradient(90deg, rgb(59 31 112 / .07) 1px, transparent 1px)', backgroundSize: '3.125cqw 3.125cqw', maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 80%)' }} className="absolute -inset-[10%]" />
          <svg aria-hidden viewBox={`0 0 100 ${G.H}`} className="absolute inset-0 h-full w-full overflow-visible">
            <defs><radialGradient id="bp-bead" cx=".5" cy=".5" r=".5" fx=".34" fy=".3"><stop offset="0" stopColor="#fffaf0" /><stop offset=".16" stopColor="#ffe9ad" /><stop offset=".45" stopColor="#ffd166" /><stop offset=".82" stopColor="#e3a52b" /><stop offset="1" stopColor="#b9801a" /></radialGradient></defs>
            <motion.path d={`M${CX} ${cyv()} H6`} stroke="#3b1f70" strokeWidth=".1" strokeDasharray="1 1.2" style={{ pathLength: open, opacity: axesO }} fill="none" />
            <motion.path d={`M${CX} ${cyv()} H94`} stroke="#3b1f70" strokeWidth=".1" strokeDasharray="1 1.2" style={{ pathLength: open, opacity: axesO }} fill="none" />
            <motion.path d={`M50 ${Y(3)} V${Y(59)}`} stroke="#3b1f70" strokeWidth=".14" strokeDasharray="1 1.2" style={{ pathLength: vLen, opacity: axesO }} fill="none" />
            <g style={{ opacity: 'var(--bp-dot, 1)' }}><motion.circle cx={CX} cy={beadY} r={0.55 * k} fill="url(#bp-bead)" style={{ opacity: dotO }} /></g>
            <Structure p={p} />
          </svg>

          <motion.div style={{ scale: coreS, opacity: coreO, width: `${13 * k}cqw`, height: `${9 * k}cqw`, borderRadius: `${1.4 * k}cqw` }} className="bp-core absolute left-1/2 top-1/2 z-20 grid -translate-x-1/2 -translate-y-1/2 place-items-center bg-purple text-white shadow-[0_0_0_.6cqw_rgb(109_63_192/.18)]">
            <span className="text-center font-sans font-medium leading-none" style={{ fontSize: `${2.2 * k}cqw` }}>GCC<span className="block font-normal tracking-[.2em] text-white/70" style={{ fontSize: `${0.85 * k}cqw`, marginTop: `${0.5 * k}cqw` }}>CORE</span></span>
          </motion.div>

          {mods.map((m) => <Module key={m.k} m={m} p={p} stage={stage} pick={setPicked} sel={end && picked === m.k} />)}
        </motion.div>
        </div>
        <Rail p={p} />
      </div>
    </div>
  )
}
