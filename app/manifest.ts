import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Vertex Technologies',
    short_name: 'Vertex',
    description: 'Python and Java Full Stack courses in Satara',
    start_url: '/',
    display: 'standalone',
    background_color: '#09090a',
    theme_color: '#d92b20',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }, { src: '/apple-icon', sizes: '180x180', type: 'image/png' }],
  }
}
