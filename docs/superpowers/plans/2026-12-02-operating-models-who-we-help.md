# Operating Models + Who We Help — Refactor Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `/solutions/operating-models` and `/solutions/who-we-help` in the language of the new Solutions page, using our own design (there is no Figma for these pages). Each page tells one scroll-driven story built from its own wireframe content (wireframe pages 8 and 9).

**Architecture:** A shared dark hero (black, then a purple glow from above, then the purple block with a rounded bottom) is extracted from `services/Lifecycle.tsx`. Each page gets one signature scene inside that block, and a light finale that holds the wireframe's table. The purple orb (`.bead`) is the one recurring object on both pages.

**Tech Stack:** React 19, Tailwind 4, motion/react (`useScroll`, `useTransform`, `useMotionValueEvent`), SVG.

**Spec:** The wireframe PDF, pages 8 (Operating Models) and 9 (Who We Help). The copy is already in `src/content.ts` (`models`, `segments`, `situations`).

## Global Constraints
- Copy comes only from the wireframe (`content.ts`). Headings: "Choose the model that fits your objectives" / "No model is best for everyone. Compare them on control, speed and investment." and "Enterprise-grade delivery, sized to your scale" / "For mid and small-scale companies, PE-backed portfolios and large enterprises. These groups overlap, so start from your situation." CTAs: "Not sure which fits? Answer three questions and see a likely shortlist." → Take the Readiness Check; "Find your situation" table → Plan Your GCC. British spelling.
- Nothing is shown twice on a page: each scene tells the story, and the finale table is the one place every field sits side by side.
- Performance: no CSS/SVG blur filters on large or scroll-changing elements; scroll work uses transforms, opacity and SVG attributes only; no WebGL on these pages. These pages skip the global orb, like Solutions.
- Phones: no pinned scene longer than three screens and no horizontal overflow. Reduced motion shows the final states.
- Do not commit until the user says push.

## Review Focus
- Scrolling back up must reverse every scene exactly, with no stuck states.
- At 1280×720, nothing in a pinned scene overflows the screen.
- On phones (390), the sticky mini-visual must never cover the text it describes.
- The Hybrid ("Varies") and Build-Operate-Transfer ("Rises over time") control states must read clearly without colour alone, so they each carry a text label.
- The situation finder must be fully usable with a keyboard (buttons, `aria-pressed`).

---

### Task 1: Shared dark hero (`src/components/DarkHero.tsx`)
- [ ] Move `DarkBlock` (background, gradient glow, grid) out of `services/Lifecycle.tsx` and export `DarkBlock({children})` plus `DarkHeroText({eyebrow?, title: ReactNode, intro, actions?: ReactNode})`. Solutions keeps its exact look by using them.
- [ ] `Nav.tsx`: `dark` routes become `['/', '/solutions/services', '/solutions/operating-models', '/solutions/who-we-help']`. `App.tsx`: the same three inner routes skip the global orb.
- [ ] Verify: Solutions is pixel-identical before and after (screenshots at 1440 for the hero and the path).

### Task 2: Operating Models — "the control track" (`src/pages/models/*`)
The story: the five models are ordered from least to most control, along a single track.
- [ ] **Scene (inside the dark block, pinned about 300vh on desktop):** a horizontal control track at the top, running from Lower to Highest with five ticks. The purple orb rides it. Below, one model card at a time (glass card, number, name, How it works, Best for), crossfading in this order: Employer of Record (Lower) → Managed GCC (Moderate) → Hybrid (Varies) → Build-Operate-Transfer (Rises over time) → Company-owned (Highest).
  - **Orb per model:** EOR sits at tick 1. Managed sits at tick 3. Hybrid widens into a soft range band from tick 2 to tick 4 and drifts within it. BOT starts at tick 2 and slides to tick 5 with a trail, labelled "Rises over time". Company-owned sits at tick 5 and glows.
  - The track's control label shows the wireframe value under the orb.
- [ ] **Phones:** the cards are stacked. A mini track is sticky under the nav, and the orb follows the card at the viewport centre.
- [ ] **Finale (light section):** the wireframe table, with Model, How it works, Best for and Control columns. Control is drawn as a five-segment meter (BOT shows its rising fill, Hybrid a striped range). Rows rise in; pointing at a row highlights it and moves a small orb to its control value. Phones show one card per model.
- [ ] **CTA band:** "Not sure which fits? Answer three questions and see a likely shortlist." with Take the Readiness Check.
- [ ] Verify: tsc and build; screenshots of each model state at 1440, 1280 and 390; frame-time check (median at or below 20 ms in dev).

### Task 3: Who We Help — "the groups overlap" (`src/pages/who/*`)
The story: three groups that overlap, so start from your situation.
- [ ] **Scene (inside the dark block, pinned about 300vh on desktop):** three translucent circles, one each for Mid and Small-Scale, PE-Backed and Enterprise, drawn in SVG. They start apart and drift together until they overlap. Each one in turn comes forward (the others dim). The story column shows its Risk, which then turns into its Need: the risk line greys out as the need line writes in underneath, with a Risk/Need label. At the end all three sit overlapped, with the purple orb resting in the shared centre.
- [ ] **Finale (light section): "Find your situation".** Three situation buttons ("Building a first centre", "Repeating the model across a portfolio", "Scaling, consolidating or fixing centres"). Choosing one shows its Typical buyer and Also fits, and a small version of the overlapping circles lights the matching groups. The full three-row table is shown below for scanning. Phones stack it.
- [ ] **CTA:** Plan Your GCC.
- [ ] Verify: as in Task 2, plus keyboard use of the finder.

### Task 4: Final pass
- [ ] Mobile and tablet check of both pages (390, 834, iPad landscape), reduced motion, scroll back up, and frame timing; `tsc` and `build` clean.
