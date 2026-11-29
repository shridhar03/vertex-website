/**
 * Prepares the source tree for a static GitHub Pages export (`npm run build:pages`).
 * Next can't statically export dynamic metadata routes while cacheComponents is on, so this script
 * renders them once to plain files and removes the route modules. It edits the working tree:
 * run it only in CI or a throwaway checkout (it refuses otherwise unless --force is passed).
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const root = process.cwd()
if (!process.env.CI && !process.argv.includes('--force')) {
  console.error('prepare-pages edits app/ in place. Run it in CI or pass --force in a throwaway checkout.')
  process.exit(1)
}
const base = process.env.PAGES_BASE_PATH ?? '/vertex-website'
const app = (...p: string[]) => path.join(root, 'app', ...p)
const pub = (...p: string[]) => path.join(root, 'public', ...p)
mkdirSync(pub(), { recursive: true })

async function main() {
  // Text metadata routes → static files in public/
  const sitemap = (await import(app('sitemap.ts'))).default() as { url: string; changeFrequency?: string; priority?: number }[]
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap
    .map((e) => `<url><loc>${e.url}</loc>${e.changeFrequency ? `<changefreq>${e.changeFrequency}</changefreq>` : ''}${e.priority != null ? `<priority>${e.priority}</priority>` : ''}</url>`)
    .join('\n')}\n</urlset>\n`
  writeFileSync(pub('sitemap.xml'), xml)

  const robots = (await import(app('robots.ts'))).default() as { rules: { userAgent: string; allow?: string; disallow?: string[] }[]; sitemap: string }
  const r = robots.rules[0]
  writeFileSync(pub('robots.txt'), `User-Agent: ${r.userAgent}\nAllow: ${base}/\n${(r.disallow ?? []).map((d) => `Disallow: ${base}${d}`).join('\n')}\n\nSitemap: ${robots.sitemap}\n`)

  const manifest = (await import(app('manifest.ts'))).default() as { start_url: string; icons: { src: string }[] }
  manifest.start_url = `${base}/`
  manifest.icons = manifest.icons.map((i) => ({ ...i, src: base + (i.src === '/apple-icon' ? '/apple-icon.png' : i.src) }))
  writeFileSync(pub('manifest.webmanifest'), JSON.stringify(manifest, null, 2))

  // Image metadata routes → static PNGs using the file convention (works with export)
  const images: [string, string][] = [
    ['opengraph-image.tsx', 'opengraph-image.png'],
    ['about/opengraph-image.tsx', 'about/opengraph-image.png'],
    ['contact/opengraph-image.tsx', 'contact/opengraph-image.png'],
    ['apple-icon.tsx', 'apple-icon.png'],
  ]
  for (const [src, out] of images) {
    const mod = await import(app(src))
    const res: Response = await mod.default()
    writeFileSync(app(out), Buffer.from(await res.arrayBuffer()))
    if (mod.alt) writeFileSync(app(out.replace('.png', '.alt.txt')), mod.alt)
    rmSync(app(src))
  }
  // Per-course OG images live in a dynamic segment; on Pages, course pages fall back to the site image.
  rmSync(app('courses', '[slug]', 'opengraph-image.tsx'))
  for (const f of ['sitemap.ts', 'robots.ts', 'manifest.ts']) rmSync(app(f))
  console.log(`prepared static metadata for ${base}`)
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
