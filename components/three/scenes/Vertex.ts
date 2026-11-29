import { createLayout, fillAmbient, jitter, setNode, type Layout, type Rand, type SceneParams } from './types'

/** Icosahedron vertices (unit circumradius). */
export function icosahedron(): Array<[number, number, number]> {
  const p = (1 + Math.sqrt(5)) / 2
  const raw: Array<[number, number, number]> = [
    [-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0],
    [0, -1, p], [0, 1, p], [0, -1, -p], [0, 1, -p],
    [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1],
  ]
  const len = Math.hypot(1, p)
  return raw.map(([x, y, z]) => [x / len, y / len, z / len])
}

type V3 = [number, number, number]
const norm = (v: V3, r: number): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1
  return [(v[0] / l) * r, (v[1] / l) * r, (v[2] / l) * r]
}
const mid = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]

/**
 * Segments of a frequency-2 subdivided icosahedron with flat facets (reads as a cut crystal, not a sphere):
 * 60 half-edges + 60 inner facet edges = 120 unique segments, scaled to circumradius r.
 */
export function geodesicSegments(r: number): { vertices: V3[]; segments: Array<[V3, V3]> } {
  const v = icosahedron().map((p) => norm(p, r))
  const d = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  const edgeLen = d(v[0], v[1])
  const adj = (i: number, j: number) => Math.abs(d(v[i], v[j]) - edgeLen) < 1e-6
  const segments: Array<[V3, V3]> = []
  const seen = new Set<string>()
  const add = (a: V3, b: V3) => {
    const m = mid(a, b).map((x) => x.toFixed(4)).join(',')
    if (seen.has(m)) return
    seen.add(m)
    segments.push([a, b])
  }
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++)
      for (let k = j + 1; k < 12; k++) {
        if (!(adj(i, j) && adj(j, k) && adj(i, k))) continue
        const A = v[i], B = v[j], C = v[k]
        const ab = mid(A, B), bc = mid(B, C), ca = mid(C, A)
        add(A, ab); add(ab, B); add(B, bc); add(bc, C); add(C, ca); add(ca, A)
        add(ab, bc); add(bc, ca); add(ca, ab)
      }
  return { vertices: v, segments }
}

export function vertexLayout(count: number, rand: Rand): Layout {
  const l = createLayout(count)
  const R = 1.8
  const { vertices, segments } = geodesicSegments(R)
  const structural = Math.round(count * 0.62)
  let i = 0
  for (const p of vertices) setNode(l, i++, p[0], p[1], p[2], 1)
  const onSegments = structural - i
  const perSeg = Math.max(1, Math.floor(onSegments / segments.length))
  for (let n = 0; i < structural; i++, n++) {
    const [a, b] = segments[n % segments.length]
    const slot = Math.floor(n / segments.length)
    // evenly spaced along each segment (so nearest neighbours trace it), extras scattered
    const t = slot < perSeg ? (slot + 0.5) / perSeg + jitter(rand, 0.25 / perSeg) : rand()
    const e = 0.012
    setNode(l, i, a[0] + (b[0] - a[0]) * t + jitter(rand, e), a[1] + (b[1] - a[1]) * t + jitter(rand, e), a[2] + (b[2] - a[2]) * t + jitter(rand, e), rand() < 0.015 ? 0.8 : 0)
  }
  l.structural = structural
  fillAmbient(l, structural, count, rand)
  return l
}

export const vertexParams: SceneParams = { spin: 0.12, pitch: 0, scale: 1, depth: 0, offsetWide: 1.7, edgeK: 2, edgeDist: 0.42, accent: 'none', intensity: 1 }
