import { ImageResponse } from 'next/og'
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0d1430' }}>
        <svg viewBox="0 0 530 469" width="120" height="106">
          <path d="M0 0 L165 72 L265 254 L265 469 Z" fill="#ffffff" />
          <path d="M265 254 L365 72 L530 0 L265 469 Z" fill="#e3c25a" />
        </svg>
      </div>
    ),
    size,
  )
}
