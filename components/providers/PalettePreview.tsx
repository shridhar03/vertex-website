'use client'
import { useEffect } from 'react'

const PALETTES = ['electric', 'golden'] as const

/** Comparison helper: ?palette=electric|golden|default switches the alternate palette (remembered for the session). */
export function PalettePreview() {
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('palette')
    if (q) sessionStorage.setItem('vt-palette', q)
    const p = q ?? sessionStorage.getItem('vt-palette')
    if (p && (PALETTES as readonly string[]).includes(p)) document.documentElement.dataset.palette = p
    else delete document.documentElement.dataset.palette
  }, [])
  return null
}
