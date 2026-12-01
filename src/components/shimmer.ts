import type { SyntheticEvent } from 'react'

// Pair with className "shimmer" (light) or "shimmer-dark" on an <img>: the sweep shows behind it while it loads and
// stops for good once the image is decoded.
export const loaded = (e: SyntheticEvent<HTMLImageElement>) => e.currentTarget.classList.remove('shimmer', 'shimmer-dark')
