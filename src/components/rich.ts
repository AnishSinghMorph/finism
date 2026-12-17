// Full motion everywhere except for visitors who ask for reduced motion (they get the static design). Evaluated once.
export const rich = window.matchMedia('(prefers-reduced-motion: no-preference)').matches

// Whether this browser can draw WebGL at all (a machine with no graphics, such as the build's pre-render, can't):
// 3D scenes render nothing then, instead of throwing and taking the page down with them
export const gl = (() => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } })()
