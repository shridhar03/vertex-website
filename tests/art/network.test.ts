import { describe, expect, it } from 'vitest'
import { renderNetworkSvg } from '@/lib/art/network'

const palette = ['#05070d', '#3dd6f5', '#c6f432', '#e6e9f2']

describe('renderNetworkSvg', () => {
  it('is deterministic for the same seed', () => {
    expect(renderNetworkSvg(42, 1600, 1000, palette)).toBe(renderNetworkSvg(42, 1600, 1000, palette))
  })

  it('differs for a different seed', () => {
    expect(renderNetworkSvg(42, 1600, 1000, palette)).not.toBe(renderNetworkSvg(43, 1600, 1000, palette))
  })

  it('returns a well-formed svg of the requested size', () => {
    const svg = renderNetworkSvg(42, 1600, 1000, palette)
    expect(svg.startsWith('<svg')).toBe(true)
    expect(svg.trimEnd().endsWith('</svg>')).toBe(true)
    expect(svg).toContain('viewBox="0 0 1600 1000"')
    expect(svg).toContain('<circle')
    expect(svg).toContain('<line')
  })

  it('uses palette colours and no others', () => {
    const svg = renderNetworkSvg(7, 800, 500, palette)
    const hexes = new Set(svg.match(/#[0-9a-fA-F]{6}\b/g) ?? [])
    for (const h of hexes) expect(palette).toContain(h)
    expect(svg).toContain(palette[1])
  })

  it('stays under 60 KB at hero size', () => {
    const svg = renderNetworkSvg(42, 1600, 1000, palette)
    expect(new TextEncoder().encode(svg).length).toBeLessThan(60 * 1024)
  })

  it('escapes nothing unsafe and contains no script', () => {
    const svg = renderNetworkSvg(1, 400, 300, ['#000000', '#ffffff'])
    expect(svg).not.toMatch(/<script/i)
  })
})
