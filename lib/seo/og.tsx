import { ImageResponse } from 'next/og'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { renderNetworkSvg } from '@/lib/art/network'

/** The Vertex Technologies logo exactly as supplied (public/brand), embedded for image rendering. */
const logo = `data:image/png;base64,${readFileSync(path.join(process.cwd(), 'public/brand/vertex-logo-sm.png')).toString('base64')}`

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = 'image/png'

/** Branded OG card: seeded code-network background + title. Seed varies per page so each card differs. */
export function renderOg({ eyebrow, title, seed, accent = '#ff6a5c' }: { eyebrow: string; title: string; seed: number; accent?: string }) {
  const svg = renderNetworkSvg(seed, ogSize.width, ogSize.height, ['#09090a', '#d92b20', accent, '#2b2b30'])
  const bg = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#09090a', color: '#f5f2ef', fontFamily: 'sans-serif' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={bg} width={ogSize.width} height={ogSize.height} alt="" style={{ position: 'absolute', inset: 0, opacity: 0.85 }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(5,7,13,0.95) 0%, rgba(5,7,13,0.7) 55%, rgba(5,7,13,0) 100%)' }} />
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 72px', position: 'relative', width: '100%' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={133} height={140} alt="" style={{ borderRadius: 16 }} />
          <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 820 }}>
            <span style={{ fontSize: 22, letterSpacing: 4, color: accent, textTransform: 'uppercase' }}>{eyebrow}</span>
            <span style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.05, marginTop: 16 }}>{title}</span>
          </div>
        </div>
      </div>
    ),
    ogSize,
  )
}
