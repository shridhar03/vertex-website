import type { Metadata, Viewport } from 'next'
import { ViewTransition } from 'react'
import { DM_Sans, JetBrains_Mono, Mukta, Space_Grotesk } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers/Providers'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { StickyEnquireBar } from '@/components/layout/StickyEnquireBar'
import { ScrollProgress } from '@/components/layout/ScrollProgress'
import { SmoothScroll } from '@/components/layout/SmoothScroll'
import { Cursor } from '@/components/layout/Cursor'
import { WorldMount } from '@/components/three/WorldMount'
import { site } from '@/content/site'
import { JsonLd } from '@/components/shared/JsonLd'
import { orgJsonLd } from '@/lib/seo/jsonld'

const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk', display: 'swap' })
const body = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans', display: 'swap' })
const code = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap', preload: false })
const deva = Mukta({ subsets: ['devanagari'], weight: ['400', '600'], variable: '--font-mukta', display: 'swap', preload: false })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Python & Java Full Stack Courses in Satara`, template: `%s` },
  description: site.description,
  applicationName: site.name,
  openGraph: { type: 'website', siteName: site.name, locale: 'en_IN' },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  themeColor: [{ color: '#05070d' }],
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${display.variable} ${body.variable} ${code.variable} ${deva.variable}`}>
      <body className="min-h-dvh overflow-x-clip">
        <JsonLd data={orgJsonLd()} />
        <Providers>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-primary focus:px-5 focus:py-3 focus:text-primary-foreground">
            Skip to content
          </a>
          <ScrollProgress />
          <WorldMount />
          <Header />
          <ViewTransition default="curtain">
            <main id="main" tabIndex={-1} className="relative z-10 outline-none">
              {children}
            </main>
          </ViewTransition>
          <Footer />
          <StickyEnquireBar />
          <Cursor />
          <SmoothScroll />
        </Providers>
      </body>
    </html>
  )
}
