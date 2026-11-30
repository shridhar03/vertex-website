import { ImageResponse } from 'next/og'
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#d92b20' }}>
        <svg viewBox="0 0 32 32" width="132" height="132">
          <path d="M5 7 L16 25 L27 7" fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="5" cy="7" r="2.2" fill="#ffffff" />
          <circle cx="27" cy="7" r="2.2" fill="#ffffff" />
          <circle cx="16" cy="25" r="3.6" fill="#ffffff" />
        </svg>
      </div>
    ),
    size,
  )
}
