// THE ORB JOURNEY: one object, one timeline. Everything on the landing page that moves with the orb is a pure function of
// `P`, the page y (in design units, the Figma's 1920 canvas) at the middle of the viewport. The DOM (surface, rings, cards,
// pulses) and the 3D orbs read the same functions, so they can never disagree.

export const view = { u: 1, vhd: 1080, holds: true, left: 0 } // pixels per design unit, viewport height in design units, whether holds are active
// HOLDS: stretches of scroll during which the page stays put while the story keeps moving, so each scene plays out with its
// section fully on screen. A hold of `len` design units adds exactly `len` to the page and to the timeline, so P (real scroll
// position) is the timeline everywhere; `at` is where in the design (page y at the viewport centre) the section is centred.
export const HOLDS = [{ at: 1600, len: 0 }, // (the card deck no longer holds the page: the four cards are a plain grid)
  { at: 2830, len: 0 }, // (the questions are a plain list now: no hold)
  { at: 3700, len: 1300 }, { at: 4760, len: 700 }, { at: 5500, len: 0 }] as const
export const PAGE_H = 6890 // the Figma's 6090 plus the scale scene inserted after Why India (now a short band)
export const HOLD_TOTAL = HOLDS.reduce((a, h) => a + h.len, 0)
// the hero's own scroll at the very top (design units): the page stays put while the hero plays its intro (Desktop.tsx).
// The journey timeline (P) starts after it, so nothing below needs to know it exists.
export const HERO_L = 0 // the Eclipse opening plays on load, not on a held scroll
export const heroLen = () => (view.holds ? HERO_L : 0)
// P at which hold k begins (the scene is centred and the page stops moving)
export const holdStart = (k: number) => HOLDS[k].at + HOLDS.slice(0, k).reduce((a, h) => a + h.len, 0)
export function holdPx(scrollY: number) {
  if (!view.holds) return 0
  let h = 0, before = 0
  for (const k of HOLDS) { const s0 = (k.at - view.vhd / 2 + before) * view.u; h += Math.min(k.len * view.u, Math.max(0, scrollY - s0)); before += k.len }
  return h
}
export const toP = (scrollY: number) => scrollY / view.u + view.vhd / 2
// pauses: over each stretch of scroll nothing moves (the story's clock, P, stands still at `at`), so a step can be read
// before the next arrives; everything after runs exactly as before, only later. effY maps the real scroll to the scroll
// the story sees, rawY back. All sit inside holds (the page is still while they run).
const JOURNEY_AT = 3700 // holdStart(2), written out: the journey hold, 1300 long
export const LINE_AT = 1205 // P at which the closing line (design y ~1150-1260) is centred on screen
export const FREEZES = [
  { at: LINE_AT, len: 0 }, // (no pause on the closing line any more: it is a plain section under the Eclipse opening)
  { at: 1600, len: 0 }, { at: 1840, len: 0 }, { at: 2080, len: 0 }, { at: 2240, len: 0 }, // (the deck's pauses: gone with the deck)
  { at: JOURNEY_AT + 0.2 * 1300, len: 260 }, { at: JOURNEY_AT + 0.53 * 1300, len: 260 }, { at: JOURNEY_AT + 0.86 * 1300, len: 260 }, // each journey stage
] as const
export const FREEZE_TOTAL = FREEZES.reduce((a, f) => a + f.len, 0)
const fStart = (at: number) => (heroLen() + at - view.vhd / 2) * view.u // the (story) scroll at which a pause begins
export function effY(sy: number) {
  if (!view.holds) return sy
  let acc = 0
  for (const f of FREEZES) {
    const s0 = fStart(f.at) + acc, L = f.len * view.u
    if (sy < s0) return sy - acc
    if (sy < s0 + L) return s0 - acc
    acc += L
  }
  return sy - acc
}
// 0..1 through the k-th pause, from the real scroll
export function freezeT(sy: number, k: number) {
  if (!view.holds) return 1
  let acc = 0
  for (let i = 0; i < k; i++) acc += FREEZES[i].len * view.u
  if (!FREEZES[k].len) return 1
  return Math.min(1, Math.max(0, (sy - fStart(FREEZES[k].at) - acc) / (FREEZES[k].len * view.u)))
}
export function rawY(e: number) {
  if (!view.holds) return e
  let acc = 0
  for (const f of FREEZES) { if (e > fStart(f.at)) acc += f.len * view.u }
  return e + acc
}

const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const sm = (t: number) => t * t * (3 - 2 * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const win = (P: number, a: number, b: number) => sm(cl((P - a) / (b - a)))
const lin = (P: number, a: number, b: number) => cl((P - a) / (b - a))

// ---- beats (page y of the viewport centre) ----
const top = () => view.vhd / 2 // P at scroll 0
export const CORE = { x: 960, y: 1572 } // centre of the purple circle behind the card deck
export const LAND = 1450 // the finism circle is complete (and pulses) by here, well before the section is mid-screen
export const CARD_P = [1700, 1830, 1960, 2090] as const // activation of 01, 04, 02, 03 (centre -> card)
export const CARD_ORDER = [0, 3, 1, 2] as const // the design's cards: 01 top-left, 02 bottom-left, 03 bottom-right, 04 top-right
const COLLAPSE = [2290, 2400] as const // cards pulled in, orbit contracts, circle shrinks back to the orb
const STRETCH = [2400, 2700] as const // orbit becomes a horizontal trajectory
// GONE: the card deck's 620-unit hold; every timeline point after it moves up by this much
const GONE = 620 + 560 // (and the question row's hold)
export const SCAN = [3480 - GONE, 3980 - GONE] as const // the orb scans the five question cards (during the hold at the question section)
const TRAV = [2400, 3450] as const // the orb travels from the core to the first question card, the trajectory line with it
const SEAM = 2951 // y of the seam between the text and image bands of the question cards (the trajectory)
export const SCANNER_FADE = 4060 - GONE
export const CORE_OUT = [2395, 2425] as const // the circle hands over to the orb here

// ---- the hero surface (the giant sphere's bowl) ----
const H = { cx: 960, cy: -257, R: 1141.5 }
// the sphere's three looks before it becomes the finism circle (design units, the screen during the held hero):
//   the hero: its glowing lower arc under the headline (H above)
//   BALL: shrunk to a whole dark ball, mid-screen, with the challenges inside it (played by the hero's own scroll, h)
//   LOW: sunk to sit under the closing line, its top behind the "Why Finism" button (when the line is centred, LINE_AT)
export const BALL = { cy: 490, R: 343 }
const LOW = { cy: 1565, R: 343 }

// h: 0..1 through the hero's held intro (it only moves the sphere while P is still at the top)
export function surface(P: number, h = 1) {
  const k = win(h, 0.08, 0.42) // hero arc -> whole ball
  const d = win(P, top(), LINE_AT) // the ball sinks under the closing line as the page moves on
  const m = win(P, LINE_AT + 40, LAND) // ... then shrinks into the finism circle
  const c = win(P, COLLAPSE[0], COLLAPSE[1]) // ring contracts around the orb
  const s = win(P, STRETCH[0], STRETCH[1]) // ring -> horizontal line
  const R0 = lerp(lerp(H.R, BALL.R, k), LOW.R, d), cy0 = lerp(lerp(H.cy, BALL.cy, k), LOW.cy, d)
  const R = lerp(lerp(R0, 277, m), 100, c)
  const cy = lerp(lerp(cy0, CORE.y, m), SEAM, sm(lin(P, TRAV[0], TRAV[1])))
  const stretchY = 1 // stays a true circle while it shrinks into the ring
  const sx = lerp(1, 4.6, s), sy = lerp(1, 0.07, s)
  return {
    cx: H.cx, cy, R, sx, sy, stretchY,
    hero: 0, // the giant sphere is gone (the Eclipse opening has its own orb)
    ring: win(P, LAND - 160, LAND - 20) * (1 - win(P, STRETCH[0] + 80, STRETCH[1])), // the dashed ring arrives with the finism circle
    line: win(P, STRETCH[0] + 120, STRETCH[1]) * (1 - win(P, SCANNER_FADE, SCANNER_FADE + 220)),
    rot: P * 0.004, // the orbit turns extremely slowly
  }
}

// ---- the five question cards (scanner) ----
export const Q = { x0: 200, w: 379, wActive: 460, gap: 20, h: 541, hActive: 657 }
// 0..4: which card the orb is at; it dwells on each, then moves on
export function scanA(P: number) {
  const t = lin(P, SCAN[0], SCAN[1]) * 4
  const k = Math.min(3, Math.floor(t)), f = t - k
  return k + (f < 0.28 ? 0 : f > 0.72 ? 1 : sm((f - 0.28) / 0.44))
}
export const qAct = (P: number, i: number) => (P < SCAN[0] - 60 || P > SCAN[1] + 160 ? 0 : cl(1 - Math.abs(scanA(P) - i) / 0.4))
export function qLayout(P: number) {
  const a = scanA(P)
  const shift = lerp(0, 540, sm(cl(a / 4)))
  const ws = [0, 1, 2, 3, 4].map((i) => (i === Math.round(a) ? Q.wActive : Q.w))
  let x = Q.x0 - shift
  const centres = ws.map((w) => { const c = x + w / 2; x += w + Q.gap; return c })
  return { shift, ws, centres, a }
}

// ---- the journey (Exploring -> Setting Up) ----
export const MARK = { x: 701, e: 3625, s: 3954 }
export const jState = (P: number) => win(P, 5000 - GONE, 5300 - GONE) // 0 Exploring .. 1 Setting Up
export const jPhoto = (P: number) => ({ a: win(P, 3720, 3800) * (1 - win(P, 4020, 4080)), b: win(P, 4060, 4140) * (1 - win(P, 4280, 4380)) })

// ---- India: one orb becomes three nodes, then they reunite ----
export const NODE = [{ x: 766.5, y: 4547.5 }, { x: 1279.5, y: 4545.5 }, { x: 1279.5, y: 4806.5 }]
const FOOT = { x: 1510.4, y: 6634.9, r: 7.4 } // the dot of the footer wordmark
export { win }

export type OrbS = { x: number; y: number; r: number; sx: number; sy: number; spin: number; vis: number; glow: number; glass?: number }
const none: OrbS = { x: 0, y: 0, r: 0, sx: 1, sy: 1, spin: 0, vis: 0, glow: 0 }



// a point fixed on the screen's right edge (f = fraction of the viewport height), in design units
const edge = (P: number, f: number) => { const sy = (P - view.vhd / 2) * view.u; return { x: 1920 + view.left / view.u - 18, y: (sy - holdPx(sy)) / view.u + f * view.vhd } }
export function orbs(P: number): OrbS[] {
  // no ball in the hero or the operating core. After the core collapses the orb stays on the right-hand edge like a scroll
  // indicator, travelling down it with the page, and at the very end it lands as the dot of the footer's finism logo
  if (P < 2385) return [{ ...none }]
  const end = PAGE_H + HOLD_TOTAL - view.vhd / 2 // P at the very bottom of the page; the logo comes on screen ~300 before it
  const f = sm(win(P, end - 250, end - 10))
  // the collapsed circle IS the orb: it leaves the centre and glides out to the right-hand edge, shrinking as it goes.
  // It leaves low (under the content, never across the heading), then eases up into its place on the edge.
  const fRide = 0.2 + 0.6 * lin(P, 2400, end - 250)
  const E = edge(P, lerp(0.82, fRide, win(P, 2640, 3000)))
  const t = win(P, 2400, 2640)
  const bow = Math.sin(Math.PI * t) * 90
  const x = lerp(CORE.x, E.x, t), y = lerp(CORE.y, E.y, t) + bow
  return [{ ...none, x: lerp(x, FOOT.x, f), y: lerp(y, FOOT.y, f), r: lerp(lerp(48, 10, t), FOOT.r, f), vis: win(P, 2385, 2405), spin: P * 0.01 }]
}

// ---- the capability deck: cards 02, 03, 04 rise from below, turn white and land on the stack, one after another ----
// each card's bar fills with gold as you scroll; when it is full the next card rises onto the stack
export const DECK_FILL = [[1440, 1600], [1680, 1840], [1920, 2080], [2160, 2240]] as const
const DECK_ARRIVE = [[1600, 1680], [1840, 1920], [2080, 2160]] as const
export const deckD = (P: number) => DECK_ARRIVE.reduce((a, [s, e]) => a + sm(win(P, s, e)), 0)
export const deckFill = (P: number, i: number) => sm(win(P, DECK_FILL[i][0], DECK_FILL[i][1]))
export const deckC = (P: number) => win(P, 2250, 2380) // the deck is pulled into the core as it collapses
