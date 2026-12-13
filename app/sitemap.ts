import type { MetadataRoute } from 'next'
import { absUrl } from '@/content/site'
import { courseList } from '@/content/courses'

export default function sitemap(): MetadataRoute.Sitemap {
  const u = absUrl
  return [
    { url: u('/'), changeFrequency: 'monthly', priority: 1 },
    ...courseList.map((c) => ({ url: u(`/courses/${c.slug}`), changeFrequency: 'monthly' as const, priority: 0.9 })),
    { url: u('/handbook'), changeFrequency: 'monthly', priority: 0.7 },
    { url: u('/about'), changeFrequency: 'yearly', priority: 0.6 },
    { url: u('/contact'), changeFrequency: 'yearly', priority: 0.8 },
    ...['/privacy', '/terms', '/cookies', '/refund'].map((p) => ({ url: u(p), changeFrequency: 'yearly' as const, priority: 0.3 })),
  ]
}
