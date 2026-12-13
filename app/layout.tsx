import type { Metadata, Viewport } from 'next'
import { ViewTransition } from 'react'
import { Anton, Bricolage_Grotesque, Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers/Providers'
import { Header } from '@/components/layout/Header'
import { Bulletin } from '@/components/layout/Bulletin'
import { Footer } from '@/components/layout/Footer'
import { CookieConsent } from '@/components/legal/CookieConsent'
import { StickyEnquireBar } from '@/components/layout/StickyEnquireBar'
import { ScrollProgress } from '@/components/layout/ScrollProgress'
import { SmoothScroll } from '@/components/layout/SmoothScroll'
import { Cursor } from '@/components/layout/Cursor'
import { WorldMount } from '@/components/three/WorldMount'
import { site } from '@/content/site'
import { JsonLd } from '@/components/shared/JsonLd'
import { orgJsonLd } from '@/lib/seo/jsonld'

// Typography matches the owner's portfolio: Anton (display), Bricolage Grotesque (headings), Geist (body), Geist Mono (labels).
const display = Anton({ subsets: ['latin'], weight: '400', variable: '--font-anton', display: 'swap' })
const heading = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage', display: 'swap' })
const body = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' })
const code = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap', preload: false })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Python & Java Full Stack Courses in Satara`, template: `%s` },
  description: site.description,
  applicationName: site.name,
  openGraph: { type: 'website', siteName: site.name, locale: 'en_IN' },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  themeColor: [{ color: '#09090a' }],
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${display.variable} ${heading.variable} ${body.variable} ${code.variable}`}>
      <body className="min-h-dvh overflow-x-clip">
        <JsonLd data={orgJsonLd()} />
        <Providers>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-primary focus:px-5 focus:py-3 focus:text-primary-foreground">
            Skip to content
          </a>
          <ScrollProgress />
          <WorldMount />
          <Bulletin />
          <Header />
          <ViewTransition default="curtain">
            <main id="main" tabIndex={-1} className="relative z-10 outline-none">
              {children}
            </main>
          </ViewTransition>
          <Footer />
          <StickyEnquireBar />
          <CookieConsent />
          <Cursor />
          <SmoothScroll />
        </Providers>
      </body>
    </html>
  )
}
