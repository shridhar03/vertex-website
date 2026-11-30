import { site, isPlaceholder, absUrl } from '@/content/site'
import type { Course } from '@/content/courses'
import { educator } from '@/content/educator'

const abs = absUrl
/** Drop placeholder values so structured data never publishes "[PHONE]" etc. */
const real = (v: string) => (isPlaceholder(v) ? undefined : v)

export function orgJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': ['EducationalOrganization', 'LocalBusiness'],
    '@id': abs('/#org'),
    name: site.name,
    alternateName: site.legalName,
    description: site.description,
    url: abs('/'),
    logo: abs('/icon.svg'),
    image: abs('/opengraph-image'),
    telephone: real(site.phone),
    email: real(site.email),
    address: {
      '@type': 'PostalAddress',
      streetAddress: real(site.address),
      addressLocality: site.locality,
      addressRegion: site.region,
      postalCode: real(site.postalCode),
      addressCountry: site.country,
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '09:00',
      closes: '20:00',
    },
    areaServed: { '@type': 'City', name: 'Satara' },
    sameAs: Object.values(site.social).filter((s) => !isPlaceholder(s)),
  }
}

export function courseJsonLd(course: Course) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.seoDescription,
    url: abs(`/courses/${course.slug}`),
    inLanguage: 'en-IN',
    provider: { '@type': 'EducationalOrganization', name: site.name, '@id': abs('/#org'), url: abs('/') },
    teaches: course.outcomes,
    offers: [
      { '@type': 'Offer', category: 'Paid', price: course.pricing.oneTime, priceCurrency: 'INR', description: 'One-time payment' },
      { '@type': 'Offer', category: 'Paid', price: course.pricing.monthly * course.pricing.months, priceCurrency: 'INR', description: `₹${course.pricing.monthly.toLocaleString('en-IN')} a month for ${course.pricing.months} months` },
    ],
    syllabusSections: course.modules.map((m) => ({ '@type': 'Syllabus', name: m.title, description: m.topics.join(', ') })),
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: isPlaceholder(course.mode) ? undefined : course.mode,
      instructor: { '@type': 'Person', name: educator.name, url: educator.portfolio, sameAs: [educator.linkedin] },
      location: { '@type': 'Place', name: site.name, address: { '@type': 'PostalAddress', addressLocality: site.locality, addressRegion: site.region, addressCountry: site.country } },
    },
  }
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
  }
}

/** Serialise for a <script type="application/ld+json"> tag, escaping "<" to prevent HTML injection. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
