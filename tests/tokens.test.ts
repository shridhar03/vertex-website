import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(path.resolve(__dirname, '../styles/tokens.css'), 'utf8')

function block(selector: string): Record<string, string> {
  const re = new RegExp(selector.replace(/[[\]"=]/g, (c) => '\\' + c) + '\\s*\\{([^}]*)\\}', 'm')
  const m = css.match(re)
  if (!m) throw new Error(`missing block ${selector}`)
  const out: Record<string, string> = {}
  for (const [, k, v] of m[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[k] = v.trim()
  return out
}
const prim = block(':root')
function resolve(vars: Record<string, string>, name: string): string {
  let v = vars[name] ?? prim[name]
  for (let i = 0; i < 5 && v?.startsWith('var('); i++) {
    const ref = v.slice(4, -1).trim()
    v = vars[ref] ?? prim[ref]
  }
  if (!v || !v.startsWith('#')) throw new Error(`cannot resolve ${name} -> ${v}`)
  return v
}
function lum(hex: string) {
  const n = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255).map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  )
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrast(a: string, b: string) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

describe.each([
  ['dark', [':root']],
  ['light', ['[data-theme="light"]']],
  ['electric dark', ['[data-palette="electric"]']],
  ['electric light', ['[data-theme="light"]', '[data-palette="electric"][data-theme="light"]']],
  ['golden dark', ['[data-palette="golden"]']],
  ['golden light', ['[data-theme="light"]', '[data-palette="golden"][data-theme="light"]']],
])('%s theme contrast', (_name, selectors) => {
  const vars = Object.assign({ ...block(':root') }, ...selectors.map((s) => block(s)))
  const pairs: [string, string, number][] = [
    ['--color-text', '--color-bg', 4.5],
    ['--color-text', '--color-surface', 4.5],
    ['--color-text-muted', '--color-bg', 4.5],
    ['--color-text-muted', '--color-surface', 4.5],
    ['--color-on-primary', '--color-primary', 4.5],
    ['--color-signal-text', '--color-bg', 4.5],
    ['--color-accent-python-text', '--color-bg', 4.5],
    ['--color-accent-java-text', '--color-bg', 4.5],
    ['--color-ring', '--color-bg', 3],
  ]
  it.each(pairs)('%s on %s ≥ %d', (fg, bg, min) => {
    expect(contrast(resolve(vars, fg), resolve(vars, bg))).toBeGreaterThanOrEqual(min)
  })
})
