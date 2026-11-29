import type { MetadataRoute } from 'next'
import { site } from '@/content/site'
import { courseList } from '@/content/courses'

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => new URL(p, site.url).toString()
  return [
    { url: u('/'), changeFrequency: 'monthly', priority: 1 },
    ...courseList.map((c) => ({ url: u(`/courses/${c.slug}`), changeFrequency: 'monthly' as const, priority: 0.9 })),
    { url: u('/about'), changeFrequency: 'yearly', priority: 0.6 },
    { url: u('/contact'), changeFrequency: 'yearly', priority: 0.8 },
  ]
}
