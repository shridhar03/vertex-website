import { createLayout, jitter, setNode, type Layout, type Rand, type SceneParams } from './types'

/** Java: point-cloud cup with handle, saucer, orbiting rings and rising steam. */
export function cupLayout(count: number, rand: Rand): Layout {
  const l = createLayout(count)
  const structural = Math.round(count * 0.6)
  const handle = Math.round(structural * 0.1)
  const saucer = Math.round(structural * 0.14)
  const body = structural - handle - saucer
  let i = 0
  for (; i < body; i++) {
    // surface of revolution, slightly tapered toward the base; 12% on the base disc
    const a = rand() * Math.PI * 2
    if (rand() < 0.12) {
      const r = 0.78 * Math.sqrt(rand())
      setNode(l, i, r * Math.cos(a), -1.1, r * Math.sin(a), 0, 1)
    } else {
      const t = rand()
      const y = -1.1 + t * 1.75
      const r = 0.78 + 0.22 * t
      setNode(l, i, r * Math.cos(a), y, r * Math.sin(a), t > 0.97 ? 1 : 0, 1)
    }
  }
  for (let k = 0; k < handle; k++, i++) {
    const a = -Math.PI / 2 + rand() * Math.PI
    setNode(l, i, 0.98 + 0.42 * Math.cos(a), -0.15 + 0.42 * Math.sin(a), jitter(rand, 0.06), 0, 1)
  }
  for (let k = 0; k < saucer; k++, i++) {
    const a = rand() * Math.PI * 2
    const r = 1.1 + rand() * 0.5
    setNode(l, i, r * Math.cos(a), -1.22 + (r - 1.1) * 0.12, r * Math.sin(a), 0, 0.5)
  }
  l.structural = structural
  // ambient: half steam (flow), half orbiting rings
  const rest = count - structural
  const steam = Math.round(rest * 0.4)
  for (let k = 0; k < steam; k++, i++) {
    const wisp = k % 3
    const y = 0.8 + rand() * 1.6
    const x = (wisp - 1) * 0.32 + 0.18 * Math.sin(y * 3.2 + wisp * 2)
    setNode(l, i, x + jitter(rand, 0.06), y, jitter(rand, 0.12), 0.25, 0.5, 1)
  }
  for (; i < count; i++) {
    const ring = i % 2
    const a = rand() * Math.PI * 2
    const r = 2.1 + ring * 0.55 + jitter(rand, 0.06)
    const tilt = ring ? 0.45 : -0.3
    const x = r * Math.cos(a)
    const z = r * Math.sin(a)
    setNode(l, i, x, -0.2 + z * Math.sin(tilt), z * Math.cos(tilt), rand() < 0.03 ? 0.7 : 0)
  }
  return l
}

export const cupParams: SceneParams = { spin: 0.2, pitch: 0.22, scale: 0.95, depth: 0, offsetWide: 1.7, edgeK: 2, edgeDist: 0.34, accent: 'java', intensity: 1 }
