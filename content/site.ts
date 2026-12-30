/**
 * Institute details. Every bracketed value is a placeholder the Vertex team must replace before launch.
 * This is the ONLY file that holds contact placeholders.
 */
export const site = {
  name: 'Vertex Technologies',
  legalName: 'Vertex Technologies – Technical Institute of Computer Science',
  tagline: 'From first line of code to first deploy.',
  description:
    'Python Full Stack and Java Full Stack courses in Satara, Maharashtra. Learn, build real projects and work on live projects in a team.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  address: 'Hall No. 206, Fortune Plaza, Kamathipura',
  locality: 'Satara',
  region: 'Maharashtra',
  postalCode: '415002',
  country: 'IN',
  phone: '+91 70572 62648',
  whatsapp: '+91 70572 62648',
  email: 'vertextechnologie@gmail.com',
  days: 'Monday to Saturday',
  hours: '9:00 AM to 8:00 PM',
  /** Launch offer shown on course pages and the fees section. */
  launchOffer: { amount: 1000, seats: 10, text: '₹1,000 off for the first 10 admissions' },
  /** Google Maps "Embed a map" src URL. Empty until the team adds it. */
  mapsEmbedUrl: 'https://www.google.com/maps?q=Hall+No.+206,+Fortune+Plaza,+Kamathipura,+Satara,+Maharashtra+415002,+India&output=embed',
  social: {
    instagram: '[INSTAGRAM URL]',
    facebook: '[FACEBOOK URL]',
    youtube: '[YOUTUBE URL]',
  },
} as const

/** Absolute URL for a site path. Keeps any path in site.url (e.g. a GitHub Pages /repo prefix). */
export function absUrl(path: string): string {
  return site.url.replace(/\/$/, '') + (path.startsWith('/') ? path : `/${path}`)
}

export function isPlaceholder(value: string): boolean {
  return /^\[.*\]$/.test(value.trim())
}
