# Vertex Technologies Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A premium, 3D, enquiry-driven Next.js site for Vertex Technologies (Satara) with two course landing pages and a Supabase enquiry backend.

**Architecture:** Next.js App Router renders every page as static HTML (LCP = text + still hero image). A single persistent R3F canvas in the root layout mounts after first paint + idle on capable devices and morphs between scene states per route/scroll (approach B). Enquiries go client → Supabase Edge Function → `leads` table (RLS, no anon access) → `/thank-you` with a prefilled WhatsApp link.

**Tech Stack:** Next.js 16.4 (App Router, TS), React 19, Tailwind CSS 4, shadcn/ui, three 0.187 + @react-three/fiber 9 + @react-three/drei 10, GSAP 3.15 + ScrollTrigger, Lenis 1.3, Framer Motion 14, zod 4, Vitest 5 + Testing Library, Supabase (project ref `tuoayhprynkxpexwwpng`, ap-south-1), Deno edge function.

**Spec:** `docs/superpowers/specs/2026-11-29-vertex-website-design.md`

## Global Constraints

- Never invent statistics, placement figures, testimonials, reviews or mentor names. Use bracketed placeholders, e.g. `[ADD REAL TESTIMONIAL]`, `[MENTOR NAME]`.
- Placeholders verbatim: `[ADDRESS]`, `[PHONE]`, `[WHATSAPP NUMBER]`, `[EMAIL]`, `[COURSE DURATION]`, `[FEES]`, `[BATCH TIMINGS]`. All live in `content/site.ts` only.
- 3D budget: three/r3f/drei + scene code < 1 MB gzipped; procedural geometry only, no GLTF/texture downloads.
- Canvas never blocks LCP: mounts after `requestIdleCallback` (timeout 2500 ms); never mounts on tier `low`.
- `prefers-reduced-motion: reduce` → no Lenis, no tilt/magnet, no 3D motion, no cursor, cross-fade-only transitions.
- Targets: LCP < 2.5 s and CLS < 0.1 (hard); Lighthouse mobile ≥ 90 (target, report actual).
- WCAG 2.2 AA in dark and light themes; visible focus ring on every interactive element; all images have alt text.
- Nothing is deployed, shared or published without the client's go-ahead.
- Commits end with the Co-Authored-By / Claude-Session lines.

## Review Focus

1. Phone typed as `+91 98765 43210`, `098765-43210` or `9876543210` → all normalise to `+919876543210`; letters or 9 digits are rejected with a clear message. (Task 3)
2. Double tap on Submit over slow 4G → exactly one lead row (button disabled while pending; server returns ok without a second insert for same phone + course within 10 min). (Tasks 3, 4, 5)
3. `/thank-you` opened directly with no query → generic WhatsApp text, never "undefined" or "null". (Tasks 3, 5)
4. Name in Devanagari (e.g. `श्रीधर`) → accepted and stored as typed. (Task 3)
5. WebGL unavailable or context lost mid-session → still hero image shown, page fully usable, no console error loop. (Task 7)

---

## File structure

```
app/                         routes (layout.tsx, page.tsx, courses/[slug]/page.tsx, about, contact, thank-you, sitemap.ts, robots.ts, opengraph-image.tsx)
app/globals.css              Tailwind import + token layers
styles/tokens.css            primitive → semantic → component CSS variables, dark + light
content/site.ts              institute info + placeholders
content/courses.ts           both courses (modules, projects, tools, FAQ) – one source of truth
content/i18n.ts              EN/MR strings for headings + CTAs
lib/enquiry/schema.ts        zod schema + normalisePhone
lib/enquiry/whatsapp.ts      buildWhatsAppLink
lib/enquiry/submit.ts        client submit to edge function
lib/seo/jsonld.ts            JSON-LD builders
lib/three/tier.ts            capability tier
lib/art/network.ts           seeded generative "code network" (SVG string)
components/ui/*              shadcn primitives
components/layout/*          Header, Footer, ThemeToggle, LangToggle, StickyEnquireBar, ScrollProgress, Cursor, SmoothScroll, RouteTransition
components/three/*           WorldCanvas, SceneDirector, scenes/*, StillHero
components/sections/*        home + shared sections (Roadmap, Faq, CourseCard, EnquiryCta …)
components/course/*          course page sections
components/forms/EnquiryForm.tsx
supabase/migrations/*.sql    leads table + RLS + rate table
supabase/functions/submit-enquiry/{index.ts,handler.ts}
tests/**                     vitest
```

---

### Task 1: Scaffold, tooling, brand and tokens

**Files:** Create: project root via `create-next-app`, `styles/tokens.css`, `docs/brand.md`, `components.json`, `vitest.config.ts`, `tests/setup.ts`, `tests/tokens.test.ts`

**Interfaces:** Produces: CSS variables `--color-bg`, `--color-surface`, `--color-text`, `--color-text-muted`, `--color-primary`, `--color-accent-python`, `--color-accent-java`, `--color-ring`, `--radius-*`, `--space-*`, `--font-display`, `--font-body`, `--font-mono`; `[data-theme="light"]` overrides; npm scripts `dev build lint test typecheck`.

- [ ] Step 1: `npx create-next-app@16.4.6 . --ts --tailwind --eslint --app --src-dir=false --import-alias "@/*"`; add vitest, @testing-library/react, jsdom; `npx shadcn@latest init`.
- [ ] Step 2: Run ui-ux-pro-max:brand, ui-ux-pro-max:ui-ux-pro-max (style, palette, font pairing), ui-ux-pro-max:design-system, frontend-design; write the results to `docs/brand.md` (voice, messaging, 3 tagline options, palette, fonts with reasons).
- [ ] Step 3: Write failing `tests/tokens.test.ts`: parses `styles/tokens.css`, computes WCAG contrast of `--color-text` and `--color-text-muted` on `--color-bg` and `--color-surface` in both themes; asserts ≥ 4.5; `--color-primary` text-on-primary ≥ 4.5.
- [ ] Step 4: Write `styles/tokens.css` three layers; wire into `app/globals.css` (`@theme` mapping for Tailwind 4); fonts via `next/font` with `display: swap`.
- [ ] Step 5: `npm test && npm run lint && npm run build` → all pass. Commit.

### Task 2: Content model

**Files:** Create: `content/site.ts`, `content/courses.ts`, `content/i18n.ts`, `tests/content.test.ts`

**Interfaces:** Produces:
```ts
type CourseSlug = 'python-full-stack' | 'java-full-stack'
interface Course { slug: CourseSlug; title: string; shortTitle: string; accent: 'python'|'java'; seoTitle: string; seoDescription: string;
  audience: string[]; outcomes: string[]; modules: {title: string; topics: string[]}[]; tools: string[];
  projects: {kind: 'mini'|'major'|'live'; title: string; summary: string; stack: string[]}[];
  duration: string; batches: string; mode: string; fees: string; faq: {q: string; a: string}[] }
export const courses: Record<CourseSlug, Course>; export const site: { name; tagline; address; phone; whatsapp; email; mapsEmbedUrl; url }
export const t: (key: I18nKey, lang: 'en'|'mr') => string
```
- [ ] Step 1: Failing test: each course has exactly 4 projects in order mini, mini, major, live; Python modules start "Python core & OOP" and end "Deployment" (9 modules); Java has 11 modules starting "Core Java & OOP"; `duration === '[COURSE DURATION]'`, `fees === '[FEES]'`, `batches === '[BATCH TIMINGS]'`; no string in `content/**` matches `/\d+\s*%|\d+\+?\s*(students|placements|LPA)/i` (no invented stats); every `I18nKey` has `en` and `mr`.
- [ ] Step 2: Write content from the brief §6 verbatim for modules and projects; Marathi strings marked with a trailing comment `// [REVIEW MARATHI]`.
- [ ] Step 3: `npm test -- content` → pass. Commit.

### Task 3: Enquiry domain logic (TDD)

**Files:** Create: `lib/enquiry/schema.ts`, `lib/enquiry/whatsapp.ts`, `tests/enquiry/schema.test.ts`, `tests/enquiry/whatsapp.test.ts`

**Interfaces:** Produces:
```ts
normalisePhone(raw: string): string | null            // → '+91XXXXXXXXXX'
enquirySchema: z.ZodType<Enquiry>                      // shared by client + edge function (no Next imports)
type Enquiry = { name: string; phone: string; email?: string; course: 'python'|'java'|'not-sure';
  preferredBatch: 'morning'|'afternoon'|'evening'|'weekend'; consent: true; source: string; website?: string /* honeypot */ }
buildWhatsAppLink(number: string, ctx?: { name?: string|null; course?: string|null }): string
```
- [ ] Step 1: Failing tests: Review Focus 1 cases; leading digit must be 6–9; name 2–80 chars, Devanagari accepted (RF 4); email optional but validated if present; consent must be `true`; non-empty `website` fails with code `'honeypot'`; `buildWhatsAppLink('[WHATSAPP NUMBER]')` keeps digits only and returns `https://wa.me/<digits>?text=` + URL-encoded text; with `{name:'Asha', course:'python'}` text is `Hi Vertex, I'm Asha. I just enquired about the Python Full Stack course.`; with no ctx text is `Hi Vertex, I'd like to know more about your courses.` (RF 3).
- [ ] Step 2: Run → fail. Step 3: implement. Step 4: Run → pass. Commit.

### Task 4: Supabase schema + edge function (TDD)

**Files:** Create: `supabase/migrations/20261129000000_leads.sql`, `supabase/functions/submit-enquiry/handler.ts`, `supabase/functions/submit-enquiry/index.ts`, `tests/edge/handler.test.ts`

**Interfaces:** Consumes `enquirySchema` (copied into the function via import map path `../../../lib/enquiry/schema.ts`; it has no Node/Next deps). Produces:
```ts
createHandler(deps: { insertLead(row): Promise<void>; recentLeadExists(phone, course, sinceIso): Promise<boolean>;
  countRecentByIp(ipHash, sinceIso): Promise<number>; now(): Date; hashIp(ip: string): Promise<string> }): (req: Request) => Promise<Response>
// Responses: 200 {ok:true}; 400 {ok:false, errors}; 429 {ok:false, error:'rate_limited'}; 500 {ok:false, error:'server'}; OPTIONS → 204 with CORS
```
- SQL: `leads(id uuid pk default gen_random_uuid(), name text not null, phone text not null, email text, course text not null check (course in ('python','java','not-sure')), preferred_batch text not null, source text, ip_hash text, created_at timestamptz not null default now())`; index on `(phone, course, created_at)` and `(ip_hash, created_at)`; `alter table leads enable row level security;` and **no policies**; `revoke all on leads from anon, authenticated;`.
- [ ] Step 1: Failing tests: valid → 200 and insertLead called once with normalised phone; invalid → 400 and no insert; honeypot → 200 `{ok:true}` with no insert (silent); 6th request from same ip in 10 min → 429; same phone+course within 10 min → 200 without second insert (RF 2); insertLead throws → 500; CORS allows only `ALLOWED_ORIGIN` env.
- [ ] Step 2: fail → implement → pass. Commit.
- [ ] Step 3: Apply migration with Supabase `apply_migration` (project `tuoayhprynkxpexwwpng`), deploy function with `deploy_edge_function`, run `get_advisors` security + performance → no errors (an "RLS enabled, no policy" INFO on `leads` is intended; document it in README).

### Task 5: Enquiry form + thank-you page

**Files:** Create: `components/forms/EnquiryForm.tsx`, `lib/enquiry/submit.ts`, `app/thank-you/page.tsx`, `tests/forms/EnquiryForm.test.tsx`

**Interfaces:** Consumes Task 3. Produces `<EnquiryForm defaultCourse?: Course['accent'] | 'not-sure' compact?: boolean />`; `submitEnquiry(e: Enquiry): Promise<{ok:true}|{ok:false; error:string}>` posting to `${NEXT_PUBLIC_SUPABASE_URL}/functions/v1/submit-enquiry` with the publishable key.
- [ ] Step 1: Failing tests (mock fetch): inline field errors with `aria-describedby`; submit disabled while pending (RF 2); success → `router.push('/thank-you?name=…&course=…')`; network failure keeps values and shows "Send on WhatsApp instead" link built by `buildWhatsAppLink`.
- [ ] Step 2: fail → implement with shadcn Form/Input/Select/Checkbox → pass. Thank-you page reads search params, falls back per RF 3, `robots: noindex`. Commit.

### Task 6: Layout shell, motion and transitions

**Files:** Create: `app/layout.tsx`, `components/layout/{Header,Footer,ThemeToggle,LangToggle,StickyEnquireBar,ScrollProgress,Cursor,SmoothScroll,RouteTransition,Marquee}.tsx`, `lib/motion/useReducedMotion.ts`, `tests/layout/*.test.tsx`

**Interfaces:** Produces `useReducedMotion(): boolean`; `useLang(): ['en'|'mr', setter]` (persisted in `localStorage['vt-lang']`); `<TransitionLink href viewTransitionName?>` used by course cards; theme persisted via `next-themes` with `data-theme` attribute.
- [ ] Step 1: Failing tests: skip link is first focusable and targets `#main`; LangToggle switches heading text and sets `lang="mr"` on swapped nodes; Cursor and SmoothScroll render nothing when reduced motion or `pointer: coarse`; StickyEnquireBar only below `md` and has both "Enquire Now" and WhatsApp buttons.
- [ ] Step 2: implement. `TransitionLink` uses `document.startViewTransition` when available else Framer `AnimatePresence` curtain (clip-path inset 100% → 0). Commit.

### Task 7: 3D world (approach B)

**Files:** Create: `lib/three/tier.ts`, `lib/art/network.ts`, `components/three/{WorldCanvas,SceneDirector,StillHero}.tsx`, `components/three/scenes/{Vertex,Stack,Roadmap,Helix,Cup,Calm}.ts`, `tests/three/tier.test.ts`, `tests/art/network.test.ts`, `public/hero-still.svg` (generated)

**Interfaces:** Produces:
```ts
type Tier = 'high'|'mid'|'low'
getTier(env: { webgl: boolean; deviceMemory?: number; cores?: number; saveData?: boolean; reducedMotion: boolean; coarsePointer: boolean }): Tier
renderNetworkSvg(seed: number, w: number, h: number, palette: string[]): string   // deterministic
type SceneId = 'vertex'|'stack'|'roadmap'|'python'|'java'|'calm'
useScene(id: SceneId, progress?: MotionValue<number>)   // sections declare which scene they want
```
Scene states are target positions for one shared instanced node set (Python 1,200 / mid 600 nodes) lerped by SceneDirector; route → default scene map: `/`→vertex, `/courses/python-full-stack`→python, `/courses/java-full-stack`→java, others→calm.
- [ ] Step 1: Failing tests: `getTier` → `low` when !webgl, reducedMotion, saveData or deviceMemory ≤ 2; `mid` when coarsePointer or cores ≤ 4; else `high`. `renderNetworkSvg(42, …)` identical across two calls and differs for seed 43.
- [ ] Step 2: implement; generate `public/hero-still.svg` via `scripts/gen-still.ts` (algorithmic-art). WorldCanvas: dynamic import `ssr:false`, mounts after idle, DPR cap high 2 / mid 1.25, bloom only on high, `frameloop` demand when offscreen or `document.hidden`, FPS probe (first 60 frames avg < 30 fps → demote to `low` and unmount). On `webglcontextlost` → unmount and show StillHero (RF 5). Gyroscope only after an explicit tap on iOS.
- [ ] Step 3: `npm run build` then `npx @next/bundle-analyzer`-style check: three chunk not in first-load JS of any route; 3D chunks total < 1 MB gzipped. Commit.

### Task 8: Home page

**Files:** Create: `app/page.tsx`, `components/sections/{Hero,WhyVertex,CourseCards,LearningPath,StackStory,Roadmap,ProjectsShowcase,LiveProject,Mentors,Faq,EnquiryCta,Stats}.tsx`

**Interfaces:** Consumes `courses`, `site`, `t`, `useScene`, `TransitionLink`, `EnquiryForm`. Produces `<Roadmap course?: CourseSlug />` and `<Faq items />` reused by Task 9.
- [ ] Step 1: Build sections in spec order. CourseCard: tilt + glare (pointer: fine), `viewTransitionName="course-<slug>"`. StackStory: GSAP pinned section, 3 code panes assemble (frontend → API → database). Mentors and testimonials render placeholder cards only. Stats render only `[ADD REAL STAT]` placeholders (counter animates only numeric values).
- [ ] Step 2: Test: `tests/home.test.tsx` renders page; asserts both course links, an `h1`, exactly one `h1`, enquiry CTA present. Commit.

### Task 9: Course landing pages

**Files:** Create: `app/courses/[slug]/page.tsx`, `components/course/{CourseHero,Audience,Outcomes,Syllabus,Tools,Projects,Batches,Fees,CertificatePreview}.tsx`, `tests/course.test.tsx`

- [ ] Step 1: Failing test: `generateStaticParams` returns both slugs; unknown slug → `notFound()`; Python page renders 9 accordion modules, Java 11; accordion triggers are buttons with `aria-expanded`; certificate preview shows "SAMPLE".
- [ ] Step 2: implement in spec §8 order; hero `viewTransitionName="course-<slug>"`; `useScene('python'|'java')`. Commit.

### Task 10: About + Contact

**Files:** Create: `app/about/page.tsx`, `app/contact/page.tsx`
- [ ] Step 1: About: story, campus, labs with `[ADD CAMPUS PHOTO]` placeholder frames (fixed aspect ratio, no CLS). Contact: EnquiryForm, Maps iframe (`loading="lazy"`, title attr, `[ADDRESS]` fallback text when no embed URL), `tel:` and WhatsApp buttons. Test: both render, `tel:` href present. Commit.

### Task 11: SEO

**Files:** Create: `lib/seo/jsonld.ts`, `app/sitemap.ts`, `app/robots.ts`, `app/**/opengraph-image.tsx`, `tests/seo.test.ts`
- [ ] Step 1: Failing tests: `orgJsonLd()` has `@type: ['EducationalOrganization','LocalBusiness']`, address locality "Satara", region "Maharashtra", country "IN"; `courseJsonLd(course)` has `@type: 'Course'`, `provider.name: 'Vertex Technologies'`; sitemap lists 5 indexable routes (not thank-you); course titles are "Python Full Stack Course in Satara | Vertex Technologies" and "Java Full Stack Course in Satara | Vertex Technologies".
- [ ] Step 2: implement; OG images use `renderNetworkSvg` background + page title. Commit.

### Task 12: Verification, QA and README

**Files:** Create: `README.md`, `docs/qa/2026-qa-report.md`, `docs/qa/screens/*`, `.env.example`
- [ ] Step 1: `npm run typecheck && npm run lint && npm test && npm run build` → all green.
- [ ] Step 2: `npm run start`; Chrome at 360 / 768 / 1440 for all 6 routes: screenshots, console errors = 0, keyboard pass, form end-to-end (row appears in `leads`, then delete the test row), theme + Marathi toggles.
- [ ] Step 3: Lighthouse mobile + desktop on `/`, both course pages; record scores, LCP, CLS. If LCP ≥ 2.5 s or CLS ≥ 0.1, fix via superpowers:systematic-debugging before proceeding.
- [ ] Step 4: README: setup, env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`; function secret `ALLOWED_ORIGIN`), Supabase steps, Vercel deploy steps, how to fill placeholders, pre-launch list. Commit.
- [ ] Step 5: superpowers:requesting-code-review on the whole branch; address findings.

## Parallelism

Tasks 1–3 are sequential. Then in parallel: {4}, {5}, {6, 7}, {8}, {9}, {10} (8/9/10 use stubs for `useScene` until 7 lands). 11 and 12 last.
Non-code deliverables (Figma, Canva, Notion, Drive, banners, logo pack) follow in a separate plan once Task 1's brand and tokens exist.
