import { renderOg, ogSize, ogContentType } from '@/lib/seo/og'
export const size = ogSize
export const contentType = ogContentType
export const alt = 'Admissions at Vertex Technologies, Satara'
export default function Image() {
  return renderOg({ eyebrow: 'Admissions open', title: 'Enquire about Python or Java Full Stack.', seed: 37 })
}
