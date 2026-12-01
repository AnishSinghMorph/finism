// ENTERPRISE-GRADE DELIVERY, SIZED TO YOUR SCALE: one field, three scales.
// ~5k lit 3D spheres in the site's colours re-form as the section holds: one centre (mid and small-scale) -> the same
// centre repeated five times from one blueprint (PE-backed) -> one structured globe (enterprise). Through every shape one gold particle stays fixed at the
// centre: the same senior attention, whatever the size. Copy from the website content walkthrough ("Who we help").
import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Color, type Group, type InstancedMesh } from 'three'
import { motion, useTransform, type MotionValue } from 'motion/react'
import { A, u, fs } from './u'
import { HOLDS, holdStart, view, win } from './journey'
import { useJ } from './Live'
import { rich } from '../../components/rich'

const K = 4 // index of this scene's hold in HOLDS
const N = 2600
export const STAGES = [
  { t: 'Mid and small-scale', d: 'Finism owns the build end to end, a low-capital start, a path to full ownership.' },
  { t: 'PE-backed', d: 'A repeatable blueprint so each centre launches faster than the last.' },
  { t: 'Enterprise', d: 'Build fast at scale, or fix what is not working.' },
]

// ---------- the shapes (computed once) ----------
// One unit = a centre: a small core (the team) inside a tilted ring (its operating model). The story:
//   01 one centre            -> one unit
//   02 a portfolio           -> the same unit repeated five times (one blueprint), gold threads from the centre to each
//   03 an enterprise         -> everything becomes one structured globe; the gold becomes its equator
// Gold particles are "senior attention": they always run from the gold centre to the work.
const PALETTE: [number, number, number, number][] = [
  // r, g, b, share: one purple family (deep -> lavender -> lilac) so the shape reads as one body; gold is reserved for
  // the threads / equator ("senior attention") and is the only accent
  [0.36, 0.2, 0.66, 0.42], [0.55, 0.38, 0.85, 0.3], [0.78, 0.69, 0.97, 0.18], [0.0, 0.0, 0.0, 0.0], [1.0, 0.78, 0.33, 0.1], [1.0, 0.9, 0.7, 0.0],
]
function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) }
// a centre: a torus of spheres whose thickness swells and thins around the ring (a sweeping, living band, like
// fluid), with a few spheres trailing off the thin side. lastW carries that "fullness" out to the sizing below.
let lastW = 1
function unit(scale: number, _r: number, tilt: number): [number, number, number] {
  const a = Math.random() * Math.PI * 2
  const w = 0.5 + 0.5 * Math.sin(a + 0.6) // 0 thin .. 1 full
  lastW = w
  const ring = 100 * scale, tube = Math.abs(gauss()) * (5 + 21 * w) * scale, tp = Math.random() * Math.PI * 2
  const trail = w < 0.3 && Math.random() < 0.35 ? (1 + Math.random() * 0.35) : 1 // spray off the thin side
  const rad = (ring + Math.cos(tp) * tube) * trail
  const x = Math.cos(a) * rad, z = Math.sin(a) * rad, y = Math.sin(tp) * tube
  return [x, y * Math.cos(tilt) - z * Math.sin(tilt), y * Math.sin(tilt) + z * Math.cos(tilt)]
}
// every particle is a real lit sphere (instanced), sized from tiny to large, like a physical swarm
function buildData() {
  const S = new Float32Array(N * 3), Ac = new Float32Array(N * 3), B = new Float32Array(N * 3), C = new Float32Array(N * 3)
  const R = new Float32Array(N), size = new Float32Array(N), col = new Float32Array(N * 3)
  const hubs = Array.from({ length: 5 }, (_, k) => { const a = -Math.PI / 2 + (k / 5) * Math.PI * 2; return [Math.cos(a) * 300, Math.sin(a) * 190, Math.sin(a * 2) * 70] })
  for (let i = 0; i < N; i++) {
    const r = Math.random(); R[i] = r
    let pick = Math.random(), c = PALETTE[0]
    for (const p of PALETTE) { if (pick < p[3]) { c = p; break } pick -= p[3] }
    const gold = c === PALETTE[4] || c === PALETTE[5]
    col.set([c[0], c[1], c[2]], i * 3)
    // sizes: mostly small, some medium, a few large (a power curve), gold threads stay fine
    size[i] = gold ? 1.8 + Math.random() * 1.6 : 2.2 + Math.pow(Math.random(), 2.6) * 9
    S.set([(Math.random() - 0.5) * 1800, (Math.random() - 0.5) * 820, (Math.random() - 0.5) * 600], i * 3)
    Ac.set(unit(1.5, gold ? 0.9 : Math.random(), 0.95), i * 3)
    if (!gold) size[i] = 1.2 + Math.pow(Math.random(), 2.2) * (3 + 9 * lastW)
    const h = hubs[i % 5]
    if (gold) { const t = Math.random(); B.set([h[0] * t + gauss() * 2, h[1] * t + gauss() * 2, h[2] * t + gauss() * 2], i * 3) }
    else { const p = unit(0.8, Math.random(), 0.95); B.set([h[0] + p[0], h[1] + p[1], h[2] + p[2]], i * 3) }
    let x: number, y: number, z: number
    if (gold) { const a = Math.random() * Math.PI * 2; x = Math.cos(a) * 278; y = gauss() * 3; z = Math.sin(a) * 278 }
    else if (r < 0.45) { const lat = (Math.floor(Math.random() * 9) - 4) / 5 * (Math.PI / 2), a = Math.random() * Math.PI * 2; x = Math.cos(lat) * Math.cos(a) * 262; y = Math.sin(lat) * 262; z = Math.cos(lat) * Math.sin(a) * 262 }
    else { const zz = 1 - 2 * Math.random(), ph = Math.random() * Math.PI * 2, sq = Math.sqrt(1 - zz * zz), rad = 262 + gauss() * 7; x = sq * Math.cos(ph) * rad; y = zz * rad; z = sq * Math.sin(ph) * rad }
    C.set([x, y, z], i * 3)
  }
  return { S, A: Ac, B, C, R, size, col }
}

const sstep = (t: number) => t * t * (3 - 2 * t)
const stag = (t: number, r: number) => { const d = r * 0.3; return sstep(Math.min(1, Math.max(0, (t - d) / 0.7))) }

export function Field({ P, prog }: { P: MotionValue<number>; prog?: MotionValue<number> }) {
  const data = useMemo(buildData, [])
  const mesh = useRef<InstancedMesh>(null)
  const group = useRef<Group>(null)
  const cur = useRef({ t0: 0, t1: 0, t2: 0, rot: 0 })
  useEffect(() => {
    const m = mesh.current; if (!m) return
    const c = new Color()
    for (let i = 0; i < N; i++) { c.setRGB(data.col[i * 3], data.col[i * 3 + 1], data.col[i * 3 + 2]); m.setColorAt(i, c) }
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [data])
  useFrame(({ clock }, dt) => {
    const m = mesh.current; if (!m) return
    const p = P.get(), K0 = holdStart(K), T = (p - K0) / HOLDS[K].len, time = clock.elapsedTime
    const u2 = prog?.get() ?? 0 // phone: the section's own scroll progress
    const target = !rich ? { t0: 1, t1: 1, t2: 1, rot: 0 }
      : prog ? { t0: win(u2, -0.2, -0.02), t1: win(u2, 0.34, 0.52), t2: win(u2, 0.64, 0.82), rot: Math.max(0, u2) * 1.1 }
      : { t0: win(p, K0 - 1100, K0 - 380), t1: win(T, 0.26, 0.48), t2: win(T, 0.58, 0.82), rot: T * 1.1 }
    const k = 1 - Math.exp(-dt * 5), c = cur.current
    c.t0 += (target.t0 - c.t0) * k; c.t1 += (target.t1 - c.t1) * k; c.t2 += (target.t2 - c.t2) * k; c.rot += (target.rot - c.rot) * k
    const e = m.instanceMatrix.array as Float32Array
    const { S, A: Ac, B, C, R, size } = data
    for (let i = 0; i < N; i++) {
      const r = R[i], a = stag(c.t0, r), b = stag(c.t1, r), cc = stag(c.t2, r), j = i * 3
      let x = S[j] + (Ac[j] - S[j]) * a, y = S[j + 1] + (Ac[j + 1] - S[j + 1]) * a, z = S[j + 2] + (Ac[j + 2] - S[j + 2]) * a
      x += (B[j] - x) * b; y += (B[j + 1] - y) * b; z += (B[j + 2] - z) * b
      x += (C[j] - x) * cc; y += (C[j + 1] - y) * cc; z += (C[j + 2] - z) * cc
      // a soft arc while travelling, and a slow breathing drift
      const lift = (Math.sin(Math.PI * b) + Math.sin(Math.PI * cc)) * 30 * (r - 0.5), len = Math.hypot(x, y, z) || 1
      x += (x / len) * lift + Math.sin(time * 0.7 + r * 40) * 1.4
      y += (y / len) * lift + Math.cos(time * 0.6 + r * 31) * 1.4
      z += (z / len) * lift + Math.sin(time * 0.5 + r * 23) * 1.4
      const sc = size[i] * (0.25 + 0.75 * a), o = i * 16
      e[o] = sc; e[o + 1] = 0; e[o + 2] = 0; e[o + 3] = 0
      e[o + 4] = 0; e[o + 5] = sc; e[o + 6] = 0; e[o + 7] = 0
      e[o + 8] = 0; e[o + 9] = 0; e[o + 10] = sc; e[o + 11] = 0
      e[o + 12] = x; e[o + 13] = y; e[o + 14] = z; e[o + 15] = 1
    }
    m.instanceMatrix.needsUpdate = true
    // rings always face the viewer (a gentle sway only); only the globe turns all the way round, where it reads well
    if (group.current) { group.current.rotation.y = Math.sin(time * 0.18) * 0.22 * (1 - c.t2) + c.t2 * (time * 0.07); group.current.rotation.x = 0.18 }
  })
  return (
    <>
      {/* depth: the far side of each shape sinks into the section's colour; strong key light gives each sphere a lit side and a shadow side */}
      <fog attach="fog" args={['#241640', 1180, 1780]} />
      <ambientLight intensity={0.18} color="#cdb8ff" />
      <hemisphereLight args={['#efe8ff', '#1a1030', 0.45]} />
      <directionalLight position={[-600, 800, 900]} intensity={3.2} color="#ffffff" />
      <directionalLight position={[700, -200, -600]} intensity={1.6} color="#a98ddd" />
      <pointLight position={[0, 0, 0]} intensity={3} distance={460} decay={1.3} color="#ffd166" />
      <group ref={group}>
        <instancedMesh ref={mesh} args={[undefined, undefined, N]} frustumCulled={false}>
          <sphereGeometry args={[1, 20, 14]} />
          <meshStandardMaterial roughness={0.32} metalness={0.1} />
        </instancedMesh>
        {/* the constant: one gold sphere at the centre of every shape */}
        <mesh>
          <sphereGeometry args={[16, 40, 30]} />
          <meshStandardMaterial color="#ffd166" emissive="#ffb84a" emissiveIntensity={1.4} roughness={0.25} metalness={0.2} fog={false} />
        </mesh>
      </group>
    </>
  )
}

export default function ScaleScene({ P }: { P: MotionValue<number> }) {
  const K0 = holdStart(K), L = HOLDS[K].len
  const T = (p: number) => (p - K0) / L
  const e = [
    useJ(P, (p) => 1 - win(T(p), 0.3, 0.42), 1),
    useJ(P, (p) => win(T(p), 0.3, 0.42) * (1 - win(T(p), 0.62, 0.74)), 0),
    useJ(P, (p) => win(T(p), 0.62, 0.74), 0),
  ]
  const closing = useJ(P, (p) => win(T(p), 0.84, 0.96), 1)
  // stays hidden while Why India is held on screen (it would peek in below it), then fades up as it scrolls in
  const indiaEnd = holdStart(K - 1) + HOLDS[K - 1].len
  const show = useJ(P, (p) => win(p, indiaEnd - 40, indiaEnd + 220), 1)
  const closingY = useTransform(closing, (v) => `${(1 - v) * 18 * view.u}px`)
  const closingBlur = useTransform(closing, (v) => `blur(${(1 - v) * 6}px)`)

  // the field is built once, early (after the page has loaded and gone idle), so it is ready long before the section
  // arrives; it only draws frames while the section is near the screen
  const box = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
    const go = () => setReady(true)
    const id = w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 2500 }) : window.setTimeout(go, 1200)
    const el = box.current
    const io = el ? new IntersectionObserver(([en]) => setNear(en.isIntersecting), { rootMargin: '1600px 0px' }) : null
    if (el && io) io.observe(el)
    return () => { io?.disconnect(); clearTimeout(id) }
  }, [])

  return (
    <motion.div className="pointer-events-none absolute inset-0 z-[45]" style={{ opacity: show }}>
      <A x={200} y={5100} w={1115} reveal>
        <h2 className="!font-sans font-medium !tracking-normal" style={{ fontSize: fs(50, 30), lineHeight: 'normal' }}>
          <span className="!text-white">Enterprise-grade delivery, sized </span><span className="!text-purple">to your scale</span>
        </h2>
      </A>

      {/* the field */}
      <A x={700} y={5180} w={1220} h={780} className="pointer-events-none">
        <div ref={box} className="absolute inset-0" style={{ WebkitMaskImage: 'radial-gradient(ellipse 60% 62% at 50% 50%, #000 55%, transparent 100%)', maskImage: 'radial-gradient(ellipse 60% 62% at 50% 50%, #000 55%, transparent 100%)' }}>
          {ready && (
            <Canvas frameloop={near ? 'always' : 'never'} dpr={[1, 2]} gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }} camera={{ position: [0, 0, 1400], fov: 30, near: 10, far: 4000 }} style={{ position: 'absolute', inset: 0 }}>
              <Field P={P} />
            </Canvas>
          )}
        </div>
      </A>

      {/* the three scales, read as a list; the active one is bright and carries its line */}
      <A x={200} y={5290} w={520}>
        {STAGES.map((s, i) => (
          <motion.div key={s.t} className="flex items-baseline" style={{ gap: u(18), marginBottom: u(22), opacity: useTransform(e[i], (v) => 0.32 + 0.68 * v) }}>
            <span className="tabular-nums font-body font-medium text-[#ffd166]" style={{ fontSize: fs(16, 11) }}>0{i + 1}</span>
            <span className="whitespace-nowrap font-sans font-medium text-white" style={{ fontSize: fs(34, 22), lineHeight: 1.15 }}>{s.t}</span>
          </motion.div>
        ))}
      </A>
      <A x={236} y={5545} w={470} h={120}>
        {STAGES.map((s, i) => (
          <motion.p key={s.t} className="absolute inset-x-0 top-0 font-body font-medium text-white/85" style={{ fontSize: fs(22, 14), lineHeight: 1.4, opacity: e[i], y: useTransform(e[i], (v) => `${(1 - v) * 14 * view.u}px`) }}>
            {s.d}
          </motion.p>
        ))}
      </A>

      {/* the point of it */}
      <A x={200} y={5730} w={560} className="font-body font-medium text-muted" style={{ fontSize: fs(19, 13), lineHeight: 1.45 }}>
        Enterprises, mid and small-scale companies and PE-backed portfolios get the same senior attention, and the flexibility to adapt as they grow.
      </A>
      <A x={200} y={5840} w={700} style={{ opacity: closing, y: closingY, filter: closingBlur }}>
        <p className="inline-flex items-center whitespace-nowrap font-sans font-medium text-[#ffd166]" style={{ fontSize: fs(26, 17), gap: u(12) }}>
          <span className="rounded-full bg-[#ffd166]" style={{ width: u(9), height: u(9) }} />Start from your situation, not your label.
        </p>
      </A>
    </motion.div>
  )
}
