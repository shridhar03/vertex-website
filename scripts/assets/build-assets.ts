/**
 * Generates the launch marketing assets (social, display ads, print, logo pack) as HTML, then
 * renders them to PNG/PDF with headless Chrome. Run: npx tsx scripts/assets/build-assets.ts <outDir>
 * No invented facts: every unknown is a bracketed placeholder.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import puppeteer from 'puppeteer-core'
import { renderNetworkSvg } from '../../lib/art/network'

const out = process.argv[2] ?? 'out/assets'
const C = { bg: '#05070d', ink: '#f5f7fb', muted: '#8c95ae', volt: '#c6f432', cyan: '#3dd6f5', py: '#ffd43b', java: '#f89820', wa: '#25d366' }
const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Anton&family=Bricolage+Grotesque:wght@500;600;700&family=Geist:wght@400;500;700&family=Geist+Mono:wght@500&display=block" rel="stylesheet">`
let markN = 0
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const mark = (size: number, _node?: string) => { const g = `vg${++markN}`; return `<svg viewBox="0 0 530 469" width="${size}" height="${Math.round(size * 469 / 530)}"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8862b"/><stop offset=".45" stop-color="#f3dc7a"/><stop offset="1" stop-color="#c99a2e"/></linearGradient></defs><path d="M0 0 L165 72 L265 254 L265 469 Z" fill="${C.ink}"/><path d="M265 254 L365 72 L530 0 L265 469 Z" fill="url(#${g})"/></svg>` }
const logo = (s: number) => `<div style="display:flex;align-items:center;gap:${s * 0.35}px">${mark(s)}<div style="display:flex;flex-direction:column;line-height:1"><span style="font:600 ${s * 0.55}px 'Bricolage Grotesque';letter-spacing:.06em">VERTEX</span><span style="font:500 ${s * 0.2}px 'Geist Mono';letter-spacing:.24em;color:${C.muted};margin-top:${s * 0.08}px">TECHNOLOGIES · SATARA</span></div></div>`
const bgArt = (seed: number, w: number, h: number, accent: string) =>
  `url("data:image/svg+xml;base64,${Buffer.from(renderNetworkSvg(seed, w, h, [C.bg, C.cyan, accent, '#232b42'])).toString('base64')}")`

function page(w: number, h: number, body: string, seed: number, accent = C.volt, extraCss = '') {
  return `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:${w}px;height:${h}px;overflow:hidden}
  body{background:${C.bg} ${bgArt(seed, w, h, accent)} center/cover no-repeat;color:${C.ink};font-family:'Geist',sans-serif;position:relative}
  .shade{position:absolute;inset:0;background:linear-gradient(100deg,rgba(5,7,13,.96) 0%,rgba(5,7,13,.78) 50%,rgba(5,7,13,.15) 100%)}
  .shade-v{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,7,13,.2) 0%,rgba(5,7,13,.85) 55%,rgba(5,7,13,.97) 100%)}
  .wrap{position:absolute;inset:0;display:flex;flex-direction:column}
  h1,h2{font-family:'Anton';font-weight:400;text-transform:uppercase;letter-spacing:.005em;line-height:.95}
  .eyebrow{font-family:'Geist Mono';letter-spacing:.16em;text-transform:uppercase}
  .cta{display:inline-flex;align-items:center;justify-content:center;border-radius:999px;background:${C.volt};color:${C.bg};font-weight:700}
  .wa{display:inline-flex;align-items:center;gap:.4em;border-radius:999px;background:${C.wa};color:#04220f;font-weight:700}
  .ph{font-family:'Geist Mono';border:1.5px dashed rgba(245,247,251,.45);border-radius:8px;padding:.1em .45em;color:${C.ink}}
  .chip{border:1px solid #3a4360;border-radius:999px;font-family:'Geist Mono'}
  ${extraCss}</style></head><body>${body}</body></html>`
}

const steps = ['Mini Project 1', 'Mini Project 2', 'Major Project', 'Live Project']
const roadmap = (fs: number, accent: string) =>
  `<div style="display:flex;gap:${fs * 0.6}px;align-items:center;flex-wrap:wrap">${steps
    .map((s, i) => `<span style="display:inline-flex;align-items:center;gap:${fs * 0.4}px;font:500 ${fs}px 'Geist'"><span style="width:${fs * 1.7}px;height:${fs * 1.7}px;border-radius:50%;display:grid;place-items:center;font:500 ${fs * 0.7}px 'Geist Mono';${i === 3 ? `background:${C.volt};color:${C.bg}` : `border:1.5px solid ${accent}`}">0${i + 1}</span>${s}</span>${i < 3 ? `<span style="color:${C.muted}">→</span>` : ''}`)
    .join('')}</div>`

const courses = {
  python: { name: 'Python Full Stack', fee: '₹9,999', accent: C.py, stack: ['Python', 'React', 'Django REST', 'PostgreSQL', 'Git', 'Deploy'], seed: 41 },
  java: { name: 'Java Full Stack', fee: '₹9,499', accent: C.java, stack: ['Core Java', 'Spring Boot', 'Hibernate', 'React', 'MySQL', 'Deploy'], seed: 53 },
} as const

type Asset = { file: string; w: number; h: number; html: string; pdf?: { format: 'A4' | 'A3' } }
const assets: Asset[] = []

// Instagram posts (1080x1350) and stories (1080x1920), one per course
for (const [key, c] of Object.entries(courses)) {
  assets.push({
    file: `social/instagram-post-${key}-1080x1350.png`, w: 1080, h: 1350,
    html: page(1080, 1350, `<div class="shade-v"></div><div class="wrap" style="padding:88px;justify-content:space-between">
      ${logo(64)}
      <div><p class="eyebrow" style="font-size:26px;color:${c.accent}">Admissions open · Satara</p>
      <h1 style="font-size:132px;margin-top:22px">${c.name.replace(' ', '<br>')}</h1>
      <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:34px">${c.stack.map((s) => `<span class="chip" style="font-size:24px;padding:8px 18px">${s}</span>`).join('')}</div>
      <p style="font-size:32px;color:#c7ccda;margin-top:34px;max-width:860px">Build 2 mini projects, 1 major project and work on a live project in a team.</p>
      <p style="font-size:30px;margin-top:26px">3 months · <b>${c.fee}</b> · <span style="color:${C.volt}">₹1,000 off for the first 10 admissions</span></p>
      <div style="display:flex;gap:18px;margin-top:44px;align-items:center"><span class="cta" style="font-size:32px;padding:22px 40px">Enquire Now</span><span style="font-size:28px">WhatsApp <span>+91 70572 62648</span></span></div></div>`, c.seed, c.accent),
  })
  assets.push({
    file: `social/instagram-story-${key}-1080x1920.png`, w: 1080, h: 1920,
    html: page(1080, 1920, `<div class="shade-v"></div><div class="wrap" style="padding:200px 90px 260px;justify-content:space-between">
      ${logo(64)}
      <div><p class="eyebrow" style="font-size:28px;color:${c.accent}">Admissions open</p>
      <h1 style="font-size:150px;margin-top:24px">${c.name.replace(' ', '<br>')}</h1>
      <p style="font-family:'Geist Mono';font-size:30px;color:#c7ccda;margin-top:36px;line-height:1.6">${c.stack.join(' · ')}</p>
      <p style="font-size:34px;margin-top:40px">3 months · <b>${c.fee}</b></p>
      <p style="font-size:34px;margin-top:12px;color:${C.volt}">₹1,000 off for the first 10 admissions</p>
      <div style="margin-top:60px">${roadmap(30, c.accent)}</div>
      <div style="display:flex;flex-direction:column;gap:20px;margin-top:70px;align-items:flex-start"><span class="cta" style="font-size:36px;padding:26px 48px">Enquire Now</span><span style="font-size:30px">WhatsApp <span>+91 70572 62648</span></span></div></div>`, c.seed + 1, c.accent),
  })
}

// Launch banners
const launchCopy = { h: 'From first line of code to first deploy.', s: 'Python Full Stack · Java Full Stack courses in Satara' }
assets.push({ file: 'social/instagram-launch-1080x1080.png', w: 1080, h: 1080, html: page(1080, 1080, `<div class="shade-v"></div><div class="wrap" style="padding:84px;justify-content:space-between">${logo(60)}<div><h1 style="font-size:104px">${launchCopy.h}</h1><p style="font-size:34px;color:#c7ccda;margin-top:28px">${launchCopy.s}</p><span class="cta" style="font-size:32px;padding:22px 40px;margin-top:40px">Enquire Now</span></div></div>`, 11) })
assets.push({ file: 'social/facebook-cover-1640x624.png', w: 1640, h: 624, html: page(1640, 624, `<div class="shade"></div><div class="wrap" style="padding:0 0 0 240px;justify-content:center"><p class="eyebrow" style="font-size:22px;color:${C.cyan}">Technical Institute of Computer Science · Satara</p><h1 style="font-size:84px;margin-top:16px;max-width:900px">${launchCopy.h}</h1><p style="font-size:30px;color:#c7ccda;margin-top:18px">${launchCopy.s}</p></div>`, 12) })
assets.push({ file: 'social/facebook-post-1200x630.png', w: 1200, h: 630, html: page(1200, 630, `<div class="shade"></div><div class="wrap" style="padding:64px;justify-content:space-between">${logo(52)}<div><h1 style="font-size:68px;max-width:760px">${launchCopy.h}</h1><p style="font-size:26px;color:#c7ccda;margin-top:16px">${launchCopy.s}</p><span class="cta" style="font-size:26px;padding:16px 32px;margin-top:28px">Enquire Now</span></div></div>`, 13) })
// YouTube: 2560x1440 with the 1546x423 safe area centred
assets.push({ file: 'social/youtube-banner-2560x1440.png', w: 2560, h: 1440, html: page(2560, 1440, `<div class="shade" style="background:radial-gradient(ellipse at center,rgba(5,7,13,.9) 0%,rgba(5,7,13,.55) 45%,rgba(5,7,13,.2) 80%)"></div><div style="position:absolute;left:507px;top:508px;width:1546px;height:423px;display:flex;align-items:center;justify-content:space-between;gap:60px">${logo(110)}<div style="text-align:right"><h1 style="font-size:78px">${launchCopy.h}</h1><p style="font-size:34px;color:#c7ccda;margin-top:14px">${launchCopy.s}</p></div></div>`, 14) })
// Google Display ads
const ad = (w: number, h: number, body: string, seed: number) => ({ file: `display/google-display-${w}x${h}.png`, w, h, html: page(w, h, `<div class="shade"></div><div class="wrap">${body}</div>`, seed) })
assets.push(ad(300, 250, `<div style="padding:20px;display:flex;flex-direction:column;justify-content:space-between;height:100%">${logo(28)}<div><h2 style="font-size:27px">Python &amp; Java Full Stack in Satara</h2><span class="cta" style="font-size:15px;padding:10px 18px;margin-top:14px">Enquire Now</span></div></div>`, 21))
assets.push(ad(336, 280, `<div style="padding:22px;display:flex;flex-direction:column;justify-content:space-between;height:100%">${logo(30)}<div><h2 style="font-size:30px">Python &amp; Java Full Stack in Satara</h2><p style="font-size:14px;color:#c7ccda;margin-top:8px">2 mini + 1 major + live project</p><span class="cta" style="font-size:16px;padding:11px 20px;margin-top:14px">Enquire Now</span></div></div>`, 22))
assets.push(ad(728, 90, `<div style="padding:0 18px;display:flex;align-items:center;justify-content:space-between;height:100%;gap:16px">${logo(34)}<h2 style="font-size:22px;flex:1;margin-left:12px">Python &amp; Java Full Stack courses in Satara</h2><span class="cta" style="font-size:15px;padding:10px 18px">Enquire Now</span></div>`, 23))
assets.push(ad(160, 600, `<div style="padding:18px;display:flex;flex-direction:column;justify-content:space-between;height:100%">${mark(44)}<div><h2 style="font-size:30px">Python &amp; Java Full Stack</h2><p style="font-size:14px;color:#c7ccda;margin-top:10px">Courses in Satara with live-project experience</p></div><span class="cta" style="font-size:14px;padding:10px 0;width:100%">Enquire Now</span></div>`, 24))
assets.push(ad(320, 50, `<div style="padding:0 10px;display:flex;align-items:center;justify-content:space-between;height:100%;gap:8px">${mark(26)}<h2 style="font-size:13px;flex:1">Python &amp; Java Full Stack · Satara</h2><span class="cta" style="font-size:11px;padding:6px 10px">Enquire</span></div>`, 25))

// Print: A3 admission poster and A4 two-page brochure (PDF + PNG preview)
const posterW = 1123, posterH = 1587 // A3 at 96dpi-ish CSS px ratio (297x420mm scaled)
assets.push({ file: 'print/admission-poster-A3', w: posterW, h: posterH, pdf: { format: 'A3' }, html: page(posterW, posterH, `<div class="shade-v"></div><div class="wrap" style="padding:90px;justify-content:space-between">${logo(70)}
  <div><p class="eyebrow" style="font-size:24px;color:${C.cyan}">Technical Institute of Computer Science · Satara</p>
  <h1 style="font-size:150px;margin-top:20px">Admissions<br>Open</h1>
  <p style="font-family:'Bricolage Grotesque';font-size:44px;margin-top:24px"><span style="color:${C.py}">Python Full Stack</span> · <span style="color:${C.java}">Java Full Stack</span></p>
  <p style="font-size:30px;color:#c7ccda;margin-top:18px">${launchCopy.h}</p>
  <div style="margin-top:44px">${roadmap(24, C.cyan)}</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px 40px;margin-top:50px;font-size:24px">
    <div>Batches: <span class="ph">[BATCH TIMINGS]</span></div><div>Call: <span>+91 70572 62648</span></div>
    <div>Visit: <span class="ph">[ADDRESS]</span></div><div>WhatsApp: <span>+91 70572 62648</span></div></div>
  <span class="cta" style="font-size:34px;padding:24px 48px;margin-top:50px">Enquire Now</span></div></div>`, 31) })

const a4W = 794, a4H = 1123
const brochureCol = (k: keyof typeof courses, modules: string[], projects: string[]) => {
  const c = courses[k]
  return `<div style="flex:1;border:1px solid #232b42;border-radius:18px;padding:26px;background:rgba(10,14,26,.82)">
  <p class="eyebrow" style="font-size:12px;color:${c.accent}">${c.stack.slice(0, 4).join(' · ')}</p>
  <h2 style="font-size:34px;margin-top:8px;color:${c.accent}">${c.name}</h2>
  <ol style="margin-top:14px;padding-left:20px;font-size:13.5px;line-height:1.65;color:#d6dae5">${modules.map((m) => `<li>${m}</li>`).join('')}</ol>
  <h3 style="font-family:'Bricolage Grotesque';font-size:17px;margin-top:16px">Projects</h3>
  <ul style="margin-top:6px;padding-left:18px;font-size:13px;line-height:1.6;color:#d6dae5">${projects.map((p) => `<li>${p}</li>`).join('')}</ul></div>`
}
assets.push({ file: 'print/course-brochure-A4', w: a4W, h: a4H * 2, pdf: { format: 'A4' }, html: page(a4W, a4H * 2, `
  <section style="position:absolute;top:0;left:0;width:${a4W}px;height:${a4H}px;padding:64px;display:flex;flex-direction:column;justify-content:space-between">
    <div class="shade-v"></div><div style="position:relative">${logo(54)}</div>
    <div style="position:relative"><p class="eyebrow" style="font-size:15px;color:${C.cyan}">Course brochure</p>
    <h1 style="font-size:84px;margin-top:14px">From first line of code to first deploy.</h1>
    <p style="font-size:20px;color:#c7ccda;margin-top:20px;max-width:560px">Python Full Stack and Java Full Stack courses in Satara. Learn the skills, build real projects and work in a team on a live project.</p>
    <div style="margin-top:40px">${roadmap(15, C.cyan)}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 28px;margin-top:40px;font-size:15px">
      <div>Duration: 3 months</div><div>Fees: Python ₹9,999 · Java ₹9,499, certificate included</div>
      <div>Batches: <span class="ph">[BATCH TIMINGS]</span></div><div>Mode: <span class="ph">[ONLINE / OFFLINE / BOTH]</span></div>
      <div style="grid-column:1/-1;color:${C.volt}">Launch offer: ₹1,000 off for the first 10 admissions</div></div></div>
  </section>
  <section style="position:absolute;top:${a4H}px;left:0;width:${a4W}px;height:${a4H}px;padding:56px;display:flex;flex-direction:column;gap:22px;background:${C.bg}">
    <div style="display:flex;gap:18px">
    ${brochureCol('python', ['Python core &amp; OOP', 'Data structures', 'HTML, CSS &amp; JavaScript', 'React', 'Django / DRF (or FastAPI)', 'SQL &amp; PostgreSQL', 'Git &amp; GitHub', 'REST APIs &amp; auth', 'Deployment'], ['Mini 1: Student Task Manager', 'Mini 2: Weather / News Dashboard', 'Major: E-commerce or LMS platform', 'Live project in a team'])}
    ${brochureCol('java', ['Core Java &amp; OOP', 'Collections &amp; exceptions', 'JDBC', 'HTML, CSS &amp; JavaScript', 'React', 'Spring Boot', 'Spring Data JPA / Hibernate', 'REST APIs &amp; Spring Security', 'MySQL', 'Git &amp; GitHub', 'Deployment'], ['Mini 1: Library Management System', 'Mini 2: Employee Management REST API', 'Major: Banking or Hospital system', 'Live project in a team'])}
    </div>
    <div style="border:1px solid #232b42;border-radius:18px;padding:22px;display:flex;justify-content:space-between;align-items:center;gap:20px">
      <div style="font-size:14px;line-height:1.9"><div>Visit: <span class="ph">[ADDRESS]</span></div><div>Call: <span>+91 70572 62648</span> · WhatsApp: <span>+91 70572 62648</span></div><div>Email: <span>vertextechnologie@gmail.com</span></div></div>
      <span class="cta" style="font-size:18px;padding:14px 26px">Enquire Now</span></div>
  </section>`, 33) })

// Logo pack
const logoHtml = (w: number, h: number, inner: string, bg: string) => `<!doctype html><html><head>${FONTS}<style>*{margin:0}html,body{width:${w}px;height:${h}px;background:${bg};color:${C.ink};display:grid;place-items:center}</style></head><body>${inner}</body></html>`
for (const s of [512, 192, 32]) assets.push({ file: `logo/vertex-mark-${s}.png`, w: s, h: s, html: logoHtml(s, s, mark(Math.round(s * 0.78)), C.bg) })
assets.push({ file: 'logo/vertex-logo-horizontal-dark.png', w: 1200, h: 400, html: logoHtml(1200, 400, logo(150), C.bg) })

async function main() {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
  for (const a of assets) {
    const target = path.join(out, a.file)
    mkdirSync(path.dirname(target), { recursive: true })
    const p = await browser.newPage()
    await p.setViewport({ width: a.w, height: a.h, deviceScaleFactor: a.w < 400 ? 2 : 1 })
    await p.setContent(a.html, { waitUntil: 'load' })
    await new Promise((r) => setTimeout(r, 300))
    await p.evaluate(() => document.fonts.ready)
    if (a.pdf) {
      await p.pdf({ path: `${target}.pdf`, width: `${a.w}px`, height: `${a.pdf.format === 'A4' ? a.h / 2 : a.h}px`, printBackground: true, pageRanges: '' })
      await p.screenshot({ path: `${target}-preview.png`, fullPage: true })
    } else {
      await p.screenshot({ path: target, clip: { x: 0, y: 0, width: a.w, height: a.h } })
    }
    await p.close()
  }
  writeFileSync(path.join(out, 'logo', 'vertex-mark.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 530 469">${mark(32).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`)
  await browser.close()
  console.log(`rendered ${assets.length} assets to ${out}`)
}
main()
