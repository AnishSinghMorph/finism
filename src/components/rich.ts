// Full motion everywhere except for visitors who ask for reduced motion (they get the static design). Evaluated once.
export const rich = window.matchMedia('(prefers-reduced-motion: no-preference)').matches
