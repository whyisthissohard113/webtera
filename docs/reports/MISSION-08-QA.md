# Mission 08 — QA / Regression for WT-09 Hero & Startup-JS Changes (Stage 08E)

**Date:** 2026-12-09 (local session)
**Mission:** 08, stage 08E (QA / regression)
**Branch:** `optimization/webtera-performance`
**Scope:** Read-only QA of the already-implemented, uncommitted WT-09 change set (Stage 08B hero visibility + Stage 08C startup-JS deferral). No application source, `scripts/`, `package.json`, lockfiles, `.env.example`, `README.md`, `next.config.ts`, or `docs/project/*` edited. No commit, push, deploy, live/production email, or `RESEND_API_KEY` set in any shell, file, or deployment environment. Only this report was added.

## Revision and change set under test

- HEAD: `1a3bb72d4bcb99cfd9a378bc568174a9a434642e` (`chore: record mission 07 cleanup`)
- `git status --short --branch` at start (expected working-tree state):
  ```
  ## optimization/webtera-performance...origin/optimization/webtera-performance
   M src/app/page.tsx
   M src/components/Hero.tsx
   M src/components/MouseSpotlight.tsx
  ?? docs/reports/MISSION-08-BASELINE.md
  ?? src/components/DeferredEffects.tsx
  ```
- `git diff --stat`: `src/app/page.tsx` (+22/−201 across the three files: 22 insertions, 201 deletions), `src/components/Hero.tsx`, `src/components/MouseSpotlight.tsx`. New untracked `src/components/DeferredEffects.tsx`.

## Commands, exit codes and evidence

### 1. Backups (before build)

Backed up `public/robots.txt`, `public/sitemap.xml`, `public/sitemap-0.xml` to `C:\Users\damia\AppData\Local\Temp\opencode\mission08-qa\*.bak`. SHA-256 (also the canonical Mission 07 values):

| File | SHA-256 |
|---|---|
| `robots.txt` | `71864874EFEDCAF0E2439DA459ED8BE1F09C7C9068221F0A4C610E1DE823835F` |
| `sitemap.xml` | `FB5726B8E117631D03CE309494576F4D92855C947C4F0523538B4276F5840207` |
| `sitemap-0.xml` | `6317C8FF32E0235354AFD3E6B6AE724F80F59C6A9EEFC4CA0FE20F5816A8045C` |

### 2. TypeScript / lint / build

| Command | Exit | Evidence |
|---|---:|---|
| `npx.cmd tsc --noEmit` | 0 | No output. |
| `npm.cmd run lint` | 0 | 3 warnings, 0 errors, all pre-existing and **none in changed files**: `FullScreenSection.tsx:39` unused `tiltX`; `PostCard.tsx:53` `react-hooks/exhaustive-deps`; `TechStack3D.tsx:19` unused `context`. |
| `npm.cmd run build` | 0 | Next.js 16.5.0 (Turbopack). Compiled in 4.3s. `postbuild` (`next-sitemap`) completed. Only informational build line: experiments `optimizeCss` / `optimizePackageImports` (pre-existing config). |

Build route table (no `/api/status` route present):

```
┌ ○ /
├ ○ /_not-found
├ ƒ /api/contact
├ ○ /icon.svg
└ ○ /privacy
```

`postbuild` rewrote `public/robots.txt` and `public/sitemap-0.xml`; both were restored byte-for-byte and re-verified to the hashes above. `git status --short public/` is clean.

### 3. Production server

`npm.cmd run start -- -p 32125` → Ready in 686 ms. Checks below made against `http://127.0.0.1:32125`. Server stopped by PID after testing; port 32125 confirmed free.

## Pass/fail table

| # | Check | Result | Evidence |
|---|---|---:|---|
| 1 | `GET /` | PASS | HTTP `200`, 112,077 bytes. |
| 2 | `GET /privacy` | PASS | HTTP `200`, 23,529 bytes. |
| 3 | `GET /api/status` | PASS | HTTP `404` (route absent from build). |
| 4 | `POST /api/status` (`{}`) | PASS | HTTP `404`. |
| 5 | `/` served HTML contains hero H1 | PASS | `Crafting efficient,` present. |
| 6 | `/` served HTML contains LCP paragraph | PASS | `We are Webtera` present. |
| 7 | True `opacity:0` occurrences in served `/` | PASS | **0** matches of `opacity:0` not followed by `.`/digit. All 11 `opacity:` substrings are non-zero (`0.5`…`1.25`) from unrelated CSS. |
| 8 | Hero section has no opacity gate | PASS | Served tag: `<section class="relative flex items-center pt-24 … md:pb-6 perspective-1000">` (no `style`). |
| 9 | H1 has no opacity gate | PASS | `style="transform-style:preserve-3d;perspective:1500px"` only. |
| 10 | LCP paragraph has no opacity gate | PASS | `style="transform-style:preserve-3d"` only. |
| 11 | Section IDs about/process/services/contact | PASS | `id="about"`, `id="process"`, `id="services"`, `id="contact"` all present in served HTML. |
| 12 | Hero CTA hrefs | PASS | `href="#contact"` and `href="#process"` present. |
| 13 | Privacy link from home | PASS | `href="/privacy"` present (Footer + Contact consent label). |
| 14 | `/privacy` draft banner | PASS | Contains `Draft notice pending legal review` / "working draft". |
| 15 | `/privacy` home link + H1 | PASS | `href="/"` present; `Privacy Notice` H1 present. |
| 16 | Banned strings in served `/` HTML | PASS | None: `iubenda`, `googletagmanager`, `gtag(`, `dataLayer`, `_vercel/insights`, `_vercel/speed-insights`, `/api/status`. |
| 17 | Banned strings in served `/privacy` HTML | PASS | None (same list). |
| 18 | Banned strings in referenced JS chunks | PASS | 19 unique chunk URLs (18 home + 13 privacy, de-duplicated) fetched and scanned: **0 matches**. |
| 19 | Banned strings in all built client chunks | PASS | All 28 `.next/static/**/*.js` scanned: **no matches** (covers the deferred decorative chunks too). |
| 20 | Security headers on `/` | PASS | `X-Frame-Options: DENY`; `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`; `Permissions-Policy: camera=(), microphone=(), geolocation=()`; `X-DNS-Prefetch-Control: on`. |
| 21 | `X-Powered-By` absent | PASS | Header not present. |
| 22 | Deferred overlays absent from SSR HTML | PASS | `noiseFilter`/`feTurbulence` false, `radial-gradient(600px` false, floating/particle markers false — deferral active. |
| 23 | Contact: `{}` | PASS | `400` `{"error":"Invalid contact details"}`. |
| 24 | Contact: missing privacy | PASS | `400` `{"error":"Invalid contact details"}` (valid-shaped fields, no `privacy`). |
| 25 | Contact: valid shape + `privacy:true`, no key | PASS | `500` `{"error":"Failed to send email"}` — generic, no stack/secret. |
| 26 | Contact: oversized body | PASS | `413` `{"error":"Request is too large"}`. |
| 27 | Mocked successful delivery (see §5) | PASS | `200` `{"success":true}`, escaping verified, no secret leak. |
| 28 | Protected files unchanged vs HEAD | PASS | `git diff --name-only` empty for `next.config.ts`, `src/app/api/contact/route.ts`, `src/lib/readJsonBody.ts`, `src/lib/contactFields.ts`, `src/app/privacy/page.tsx`, `src/app/layout.tsx`, `src/components/Contact.tsx`, `src/components/Footer.tsx`, `public/`. |
| 29 | No Three.js source imports | PASS | `rg` for `three` / `@react-three/*` over `src` → no matches. |
| 30 | Diff limited to expected files | PASS | Only `page.tsx`, `Hero.tsx`, `MouseSpotlight.tsx` modified; `DeferredEffects.tsx` and `MISSION-08-BASELINE.md` untracked. |
| 31 | Cleanup / restore | PASS | Server stopped; port 32125 free; public hashes match canonical; `git status` unchanged from start (plus this report). |

## 5. Mocked successful email-delivery harness (the check Mission 07 could not perform)

- Harness path: `C:\Users\damia\AppData\Local\Temp\opencode\mission08-qa\mock-delivery.mts` (outside the repo).
- Runner: `npx.cmd -y tsx@4` (resolved from the npm `_npx` cache only; **nothing installed into the repo**).
- Method: imported the **real** route module from source via a `file://` URL — `src/app/api/contact/route.ts` — with `tsx` resolving the `@/*` tsconfig path alias and `next/server`. `globalThis.fetch` was replaced with a mock that captured the single outbound call and returned `new Response('{"id":"mock-email-id"}', {status:200})`.
- Environment: set **in-process only** (`process.env` inside the harness; not exported to the shell, not written to any file, not read by the running server): `RESEND_API_KEY=TEST_MOCK_KEY` (dummy test token), `CONTACT_EMAIL=test@example.com`, `EMAIL_FROM=test@example.com`.
- Request payload: `name = 'Attacker <script>alert("xss")</script>'`, `email = john.doe@example.com`, `message = "First line\nSecond line with <b>bold</b> & ampersand"`, `privacy: true`.

Observed (key redacted):

```
responseStatus: 200
responseBody: { "success": true }
fetchCallCount: 1
requestMethod: POST
requestUrl: https://api.resend.com/emails
authorization: Bearer <redacted-test-key>
contentType: application/json
from: test@example.com
to: test@example.com
reply_to: john.doe@example.com
subject: New Contact from Attacker <script>alert("xss")</script>
htmlHasEscapedScript: true          (html contains &lt;script&gt;)
htmlHasNoRawScriptTag: true         (no raw <script> in html)
htmlEscapesAmpersand: true
htmlHasBrForNewline: true
textPreservesRawName: true          (plain-text keeps raw user value, by design)
responseLeaksKey: false
responseLeaksToEmail: false
HARNESS_PASS=true   (node exit 0)
```

This proves the success path end-to-end (validation → Resend request shape → HTML escaping → plain-text preservation → `{success:true}`) **without sending real mail and without leaking the key or recipient in the client response**. Harness source and HTML dumps were removed after the run; Lighthouse JSON and the public-file backups remain in the temp dir for evidence.

## 6. Lighthouse (same profile as Missions 05/07)

Method: local production build on loopback via `next start` (port 32125); Lighthouse **13.6.0** (npm `_npx` cache) with installed **Chrome 158.0.8127.37**; flags `--chrome-flags="--headless --no-sandbox --disable-gpu" --only-categories=performance,accessibility,best-practices,seo --output=json`; 3 fresh runs per device, default mobile simulation for mobile and `--preset=desktop` for desktop. All 6 runs exited 0. Raw JSON in `C:\Users\damia\AppData\Local\Temp\opencode\mission08-qa\lh-{mobile,desktop}-{1..3}.json`.

Medians (3 runs/device):

| Metric | Mobile | Desktop |
|---|---:|---:|
| Performance | **73** (74, 73, 73) | **94** (94, 93, 98) |
| Accessibility | **96** (96, 96, 96) | **96** (96, 96, 96) |
| Best Practices | **100** | **100** |
| SEO | **100** | **100** |
| FCP | 1,157 ms | 419 ms |
| LCP | 1,157 ms | 419 ms |
| CLS | 0 | ~0.000006 |
| TBT | 1,715 ms | 189 ms |
| Speed Index | 2,728 ms | 1,141 ms |
| Total transfer | 393,192 B (script 297,387 B; font 53,388 B) | 393,192 B (script 297,387 B; font 53,388 B) |
| Long tasks (count) | 20 | 6 |
| Requests | 30 | 32 |
| Console errors | 0 | 0 |
| Removed-tracker requests | 0 | 0 |

**LCP element** confirmed as the hero paragraph on both profiles: selector `section.relative > div.max-w-7xl > div.max-w-4xl > p.text-base`, node label "We are Webtera — A full-stack engineering, code artisans…", served style `transform-style: preserve-3d` only. LCP == FCP on both profiles, i.e. the hero paragraph now paints at first contentful paint with no JS-gated reveal. Element render delay from `lcp-breakdown-insight`: mobile 487 ms (TTFB 15 ms), desktop 675 ms (TTFB 30 ms).

Reference movement (informational, **not** a controlled cross-session comparison): Mission 07 AFTER local medians were mobile LCP 5.229 s / desktop LCP 1.286 s; this run measures 1.157 s / 0.419 s respectively. Environment, host load and Chrome build differ across sessions, so this is directional, not a guaranteed deployed delta.

## Regressions by severity

- **Blocking / high / medium:** none found in the tested scope. Build, typecheck, lint, served-HTML, chunk, header, contact-contract and mocked-delivery checks all pass.
- **Low / observations (pre-existing, not caused by this change set):**
  - Mobile TBT remains ~1.7 s and long-task count ~20 (GSAP/startup weight). The hero paint fix decouples LCP from this, but startup JS is still heavy — a follow-up opportunity, not a regression.
  - Accessibility stays at 96 on both profiles (pre-existing; not investigated in this stage).
  - Navbar emits `href="#posts"` but there is no `id="posts"` in this local run because `DEVTO_USERNAME` is unset (posts section not rendered). Environment-dependent, pre-existing.
  - `#skills` anchor is absent by design; `SkillsShowcase` uses `id="services"` and nav targets `#services`. Pre-existing naming, unchanged.
  - Hero entrance reveal animation was intentionally removed (documented Stage 08B trade-off for LCP); geometry/layout unchanged.
  - Contact form relies on client-side (react-hook-form) validation, so no native `required` attributes appear in SSR HTML — pre-existing.

## Limitations (not run)

- **No real browser automation**: Playwright/Puppeteer are not installed; no interactive mobile-menu toggle, keyboard traversal, focus-visible rendering, live reduced-motion toggle, responsive re-render, or post-interaction network capture was exercised. Navigation/anchor/reduced-motion/responsive claims rest on served HTML and source inspection only.
- **No comparable screenshots**: no screenshot tooling available.
- **No automated contrast/axe pass**.
- **Lighthouse is local headless loopback**, not the Vercel deployment; mobile uses simulated throttling. Scores are not directly attributable to production and differ between sessions even with the same profile.
- **No real email** was sent; delivery is validated only against a mocked `fetch`.
- **Removed trackers "after interaction"** were verified statically (all 28 built client chunks, including deferred chunks, contain no banned strings) rather than via a live interactive session; no interactive browser was available.

## Cleanup verification

- Server stopped; port `32125` free.
- `public/robots.txt`, `public/sitemap.xml`, `public/sitemap-0.xml` restored and re-hashed to the canonical values above.
- `git status --short --branch` unchanged from the start of QA apart from this report file.

## Next action

Return to the orchestrator/implementation owner. No regressions found; the change set is QA-PASS for the tested scope, with the stated evidence limits (no interactive browser, no contrast tooling, no screenshots, local-only Lighthouse). Keep the Stage 08B/08C changes for the later comparable measurement/approval step; do not commit/push/deploy from this QA stage.
