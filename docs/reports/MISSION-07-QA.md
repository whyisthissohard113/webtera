# Mission 07 — QA, security and regression testing (WT-08 / WT-14)

**Date:** 2026-12-08  
**Mission:** 07, stage 3 of 4 (QA, security, regression)  
**Branch:** `optimization/webtera-performance`  
**Scope:** Read-only QA of the already-implemented WT-08/WT-14 state. No application source, `.env.example`, `package.json`, lockfiles, `README.md`, or `next.config.ts` edited. No commit, no push, no deployment, no live production form submission, no `RESEND_API_KEY` set.

## Evidence

### 0) Pre-test state / constraints

- `git status --short` (before tests) showed the expected WT-08/WT-14 implementation change set plus the prior baseline report:
  - Modified: `.env.example`, `README.md`, `package-lock.json`, `package.json`, `src/app/layout.tsx`, `src/components/Contact.tsx`, `src/components/Footer.tsx`, `src/components/Navbar.tsx`, `src/components/ResourceHints.tsx`, `yarn.lock`
  - Deleted: `scripts/README-WINDOWS.md`, `scripts/restart-tracker.ps1`, `scripts/run-tracker-hidden.ps1`, `scripts/run-tracker-hidden.vbs`, `scripts/setup-windows-autostart.ps1`, `scripts/start-tracker.bat`, `scripts/tracker.js`, `src/app/api/status/route.ts`, `src/components/GoogleAnalytics.tsx`, `src/components/IubendaScript.tsx`, `src/components/StatusBadge.tsx`, `src/lib/statusStore.ts`, `src/types/iubenda.d.ts`
  - Untracked: `docs/reports/MISSION-07-BASELINE-AUDIT.md`, `src/app/privacy/`
- Backed up generated public files before build to `C:\Users\damia\AppData\Local\Temp\opencode\mission07-qa\`:
  - `public/robots.txt` SHA-256 `71864874EFEDCAF0E2439DA459ED8BE1F09C7C9068221F0A4C610E1DE823835F`
  - `public/sitemap.xml` SHA-256 `FB5726B8E117631D03CE309494576F4D92855C947C4F0523538B4276F5840207`
  - `public/sitemap-0.xml` SHA-256 `6317C8FF32E0235354AFD3E6B6AE724F80F59C6A9EEFC4CA0FE20F5816A8045C`
- Confirmed root `lighthouse-report.html` hash unchanged (not modified): SHA-256 `31718CBC508C4B888D0204CF52C16420A0C09306D0B61BDF329D88BA0BBB5E26`.

## Pass/fail table

| # | Check | Result | Evidence |
|---|---|---:|---|
| 1a | `npx.cmd tsc --noEmit` | PASS | Exit code `0` (no output/errors). |
| 1b | `npm.cmd run lint` | PASS (warnings pre-existing) | Exit code `0`. 3 warnings, 0 errors: `FullScreenSection.tsx:39` unused `tiltX`; `PostCard.tsx:53` `react-hooks/exhaustive-deps` rotation/useEffect; `TechStack3D.tsx:19` unused `context`. None in touched mission files. |
| 1c | `npm.cmd run build` | PASS | Exit code `0`. Next.js 16.5.0 (Turbopack) compiled successfully; TypeScript finished; static pages generated (7/7). Route table: `○ /`, `○ /_not-found`, `ƒ /api/contact`, `○ /icon.svg`, `○ /privacy`. **No `/api/status` route present.** Only warning: `Experiments (use with caution): optimizeCss / optimizePackageImports` (pre-existing config). `next-sitemap` postbuild completed. |
| 2a | Runtime `GET /` | PASS | `npm run start -- -p 32130` served HTTP `200` (content length 113,969 bytes). |
| 2b | Runtime `GET /privacy` | PASS | HTTP `200`. HTML contains draft-review notice (`role="note"`, "This notice is a working draft..." / "Draft notice pending legal review"), `<h1>Privacy Notice</h1>`, processor names `Resend` and `Vercel`, `POPIA`, and home link `href="/"`. |
| 2c | Footer/Contact privacy link in served HTML | PASS (minor label note) | Home HTML contains `href="/privacy"` in Footer ("Privacy Policy" link) and Contact consent label (`I agree to the ... <a ... href="/privacy">Privacy Policy</a> ...`). Links point to `/privacy` as required. Minor: visible label text is "Privacy Policy" (not "Privacy Notice"); functional target is correct. |
| 2d | Retired status API | PASS | `GET /api/status` => HTTP `404`, body empty. `POST /api/status` (JSON `{}`) => HTTP `404`, body empty. Route absent from build and responds 404 at runtime. |
| 2e | No banned tracker strings in served HTML/JS | PASS | Scanned served `/` HTML and all 18 referenced JS chunks; scanned `/privacy` HTML and all 13 referenced JS chunks. Patterns checked: `iubenda`, `googletagmanager`, `gtag(`, `dataLayer`, `_vercel/insights`, `_vercel/speed-insights`, `/api/status`. Result: `NO_MATCHES` (home + privacy). |
| 2f | Security headers on `/` | PASS | `X-Frame-Options: DENY`; `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`; `Permissions-Policy: camera=(), microphone=(), geolocation()`; `X-Powered-By`: ABSENT. |
| 2g | `next.config.ts` image restrictions unchanged | PASS (read-only confirmation) | Confirmed: `dangerouslyAllowSVG: false` (line 22), `maximumRedirects: 0` (line 23), `contentDispositionType: "attachment"`, restrictive CSP `script-src 'none'; sandbox;`, `poweredByHeader: false`. No changes made. |
| 2h | Contact contract (no provider key, no env values printed) | PASS | (a) `POST /api/contact` `{}` => `400` `{"error":"Invalid contact details"}`. (b) missing `privacy` (valid-shaped fields, no privacy) => `400` `{"error":"Invalid contact details"}`. (c) valid-shaped with `privacy:true` => `500` `{"error":"Failed to send email"}` (generic failure, not success; no stack trace, no secret). (d) oversized body (~40k message) => `413` `{"error":"Request is too large"}`. No email sent (no RESEND_API_KEY configured); no secret/stack leaked. |
| 2i | Privacy page accessibility/structure (HTML evidence) | PASS (limited) | One `<h1>` ("Privacy Notice"); 9 ordered `<h2>`s (Who we are, Information we collect, Service providers, Cookies, analytics and storage, Hosting and technical data, Third-party content, Retention, Your rights, Changes); draft banner uses `role="note"`; links have visible `underline`/`hover:underline` classes; "Back to home" has `focus:outline-none focus:ring-2 focus:ring-primary/50`; no `target="_blank"` on internal/privacy links (0 found). Contrast classes not known-failing by inspection but **automated contrast testing not available**. |
| 3a | Protected files unchanged from HEAD | PASS | `git diff --name-only` for `src/lib/readJsonBody.ts`, `src/lib/contactFields.ts`, `src/app/api/contact/route.ts`, `next.config.ts`, `src/lib/devToCover.ts`, `src/components/PersonSchema.tsx`, public assets: no output (unchanged). |
| 3b | Navbar preserves required elements; no status refs | PASS | `src/components/Navbar.tsx` contains logo/WEBTERA, nav links (About/Portfolio/Services/Contact), "Let's Talk", hamburger/mobile overlay refs and toggle, GitHub/LinkedIn/Mail links. `rg` for `status|/api/status|StatusBadge|statusStore` in Navbar: no matches. |
| 3c | Axios still declared/used by Contact only (source) | PASS | `src/components/Contact.tsx` imports axios and posts `/api/contact`; handles Axios error status. `rg` shows axios only in `Contact.tsx` and Footer credit link (`https://axios-http.com`); no other source usage. (Dependency declaration in package files is part of expected mission change set; not edited by QA.) |
| 4 | README stale tracker/Iubenda/GA/Vercel telemetry instructions | PASS WITH NOTE | No instructions to use Iubenda, GA, Vercel telemetry, or the retired tracker. README documents `/privacy` (line 17, 168) and states retirement (line 172: "The real-time availability indicator, status API, navbar polling and desktop tracker were retired..."). Line 172 mentions retired names as a retirement notice (not an instruction) — acceptable but slightly stale wording; no action taken (README not edited). |
| 5 | Cleanup: public files restored + git status clean of QA changes | PASS | Server stopped (PID 17448). Restored `robots.txt`, `sitemap.xml`, `sitemap-0.xml` from backup; post-restore SHA-256 matched pre-build values exactly. `git status --short` after cleanup shows only the intended mission changes plus the two mission reports (`MISSION-07-BASELINE-AUDIT.md`, this report) — no QA-generated source/config drift. |

## Limitations / not run

- **No Playwright/browser automation** available in this session; interactive keyboard traversal, real focus-visible rendering, mobile menu behavior, reduced-motion behavior, and screen-reader announcements were not exercised in a live browser.
- **No automated contrast testing** (axe/Lighthouse/contrast tooling not run); contrast was only sanity-checked by absence of known-failing patterns claim cannot be made beyond class inspection.
- **No mocked Resend harness / no real email send**. Contact case (c) confirms generic 500 failure when provider key is absent; it does not prove a successful Resend send path.
- **No live production submission** (explicitly forbidden).
- **No local `.env` values inspected/printed**.
- Build/start used local production build on port `32130`; not a Vercel deployment/runtime proof.

## Pre-existing warnings / notes

- ESLint: 3 pre-existing warnings in `FullScreenSection.tsx`, `PostCard.tsx`, `TechStack3D.tsx` (0 errors).
- Next build warning: experimental `optimizeCss`/`optimizePackageImports` (pre-existing config).
- `next-sitemap` regenerated `public/robots.txt` and sitemaps during build; restored byte-for-byte.

## Regressions / risks

- **No blocking regression found** in the tested scope.
- Minor: Contact/Footer label reads "Privacy Policy" while page/README call it "Privacy Notice" (link target is correct `/privacy`). Low UX/copy inconsistency only.
- README line 172 retains retired-feature names in a retirement statement (not an instruction). Low.
- Legal review still required for the draft privacy notice before publication (content is explicitly marked draft).

## Release recommendation

**QA recommendation: PASS for the scoped WT-08/WT-14 cleanup/regression checks performed**, with limitations noted. The build is clean (tsc/lint/build pass), retired status endpoint is absent (route + runtime 404), no banned tracker/telemetry strings were found in served home/privacy HTML or referenced JS chunks, security headers are present, contact validation/failure behavior is bounded and leak-free on the tested cases, and the first-party `/privacy` route is served and linked.

**Deployment remains subject to separate approval** and the existing release gates: privacy notice legal review, Vercel/runtime configuration evidence, dependency/rate-limit review per Mission 06, and explicit production release approval. Do not deploy from this QA step.
