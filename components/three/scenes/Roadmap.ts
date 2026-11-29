import { createLayout, fillAmbient, jitter, setNode, type Layout, type Rand, type SceneParams } from './types'

/** Point on the roadmap curve, t in [0, 1]. */
export function roadmapCurve(t: number): [number, number, number] {
  return [-3 + 6 * t, 0.7 * Math.sin(t * Math.PI * 1.3) - 0.35, -1.4 * Math.sin(t * Math.PI)]
}

/** Waypoints: Mini Project 1, Mini Project 2, Major Project, Live Project. */
export const WAYPOINTS = [0.08, 0.36, 0.64, 0.92]

export function roadmapLayout(count: number, rand: Rand): Layout {
  const l = createLayout(count)
  const structural = Math.round(count * 0.72)
  const inClusters = Math.round(structural * 0.62)
  let i = 0
  for (; i < inClusters; i++) {
    const w = i % 4
    const [cx, cy, cz] = roadmapCurve(WAYPOINTS[w])
    const size = 0.28 + w * 0.06 // clusters grow toward the live project
    const isCentre = i < 4
    const r = isCentre ? 0 : size * Math.cbrt(rand())
    const u = rand() * 2 - 1
    const th = rand() * Math.PI * 2
    const s = Math.sqrt(1 - u * u)
    setNode(l, i, cx + r * s * Math.cos(th), cy + r * u, cz + r * s * Math.sin(th), isCentre ? 1 : rand() < 0.05 ? 0.6 : 0)
  }
  for (; i < structural; i++) {
    const [x, y, z] = roadmapCurve(rand())
    setNode(l, i, x + jitter(rand, 0.04), y + jitter(rand, 0.04), z + jitter(rand, 0.04))
  }
  l.structural = structural
  fillAmbient(l, structural, count, rand)
  return l
}

export const roadmapParams: SceneParams = { spin: 0, pitch: 0.28, scale: 0.95, depth: 0, offsetWide: 0, edgeK: 2, edgeDist: 0.38, accent: 'none', intensity: 1 }
