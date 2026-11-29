import { createLayout, fillAmbient, jitter, setNode, type Layout, type Rand, type SceneParams } from './types'

/** Python: intertwined double helix. Strand A takes the Python accent, strand B stays signal. */
export function helixLayout(count: number, rand: Rand): Layout {
  const l = createLayout(count)
  const structural = Math.round(count * 0.68)
  const strands = Math.round(structural * 0.78)
  const H = 3.8
  const R = 1
  const turns = 2.6
  let i = 0
  for (; i < strands; i++) {
    const strand = i % 2
    const t = rand()
    const a = t * turns * Math.PI * 2 + strand * Math.PI
    setNode(l, i, R * Math.cos(a) + jitter(rand, 0.05), (t - 0.5) * H, R * Math.sin(a) + jitter(rand, 0.05), rand() < 0.02 ? 1 : 0, strand === 0 ? 1 : 0)
  }
  const rungs = 22
  for (let k = 0; i < structural; i++, k++) {
    const r = k % rungs
    const t = (r + 0.5) / rungs
    const a = t * turns * Math.PI * 2
    const f = rand() * 2 - 1 // across the rung, from strand A (-1) to B (1)
    setNode(l, i, R * Math.cos(a) * -f, (t - 0.5) * H, R * Math.sin(a) * -f, 0, f < 0 ? 0.6 : 0)
  }
  l.structural = structural
  fillAmbient(l, structural, count, rand)
  return l
}

export const helixParams: SceneParams = { spin: 0.28, pitch: 0.12, scale: 0.95, depth: 0, offsetWide: 1.7, edgeK: 2, edgeDist: 0.3, accent: 'python', intensity: 1 }
