# Vertex Technologies website

Marketing and admissions site for **Vertex Technologies – Technical Institute of Computer Science, Satara**.
Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · shadcn-style UI on Radix · React Three Fiber ·
GSAP + ScrollTrigger · Lenis · React View Transitions · Supabase (enquiries).

Pages: Home, Python Full Stack, Java Full Stack, About, Admissions/Contact, Thank-you.

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in the values below
npm run dev                  # http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm test` | Vitest (unit + component tests) |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint |
| `npm run sync:edge` | Copy `lib/enquiry/schema.ts` into the Supabase function (run after editing validation) |
| `npx tsx scripts/gen-still.ts` | Regenerate the generative hero fallback images |

## Environment variables

| Name | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Vercel / `.env.local` | Canonical URL, e.g. `https://www.vertextechnologies.in` (used for sitemap, OG, JSON-LD) |
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel / `.env.local` | `https://<project-ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Vercel / `.env.local` | Supabase publishable (anon) key. Safe in the browser: the `leads` table has no public access. |
| `ALLOWED_ORIGIN` | Supabase function secret | Comma-separated site origins allowed to call the function, e.g. `https://www.vertextechnologies.in,https://vertex.vercel.app` |
| `IP_SALT` | Supabase function secret | Random string used to hash visitor IPs for rate limiting (no raw IPs are stored) |

If the Supabase variables are missing, the form shows a friendly error with a WhatsApp fallback instead of failing silently.

## Enquiry backend (Supabase)

- Table `public.leads` (`supabase/migrations/20261129000000_leads.sql`): name, phone (E.164), email, course, preferred_batch,
  source (page + UTM), ip_hash, created_at.
- **Row Level Security is on with no policies**, and `anon`/`authenticated` have no grants. Nobody can read or write
  leads from the browser. Supabase's advisor will show an INFO "RLS enabled, no policy" on `leads`: this is intentional.
- Edge Function `submit-enquiry` validates with the same zod schema as the form, drops honeypot submissions silently,
  rate-limits 5 per 10 minutes per hashed IP, ignores duplicates (same phone + course within 10 minutes) and inserts
  with the service role.
- Staff read enquiries in the Supabase dashboard → Table editor → `leads` (export CSV from there).

Deploy (Supabase CLI):

```bash
supabase link --project-ref <project-ref>
supabase db push
supabase secrets set ALLOWED_ORIGIN=https://your-domain IP_SALT=$(openssl rand -hex 16)
supabase functions deploy submit-enquiry --no-verify-jwt   # also pinned in supabase/config.toml
```

## Deploy to Vercel

1. Push this repo to GitHub and import it in Vercel (framework preset: Next.js).
2. Add `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. Deploy, then add the production domain to the function's `ALLOWED_ORIGIN` secret.
4. Submit `https://<domain>/sitemap.xml` in Google Search Console and create/verify the Google Business Profile.

## Editing content

| What | File |
|---|---|
| Address, phone, WhatsApp, email, hours, Maps embed, social links | `content/site.ts` |
| Course titles, modules, projects, tools, FAQs, duration, fees, batches | `content/courses.ts` |
| Headings and button labels | `content/copy.ts` |
| Mentors, testimonials, stats | `components/sections/Mentors.tsx`, `components/sections/Stats.tsx` |
| Campus photos | `app/about/page.tsx` (put images in `public/`) |

Everything in `[SQUARE BRACKETS]` is a placeholder. Search the repo for `\[` to find them all. Never replace a
placeholder with an invented number or quote: use real figures and testimonials only.

## How the 3D works

One `<Canvas>` (`components/three/`) persists across routes and morphs between scenes (crystal, stack, roadmap,
Python helix, Java cup, calm). To protect phones:

- The page always renders a still generative image first (`public/hero-still*.svg`); text is the LCP element.
- three.js loads only after the visitor's first interaction (scroll, touch, mouse, key) and an idle slot.
- A capability tier decides quality: `high` (desktop), `mid` (most phones, fewer nodes, lower pixel ratio),
  `low` (low memory, Data Saver, reduced motion, no WebGL, or under 30 fps measured) which never loads 3D.
- The canvas pauses when the tab is hidden and falls back to the still image if WebGL is lost.

## Accessibility

WCAG 2.2 AA target: one H1 per page, skip link, visible focus rings, labelled form fields with inline errors,
44px touch targets, AA contrast in both themes (checked by `tests/tokens.test.ts`), and `prefers-reduced-motion`
disables smooth scroll, tilt, magnetic buttons, cursor, 3D and transitions.

## Vertex Tech School (handbook; free for now, paid 1-year access ready)

Free mode is on (`HANDBOOK_FREE` in `lib/handbook/access.ts`): everyone can read it, and content is served from `public/handbook-data/subjects.json`. To go paid, set it to `false`, delete `public/handbook-data/`, and set up Supabase as below.

Pages: `/handbook` (landing), `/handbook/account` (sign up, submit payment reference, see status), `/handbook/read`
(the handbook), `/handbook/admin` (staff approvals).

- Students sign up with Supabase Auth (email + password), then submit name, phone, course and a payment reference
  (UPI transaction ID or receipt number). No card details are ever collected.
- Staff approve on `/handbook/admin`. Approval sets `approved_at = now()`; `expires_at` is `approved_at + 1 year`.
- The content lives only in `public.handbook_subjects`, readable only while `has_handbook_access()` is true (RLS).
  It is not committed to this repo or bundled into the site.
- Migration: `supabase/migrations/20261213000000_handbook_access.sql`.

Setup:

```bash
supabase db push
# load content from the handbook folder (needs the service role key; never put it in the site env)
SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SERVICE_ROLE_KEY=... npx tsx scripts/handbook/import.ts ../ComputerScienceHandbook
# approvers: vertextechnologie@gmail.com is seeded; add more with
# insert into public.handbook_admin_emails (email) values ('staff@example.com');
```

In Supabase Auth settings, add the site's `/handbook/account/` URL to the redirect allow list for confirmation emails.
