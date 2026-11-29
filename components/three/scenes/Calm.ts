import { createLayout, fillAmbient, setNode, type Layout, type Rand, type SceneParams } from './types'

/** Calm: receded, sparse Fibonacci sphere with a slow drift. Lowest visual cost. */
export function calmLayout(count: number, rand: Rand): Layout {
  const l = createLayout(count)
  const structural = Math.round(count * 0.4)
  const golden = Math.PI * (3 - Math.sqrt(5))
  const R = 2.3
  for (let i = 0; i < structural; i++) {
    const y = 1 - (i / Math.max(1, structural - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const a = i * golden
    setNode(l, i, R * r * Math.cos(a), R * y, R * r * Math.sin(a), rand() < 0.02 ? 0.7 : 0)
  }
  l.structural = structural
  fillAmbient(l, structural, count, rand, 3.5, 8)
  return l
}

export const calmParams: SceneParams = { spin: 0.04, pitch: 0, scale: 0.8, depth: -2.5, offsetWide: 0.8, edgeK: 2, edgeDist: 0.5, accent: 'none', intensity: 0.6 }
