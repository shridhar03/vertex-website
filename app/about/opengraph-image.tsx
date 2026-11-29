import { renderOg, ogSize, ogContentType } from '@/lib/seo/og'
export const size = ogSize
export const contentType = ogContentType
export const alt = 'About Vertex Technologies, Satara'
export default function Image() {
  return renderOg({ eyebrow: 'About · Satara campus', title: 'A computer science institute in Satara.', seed: 23 })
}
