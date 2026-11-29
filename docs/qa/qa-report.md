# QA report: Vertex Technologies website (build 10588c8)

Tested 2026-11-29 on a production build (`next build && next start`) with headless Chrome. Lighthouse 13.6 ran on localhost, so there's no network latency. Expect lower real-world scores on 4G.

## Lighthouse

| Page | Mobile perf | A11y | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Home | 96 | 100 | 100 | 100 | 0.9 s | 0 | 220 ms |
| Python Full Stack | 93 | 100 | 100 | 100 | 0.9 s | 0 | 330 ms |
| Java Full Stack | 91 | 100 | 100 | 100 | 0.9 s | 0 | 380 ms |
| About | 90 | 100 | 100 | 100 | 0.8 s | 0 | 410 ms |
| Contact | 98 | 100 | 100 | 100 | 0.8 s | 0 | 160 ms |
| Home (desktop) | 100 | 100 | 100 | 100 | 0.2 s | 0 | – |
| Python (desktop) | 100 | 100 | 100 | 100 | 0.2 s | 0 | – |

The 3D bundle (three.js + scenes) is 247 KB gzipped, under the 1 MB budget. It isn't part of first-load JS, and it loads only after the first interaction.

## Breakpoints and console (360 / 768 / 1440 px × 6 routes = 18 runs)

- Every run had exactly one H1 per page, no horizontal overflow, and 0 console errors or warnings (after scrolling the full page to trigger 3D and animations).
- Screenshots: `docs/qa/screens/<width>-<page>.png`.
- Navigating Home → course page at 1440 via the header: the new page renders correctly, the home pinned section doesn't leak, and there are no errors.
- Returning to /contact after a successful submit: the form is cleared and the button is enabled.

## Enquiry form end to end

- Unit and component tests cover validation, phone formats, Devanagari names, double submit, timeout, the WhatsApp fallback, the honeypot, the rate limit, dedupe and CORS (149 tests passing).
- **Pending:** a live submit against Supabase. It's blocked until the owner approves deploying the backend.

## Code review

Whole-branch review: 1 critical, 5 important and 15 minor findings. The critical, all 5 important and 4 minor findings are fixed. The remaining minors are low risk and listed in the review report.

## Not yet tested

- Real Android and iOS devices (GPU tiers, gyroscope prompt on iOS).
- Claude in Chrome on the owner's machine (the dev server runs in a cloud workspace, so local Chrome can't reach it until it's deployed or run locally).
