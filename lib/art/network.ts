/**
 * Seeded "code network" generative art (spec section 6: low-tier still + OG images).
 * Pure TypeScript: no DOM, no three.js. Same (seed, w, h, palette) always yields the same string.
 *
 * Palette roles: [0] background, [1] nodes and edges, [2] glowing highlight nodes, [3] faint secondary nodes.
 * Missing roles fall back to earlier entries.
 */

/** mulberry32: tiny, fast, deterministic 32-bit PRNG returning floats in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Node = { x: number; y: number; r: number; tier: 0 | 1 }

const round = (n: number) => Math.round(n * 10) / 10
const op = (n: number) => Math.round(n * 100) / 100

export function renderNetworkSvg(seed: number, w: number, h: number, palette: string[]): string {
  const rand = mulberry32(seed)
  const pick = (i: number) => palette[Math.min(i, palette.length - 1)] ?? '#000000'
  const bg = pick(0)
  const ink = pick(1)
  const glow = pick(2)
  const faint = palette.length > 3 ? pick(3) : ink

  // Density scales with area; ~190 nodes at 1600x1000 keeps the file well under 60 KB.
  const area = w * h
  const count = Math.max(24, Math.round((area / (1600 * 1000)) * 190))
  // Focal point sits right of centre so hero copy on the left stays calm.
  const fx = w * (0.62 + rand() * 0.1)
  const fy = h * (0.42 + rand() * 0.12)
  const spread = Math.min(w, h) * 0.55

  const nodes: Node[] = []
  for (let i = 0; i < count; i++) {
    let x: number
    let y: number
    if (rand() < 0.7) {
      // Gaussian-ish cluster around the focal point (sum of uniforms).
      const gx = (rand() + rand() + rand() - 1.5) / 1.5
      const gy = (rand() + rand() + rand() - 1.5) / 1.5
      x = fx + gx * spread * 1.3
      y = fy + gy * spread
    } else {
      x = rand() * w
      y = rand() * h
    }
    if (x < 0 || x > w || y < 0 || y > h) {
      i--
      continue
    }
    const d = Math.hypot(x - fx, y - fy) / spread
    nodes.push({ x, y, r: 1.2 + rand() * 1.8 * Math.max(0.3, 1 - d * 0.5), tier: d < 1 ? 0 : 1 })
  }

  // Edges: each node links to its 3-4 nearest neighbours inside a radius; deduplicated.
  const maxDist = Math.min(w, h) * 0.16
  const edges = new Map<string, [number, number, number]>()
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i]
    const near: Array<[number, number]> = []
    for (let j = 0; j < nodes.length; j++) {
      if (i === j) continue
      const d = Math.hypot(a.x - nodes[j].x, a.y - nodes[j].y)
      if (d < maxDist) near.push([d, j])
    }
    near.sort((p, q) => p[0] - q[0])
    const k = 3 + (rand() < 0.3 ? 1 : 0)
    for (const [d, j] of near.slice(0, k)) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`
      if (!edges.has(key)) edges.set(key, [Math.min(i, j), Math.max(i, j), d])
    }
  }

  // A few glowing nodes, preferring the dense core.
  const byFocus = nodes
    .map((n, i) => [Math.hypot(n.x - fx, n.y - fy) + rand() * spread * 0.6, i] as const)
    .sort((p, q) => p[0] - q[0])
  const glowCount = Math.max(3, Math.round(count / 32))
  const glowing = new Set(byFocus.slice(0, glowCount * 3).filter(() => rand() < 0.4).slice(0, glowCount).map(([, i]) => i))
  if (glowing.size === 0) glowing.add(byFocus[0][1])

  const out: string[] = []
  out.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice">`,
    '<defs>',
    `<radialGradient id="vg" cx="${op(fx / w)}" cy="${op(fy / h)}" r="0.75"><stop offset="0" stop-color="${ink}" stop-opacity="0.10"/><stop offset="1" stop-color="${bg}" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="gl"><stop offset="0" stop-color="${glow}" stop-opacity="0.9"/><stop offset="0.25" stop-color="${glow}" stop-opacity="0.35"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>`,
    '</defs>',
    `<rect width="${w}" height="${h}" fill="${bg}"/>`,
    `<rect width="${w}" height="${h}" fill="url(#vg)"/>`,
  )

  out.push(`<g stroke="${ink}" stroke-width="0.8" stroke-linecap="round">`)
  for (const [i, j, d] of edges.values()) {
    const a = nodes[i]
    const b = nodes[j]
    const o = op(0.08 + 0.42 * (1 - d / maxDist) * (a.tier === 0 || b.tier === 0 ? 1 : 0.5))
    out.push(`<line x1="${round(a.x)}" y1="${round(a.y)}" x2="${round(b.x)}" y2="${round(b.y)}" stroke-opacity="${o}"/>`)
  }
  out.push('</g>')

  out.push(`<g fill="${ink}">`)
  for (const n of nodes) {
    if (n.tier !== 0) continue
    out.push(`<circle cx="${round(n.x)}" cy="${round(n.y)}" r="${round(n.r)}" fill-opacity="${op(0.55 + rand() * 0.4)}"/>`)
  }
  out.push('</g>')
  out.push(`<g fill="${faint}">`)
  for (const n of nodes) {
    if (n.tier !== 1) continue
    out.push(`<circle cx="${round(n.x)}" cy="${round(n.y)}" r="${round(n.r)}" fill-opacity="${op(0.3 + rand() * 0.3)}"/>`)
  }
  out.push('</g>')

  out.push('<g>')
  for (const i of glowing) {
    const n = nodes[i]
    const halo = 14 + rand() * 22
    out.push(`<circle cx="${round(n.x)}" cy="${round(n.y)}" r="${round(halo)}" fill="url(#gl)"/>`)
    out.push(`<circle cx="${round(n.x)}" cy="${round(n.y)}" r="${round(n.r + 1.2)}" fill="${glow}"/>`)
  }
  out.push('</g>')
  out.push('</svg>')
  return out.join('\n')
}
