import { createLayout, fillAmbient, jitter, setNode, type Layout, type Rand, type SceneParams } from './types'

/** Three stacked horizontal layers: frontend, API, database. */
export function stackLayout(count: number, rand: Rand): Layout {
  const l = createLayout(count)
  const structural = Math.round(count * 0.7)
  const perLayer = Math.floor(structural / 3)
  const ys = [1.3, 0, -1.3]
  const W = 4.2
  const D = 2.6
  for (let i = 0; i < structural; i++) {
    const layer = Math.min(2, Math.floor(i / perLayer))
    const k = i - layer * perLayer
    // jittered grid so edges form a clean lattice
    const cols = Math.ceil(Math.sqrt(perLayer * (W / D)))
    const cx = k % cols
    const cz = Math.floor(k / cols)
    const rows = Math.ceil(perLayer / cols)
    const x = (cx / Math.max(1, cols - 1) - 0.5) * W + jitter(rand, 0.05)
    const z = (cz / Math.max(1, rows - 1) - 0.5) * D + jitter(rand, 0.05)
    const hi = (cx + cz * 3 + layer) % 23 === 0 ? 1 : 0
    setNode(l, i, x, ys[layer] + jitter(rand, 0.03), z, hi)
  }
  l.structural = structural
  fillAmbient(l, structural, count, rand)
  return l
}

export const stackParams: SceneParams = { spin: 0.05, pitch: 0.42, scale: 0.85, depth: -0.5, offsetWide: 1.4, edgeK: 3, edgeDist: 0.5, accent: 'none', intensity: 0.9 }
