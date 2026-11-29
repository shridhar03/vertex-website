import type { SceneId } from '@/lib/three/scene-store'
import { mulberry32 } from '@/lib/art/network'
import { vertexLayout, vertexParams } from './Vertex'
import { stackLayout, stackParams } from './Stack'
import { roadmapLayout, roadmapParams } from './Roadmap'
import { helixLayout, helixParams } from './Helix'
import { cupLayout, cupParams } from './Cup'
import { calmLayout, calmParams } from './Calm'
import type { Layout, Rand, SceneParams } from './types'

export type { Layout, SceneParams } from './types'

const builders: Record<SceneId, [(n: number, r: Rand) => Layout, SceneParams]> = {
  vertex: [vertexLayout, vertexParams],
  stack: [stackLayout, stackParams],
  roadmap: [roadmapLayout, roadmapParams],
  python: [helixLayout, helixParams],
  java: [cupLayout, cupParams],
  calm: [calmLayout, calmParams],
}

const SEEDS: Record<SceneId, number> = { vertex: 11, stack: 23, roadmap: 37, python: 41, java: 53, calm: 67 }

/** Deterministic layout for a scene at a node count. */
export function buildLayout(scene: SceneId, count: number): Layout {
  return builders[scene][0](count, mulberry32(SEEDS[scene]))
}

export function sceneParams(scene: SceneId): SceneParams {
  return builders[scene][1]
}

/**
 * Nearest-neighbour edges among structural nodes: each node links to up to k neighbours within maxDist.
 * Returns flat index pairs [a0, b0, a1, b1, ...], deduplicated. Uses a uniform grid, so it stays cheap at 1,200 nodes.
 */
export function nearestEdges(positions: Float32Array, structural: number, k: number, maxDist: number): Uint16Array {
  const cell = maxDist
  const grid = new Map<string, number[]>()
  const key = (x: number, y: number, z: number) => `${x},${y},${z}`
  for (let i = 0; i < structural; i++) {
    const o = i * 3
    const kk = key(Math.floor(positions[o] / cell), Math.floor(positions[o + 1] / cell), Math.floor(positions[o + 2] / cell))
    const bucket = grid.get(kk)
    if (bucket) bucket.push(i)
    else grid.set(kk, [i])
  }
  const seen = new Set<number>()
  const out: number[] = []
  const max2 = maxDist * maxDist
  for (let i = 0; i < structural; i++) {
    const o = i * 3
    const x = positions[o], y = positions[o + 1], z = positions[o + 2]
    const gx = Math.floor(x / cell), gy = Math.floor(y / cell), gz = Math.floor(z / cell)
    const near: Array<[number, number]> = []
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++)
        for (let dz = -1; dz <= 1; dz++) {
          const bucket = grid.get(key(gx + dx, gy + dy, gz + dz))
          if (!bucket) continue
          for (const j of bucket) {
            if (j === i) continue
            const p = j * 3
            const d2 = (positions[p] - x) ** 2 + (positions[p + 1] - y) ** 2 + (positions[p + 2] - z) ** 2
            if (d2 < max2) near.push([d2, j])
          }
        }
    near.sort((a, b) => a[0] - b[0])
    for (let n = 0; n < Math.min(k, near.length); n++) {
      const j = near[n][1]
      const a = Math.min(i, j), b = Math.max(i, j)
      const id = a * 65536 + b
      if (seen.has(id)) continue
      seen.add(id)
      out.push(a, b)
    }
  }
  return Uint16Array.from(out)
}
