import { renderOg, ogSize, ogContentType } from '@/lib/seo/og'
export const size = ogSize
export const contentType = ogContentType
export const alt = 'Vertex Technologies – Python and Java Full Stack courses in Satara'
export default function Image() {
  return renderOg({ eyebrow: 'Python & Java Full Stack · Satara', title: 'From first line of code to first deploy.', seed: 11 })
}
