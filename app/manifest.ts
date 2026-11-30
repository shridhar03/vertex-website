import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Vertex Technologies',
    short_name: 'Vertex',
    description: 'Python and Java Full Stack courses in Satara',
    start_url: '/',
    display: 'standalone',
    background_color: '#fcf6f5',
    theme_color: '#990011',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }, { src: '/apple-icon', sizes: '180x180', type: 'image/png' }],
  }
}
