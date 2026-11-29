/**
 * Scene layouts are pure data: target positions for one shared node set.
 * No three.js import here, so layouts are unit-testable and cheap.
 */
export type Rand = () => number

export type Layout = {
  /** xyz per node, length = count * 3 */
  positions: Float32Array
  /** per node: [highlight 0..1, accent tint 0..1, flow 0..1 (rises + fades in the shader)], length = count * 3 */
  mix: Float32Array
  /** nodes [0, structural) take part in nearest-neighbour edges; the rest are ambient particles */
  structural: number
}

export type SceneParams = {
  /** radians per second around Y */
  spin: number
  /** base tilt around X in radians (lets flat layouts read in perspective) */
  pitch: number
  /** group scale */
  scale: number
  /** group z offset (negative recedes) */
  depth: number
  /** shift right of centre on wide screens (keeps hero copy clear) */
  offsetWide: number
  /** nearest-neighbour edge settings */
  edgeK: number
  edgeDist: number
  /** which CSS accent the tint channel maps to */
  accent: 'none' | 'python' | 'java'
  /** overall node brightness 0..1 */
  intensity: number
}

export function createLayout(count: number): Layout {
  return { positions: new Float32Array(count * 3), mix: new Float32Array(count * 3), structural: 0 }
}

export function setNode(l: Layout, i: number, x: number, y: number, z: number, hi = 0, tint = 0, flow = 0) {
  const o = i * 3
  l.positions[o] = x
  l.positions[o + 1] = y
  l.positions[o + 2] = z
  l.mix[o] = hi
  l.mix[o + 1] = tint
  l.mix[o + 2] = flow
}

/** Random point in a spherical shell, used for the ambient particle field. */
export function shellPoint(rand: Rand, rMin: number, rMax: number): [number, number, number] {
  const u = rand() * 2 - 1
  const th = rand() * Math.PI * 2
  const s = Math.sqrt(1 - u * u)
  const r = rMin + (rMax - rMin) * Math.cbrt(rand())
  // flattened in z and pushed back so no particle sits close to the camera (z = 7)
  return [r * s * Math.cos(th), r * u, r * s * Math.sin(th) * 0.6 - 2]
}

/** Fill [from, count) with an ambient particle shell. */
export function fillAmbient(l: Layout, from: number, count: number, rand: Rand, rMin = 3.2, rMax = 7) {
  for (let i = from; i < count; i++) {
    const [x, y, z] = shellPoint(rand, rMin, rMax)
    setNode(l, i, x, y, z, rand() < 0.02 ? 0.3 : 0)
  }
}

export const jitter = (rand: Rand, a: number) => (rand() - 0.5) * 2 * a
