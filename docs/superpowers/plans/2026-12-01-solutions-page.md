# Solutions Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `/solutions/services` to match Figma "Solutions" (file eusuDJ0RcmetQxVf6SR3Y0, node 143:2), with the stage path animated by scroll and the GCC blueprint following on a light background.

**Architecture:** One dark block (`Services.tsx`) holds the hero and the stage path. The glow and grid belong to the block, not the hero, so nothing clips them (no seam). The block ends with the design's 40px rounded bottom. After it comes the blueprint (`services/Blueprint.tsx`), recoloured for a light background, and then the shared footer.

**Tech Stack:** React 19, Tailwind 4, motion/react (`useScroll`, `useMotionValueEvent`), SVG `getPointAtLength`.

**Spec:** Approved in conversation on 2026-12-01: the sketch with hero, winding path, cards lit by the dot, rounded bottom, then the light blueprint, then the footer. The matrix table and CTA band are removed.

## Global Constraints
- Copy comes only from the wireframe (`src/content.ts` `stages`, `matrix`) plus the Figma hero copy. British spelling ("Optimise", "centre").
- Desktop geometry comes from Figma. The stage canvas is 1600×1642 with its origin at page (200, 830). The path is `M2.5 0 V484.5 A168.5 168.5 0 0 0 171 653 H712.5 A168.25 168.25 0 0 1 712.5 989.5 H171 A168.5 168.5 0 0 0 2.5 1158 V1641.5`.
- Cards are 687×355 at (32,266), (911,642) and (32,1022). Their corner radii are `20 20 20 155`, `175 20 20 175` and `155 20 20 20`.
- Reduced motion: everything is shown in its final state.
- Do not commit.

## Review Focus
- Fast scrolling or a reload half way down: the dot and the lit card must match where the dot actually is.
- Scrolling back up must un-light the cards in reverse order.
- Widths of 1280–1440: card text must not overflow the fixed card height.
- Phone (390): no sideways scroll; the stacked cards are lit one at a time.
- The light blueprint must have no white-on-white text or lines anywhere, including the caption, the rail, the details card and the reduced-motion version.

---

### Task 1: Dark block, hero, stage path (`src/pages/services/Lifecycle.tsx`, `src/pages/Services.tsx`)
- [ ] Move the glow and grid out of `SolutionsHero` into an exported `DarkBlock({children})`. It is the block background: black, then purple from about 900px, with the glow at the top. `overflow-clip rounded-b-[40px]`.
- [ ] `SolutionsHero` loses `overflow-hidden`; its bottom padding leaves the gap the design has (≈137px at 1920) before the path.
- [ ] `DesktopPath`: the active card comes from the distance along the path, using `activeAt(L) = L < 180 ? -1 : L < 1000 ? 0 : L < 2000 ? 1 : 2`. Scroll offset is `['start 50%','end 50%']`. The dot is hidden at L = 0.
- [ ] `StackedPath` (below 1024px): the active card is the one whose box contains the line at viewport centre.
- [ ] `Services.tsx`: `<DarkBlock><SolutionsHero/><StagePath/></DarkBlock><Blueprint/>`. Remove the matrix section and `CtaBand`.
- [ ] Verify: `npx tsc -b`, `npm run build`; screenshots at 1920, 1440 and 1280 for the hero, card 1 lit, card 2 lit, card 3 lit and the rounded bottom.

### Task 2: Light blueprint (`src/pages/services/Blueprint.tsx`)
- [ ] Stage background is `bg-pale`; the grid uses `rgb(59 31 112 / .07)`; axes, frame and plates use `#3b1f70` strokes; talent nodes `#6d3fc0`; links `#a98ddd`; the wave and finished routes `#e0a92e`.
- [ ] Captions, details card and rail use ink/deep text on light. The details card is white with a hairline border. Module cards stay dark (photo cards).
- [ ] `BlueprintStatic` switches to the same light palette.
- [ ] Verify: screenshots at 1440 and 390 at p = 0.05, 0.3, 0.6 and 0.99; no invisible text.
