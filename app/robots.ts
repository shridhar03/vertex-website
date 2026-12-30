import type { MetadataRoute } from 'next'
import { absUrl } from '@/content/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/thank-you', '/assessment/admin'] }],
    sitemap: absUrl('/sitemap.xml'),
  }
}
