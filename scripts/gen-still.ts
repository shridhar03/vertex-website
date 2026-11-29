/**
 * Generates the low-tier / reduced-motion hero stills from the seeded code-network algorithm.
 * Run: npx tsx scripts/gen-still.ts
 * Colours mirror styles/tokens.css primitives (ink / cyan / volt).
 */
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderNetworkSvg } from '../lib/art/network'

const SEED = 20261129
const W = 1600
const H = 1000
const LIMIT = 60 * 1024

const variants = [
  // [bg ink-950, nodes cyan-400, glow volt-400, faint ink-500]
  { file: 'hero-still.svg', palette: ['#05070d', '#3dd6f5', '#c6f432', '#4a5372'] },
  // [bg ink-50, nodes cyan-700, glow volt-500, faint ink-400]
  { file: 'hero-still-light.svg', palette: ['#f5f7fb', '#0e7490', '#a8d61a', '#8c95ae'] },
]

for (const { file, palette } of variants) {
  const svg = renderNetworkSvg(SEED, W, H, palette) + '\n'
  const bytes = Buffer.byteLength(svg)
  if (bytes >= LIMIT) throw new Error(`${file} is ${bytes} bytes (limit ${LIMIT})`)
  writeFileSync(join(process.cwd(), 'public', file), svg)
  console.log(`public/${file}: ${(bytes / 1024).toFixed(1)} KB`)
}
