# Vertex Technologies website: design

Date: 2026-11-29 · Status: draft for approval · Requested by shridhar sudam

## 1. Intent and why

Vertex Technologies (Technical Institute of Computer Science, Satara, Maharashtra) needs a premium website that turns
students and parents into **enquiries** for two courses: Python Full Stack and Java Full Stack.
The two success actions are, in order:

1. **Enquiry form submitted** (saved to Supabase).
2. **WhatsApp chat opened** with the institute.

The site should feel like a top-tier tech brand (Linear / Vercel / Apple product pages): immersive 3D, cinematic scroll,
modern transitions. Most visitors use mid-range Android phones in Satara, often on 4G.

## 2. Goals, non-goals, anti-goals

**Goals**
- Every page drives to the form and WhatsApp (header CTA, sticky mobile bar, end-of-page CTA, thank-you page).
- An immersive, continuous 3D world across routes (approach B, chosen by the client).
- Two course landing pages with identical structure, ranking locally for "Python/Java Full Stack course in Satara".
- Staff can later edit content (syllabus in typed content files now; Notion content DB mirrors it).
- WCAG 2.2 AA, keyboard navigable, `prefers-reduced-motion` respected everywhere.

**Non-goals**
- Online payments, student login, LMS features, a CMS integration in v1.
- Blog.

**Anti-goals (a failure even if it "works")**
- Any invented statistic, placement figure, testimonial, review or mentor name. All such slots use bracketed
  placeholders like `[ADD REAL TESTIMONIAL]`.
- A phone that freezes, overheats or shows a blank hero while 3D loads.
- A form that loses an enquiry silently.

## 3. Constraints

- Stack (fixed by brief): Next.js latest stable (App Router) + TypeScript + Tailwind + shadcn/ui; R3F + Drei;
  GSAP + ScrollTrigger; Lenis; Framer Motion; View Transitions API with Framer fallback; Supabase; Vercel-ready.
- 3D payload under 1 MB (all geometry procedural, no large GLTF/textures).
- Anything published, shared or sent (deploys, public links, Drive sharing, Supabase production changes beyond the
  approved new project) needs the client's go-ahead first.
- Placeholders: [ADDRESS], [PHONE], [WHATSAPP NUMBER], [EMAIL], [COURSE DURATION], [FEES], [BATCH TIMINGS],
  [LOGO if existing] (none exists; brand is from scratch).

## 4. Approaches considered

| | Approach | Trade-off |
|---|---|---|
| A | Static-first pages, per-page 3D island loaded after paint | Fastest, easiest 90+ Lighthouse; 3D feels per-page, not continuous |
| **B (chosen)** | **One persistent 3D canvas across all routes that morphs between scenes** | Most cinematic and memorable; heavier, harder on cheap phones, Lighthouse mobile at risk |
| C | No WebGL, 2D canvas/CSS depth only | Fastest of all; drops the core brief |

**Chosen: B**, by the client. To keep B honest on phones, it is built with these guard rails:

- The canvas lives in the root layout and **mounts after first paint + idle** (`requestIdleCallback`, max 2.5 s), so HTML
  text and the static hero image are the LCP element, not WebGL.
- A **capability tier** is computed once on the client: `high` (desktop / strong GPU), `mid` (most Android: lower DPR
  cap 1.25, fewer particles, no DOF, bloom off), `low` (deviceMemory ≤ 2, `saveData`, reduced motion, WebGL missing or
  slow first frames measured by an FPS probe) which **never mounts the canvas** and shows the generative still image.
- The canvas pauses when the tab is hidden and when the hero/3D sections are offscreen (`frameloop="demand"` outside
  active scenes).

**Trade-off stated plainly:** with a persistent 3D world, Lighthouse mobile 90+ is a target, not a guarantee. Lighthouse
throttles CPU but runs on the test machine's GPU, so the score is mostly decided by JS cost. Three.js is deferred out of
the critical path, which is the main lever. Expected range: 80 to 95 mobile; real score is measured and reported in QA.
LCP < 2.5 s and CLS < 0.1 are hard targets (achievable because the canvas is not the LCP element and reserves no layout).

## 5. Sitemap and routes

| Route | Page |
|---|---|
| `/` | Home: hero, why Vertex, 2 courses, learning path (Learn → Build → Ship → Get hired), 4-step project roadmap, projects showcase, live-project experience, mentors `[placeholders]`, FAQ, enquiry CTA |
| `/courses/python-full-stack` | Python Full Stack landing |
| `/courses/java-full-stack` | Java Full Stack landing |
| `/about` | Institute story, Satara campus, lab facilities (photo placeholders) |
| `/contact` | Enquiry form, Google Maps embed, WhatsApp click-to-chat, call button |
| `/thank-you` | Confirmation + "Continue on WhatsApp" prefilled with name and course |
| `/sitemap.xml`, `/robots.txt`, OG image routes | SEO |

## 6. The 3D world (approach B)

One `<Canvas>` fixed behind content. A `SceneDirector` reads the current route and scroll progress and lerps between
**scene states** (camera, node layout, colour), so a route change is a morph, not a reload.

| Scene | Where | Motif |
|---|---|---|
| `vertex` | Home hero | Slowly rotating icosahedron-like crystal made of glowing code nodes + edges; reacts to cursor (desktop) or gyroscope (mobile, after permission tap on iOS); subtle particle field; light bloom |
| `stack` | Home scroll story | Nodes re-arrange into three stacked layers (frontend → API → database) while pinned code snippets assemble in DOM |
| `roadmap` | Home + both course pages | 4 glowing waypoints on a curved path: Mini Project 1 → Mini Project 2 → Major Project → Live Project; camera travels along it with scroll |
| `python` | Python page hero | Nodes form an intertwined double helix (two-strand motif) in Python's blue/yellow accent |
| `java` | Java page hero | Nodes form a rising, steaming cup silhouette made of points with orbiting rings, Java accent orange/red |
| `calm` | About, Contact, Thank-you | Crystal recedes, slow drift, low cost |

All geometry is procedural (points/instanced meshes + line segments); total 3D JS + assets budget < 1 MB gzipped
including three/r3f/drei subsets (only imported Drei helpers).

**Low tier / reduced motion:** a static image generated by the seeded "code network" algorithm (also used for OG images).

## 7. Motion and transitions

- Lenis smooth scroll (disabled under reduced motion), GSAP ScrollTrigger for pinned scroll story and roadmap.
- Split-text reveals, gradient-mask headings, counter animation for stats (counters only animate real numbers the
  client provides; placeholders render as text).
- Course cards: 3D tilt + glare on hover (pointer: fine only); magnetic CTA buttons (desktop only).
- Route transitions: View Transitions API (`document.startViewTransition`) with a curtain/clip-path wipe; the course card
  morphs into the course page hero via shared `view-transition-name`. Fallback: Framer Motion `AnimatePresence`.
  The 3D scene morphs in parallel.
- Custom cursor (desktop, pointer: fine), technology marquee, scroll progress bar.
- `prefers-reduced-motion`: no smooth scroll, no tilt/magnet, no 3D motion, instant cross-fades.

## 8. Course page structure (identical for both)

Hero with course 3D motif → who it's for → outcomes → module-by-module syllabus (accordion + animated timeline) →
tools you'll master → projects (2 mini + 1 major, from brief) → live-project experience → 4-step roadmap →
duration / batches / mode (`[COURSE DURATION]`, `[BATCH TIMINGS]`, mode `[ONLINE/OFFLINE]`) → fees `[FEES]` →
certificate preview (designed mock with "Sample" watermark) → FAQ → enquiry CTA. Sticky "Enquire Now" + WhatsApp bar
on mobile.

Content (modules, projects, FAQs) lives in typed files `content/courses/*.ts`, one source of truth for the pages,
the JSON-LD and the Notion content DB seed.

## 9. Enquiry flow and backend

**Form fields:** name, phone (Indian 10-digit, optional +91), email (optional), course (Python / Java / Not sure),
preferred batch (Morning / Afternoon / Evening / Weekend), consent checkbox; hidden `source` (page path + UTM) and a
honeypot field.

**Flow:** client validation (zod) → POST to Supabase Edge Function `submit-enquiry` → server re-validates with the same
schema rules, rejects honeypot hits, rate-limits by IP hash (5 per 10 min) → inserts into `leads` → returns ok →
redirect to `/thank-you?name=…&course=…` → "Continue on WhatsApp" opens `wa.me/[WHATSAPP NUMBER]?text=…`.
On network failure the form keeps the data and shows a WhatsApp fallback, so no enquiry is lost silently.

**Supabase:** new free project "vertex-technologies" in ap-south-1 (Mumbai).

```
leads(id uuid pk, name text, phone text, email text null, course text check in (...),
      preferred_batch text, source text, created_at timestamptz default now())
```
RLS enabled, **no anon policies** (anon cannot read or write). Only the edge function, using the service role inside
Supabase, inserts. Staff read via the dashboard. `get_advisors` (security + performance) must be clean.

**Tests (TDD):** shared validation schema, phone normaliser, WhatsApp link builder, edge function handler
(valid, invalid, honeypot, rate limit, DB error).

## 10. Brand, design system and SEO

- Brand from scratch: voice, messaging, taglines, logo concept (a "V" built from a vertex/graph), favicon set.
- Tokens: primitive → semantic → component CSS variables; dark (default) and light themes, AA contrast in both.
  Two alternate themes (theme-factory) for comparison.
- Marathi toggle for key headings and CTAs (client-side dictionary, `lang="mr"` on swapped text). Marathi copy is a
  draft to be checked by a native speaker `[REVIEW MARATHI]`.
- SEO: per-page title/meta, EducationalOrganization + LocalBusiness on Home/About/Contact, Course on each course page,
  sitemap.xml, robots.txt, OG image per page.

## 11. Other deliverables (after the website design is fixed)

Figma (tokens, desktop + mobile frames for Home and both course pages, Code Connect), Canva (brand kit, A4 brochure,
admission poster, Instagram posts + stories per course), Drive folder "Vertex Website Assets", Notion tracker + course
content DB, Chrome QA report (360 / 768 / 1440 px screenshots, form test, console errors, Lighthouse), pre-launch list.
Nothing in this list is shared or published without the client's OK.

## 12. Decided by the client

- Main goals: enquiry form + WhatsApp chat.
- Brand from scratch.
- New free Supabase project for Vertex.
- Approach B: persistent 3D world.

## 13. Calls I made (client can override)

- Code is built in a local git repo and copied to a new folder on the client's D: drive, unless a GitHub repo is provided.
- Dark theme default, light theme available.
- Course motifs: helix for Python, point-cloud cup for Java.
- Form fields as listed in §9 (email optional, because many students enquire by phone).
- Mobile gyroscope interaction is opt-in via a tap on iOS (browser permission rule).
- Lighthouse 90+ treated as a target; LCP/CLS as hard limits.

## 14. Left to the builder

Exact component decomposition, animation timings and easing, particle counts per tier, copy wording within the brand
voice, test framework (Vitest).
