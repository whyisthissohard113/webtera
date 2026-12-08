# Mission 07 — Integration cleanup and availability retirement

8 December 2026 · `whyisthissohard113/webtera` · `optimization/webtera-performance` · starting revision `335d80d` · tasks **WT-08** and **WT-14**.

**Outcome.** Iubenda, Google Analytics, Vercel Analytics and Vercel Speed Insights are removed from the application, dependencies, lockfiles, environment example and README. The availability indicator, status API, desktop tracker and navbar polling are retired. A first-party `/privacy` draft replaces the hosted policy links and is linked from the contact consent label and the footer. Contact, Resend delivery and the server-side privacy acknowledgement are preserved, and the Mission 05 hardening is untouched. Local typecheck, lint, production build and QA pass. The AFTER measurement removes the retired requests and all console errors, with Best Practices moving 96 → 100 on both profiles. **Publication and release remain gated**: the privacy notice needs legal review, Vercel dashboard and firewall settings need owner action, and the Mission 06/WT-13 release evidence and explicit deployment approval are still outstanding.

## Scope

| Task | State after mission | Evidence |
|---|---|---|
| WT-08 — first-party privacy notice, remove Iubenda and agreed telemetry | Implemented locally; **legal review pending** | This report, [baseline audit](MISSION-07-BASELINE-AUDIT.md), [QA](MISSION-07-QA.md) |
| WT-14 — retire availability indicator, status API, desktop tracker and polling | Retired locally; **operator/dashboard confirmation pending** | Same |

Authorised by the owner's Mission 07 instruction and the recorded decision that retirement is in scope. No deployment, merge, production push or live form submission occurred.

## Delegation record

| Stage | Specialist | Result |
|---|---|---|
| 1. Pre-implementation audit and BEFORE baseline | `01-website-auditor` | Complete. Inventories, six Lighthouse runs and request evidence in [MISSION-07-BASELINE-AUDIT.md](MISSION-07-BASELINE-AUDIT.md). Application untouched. |
| 2. Implementation | `02-cleanup-engineer` | **Partial — worker hit the free-usage limit mid-run** after applying the code, dependency and lockfile changes but before writing its report or running final checks. No report was produced. The orchestrator reviewed the full diff, restored the build-generated public files, and completed typecheck, lint and production build itself. The implementation content is the worker's; the verification and recording are the orchestrator's. |
| 3. QA and regression | `06-qa-engineer` | Complete. All scoped checks pass; see [MISSION-07-QA.md](MISSION-07-QA.md). |
| 4. AFTER Lighthouse and comparison | `01-website-auditor` | Complete. Six runs and delta table in [MISSION-07-AFTER-LIGHTHOUSE.md](MISSION-07-AFTER-LIGHTHOUSE.md). Source untouched. |

No two workers edited overlapping files concurrently. The implementation stage is recorded here because the specialist could not file its own report.

## Changes by group

### Group 1 — privacy notice and vendor telemetry

| File | Change |
|---|---|
| `src/app/privacy/page.tsx` | **Added.** First-party, server-rendered draft notice: controller identity, data collected, purposes, processors (Resend, Vercel, owner mailbox), cookies/analytics/storage statement, hosting metadata, third-party content (DEV Community, Cloudinary), retention, POPIA rights and Information Regulator, change note, draft banner and home link. Metadata with `/privacy` canonical. |
| `src/components/Contact.tsx` | Consent-label link repointed from the hosted Iubenda URL to internal `/privacy` via `next/link`. Required checkbox, wording and error message unchanged. |
| `src/components/Footer.tsx` | Privacy Policy link repointed to internal `/privacy`. Styling unchanged. |
| `src/app/layout.tsx` | Removed `IubendaScript`, `GoogleAnalytics`, `SpeedInsights` and `Analytics` imports and mounts. Metadata, fonts, provider and provider order otherwise unchanged. |
| `src/components/IubendaScript.tsx`, `src/components/GoogleAnalytics.tsx`, `src/types/iubenda.d.ts` | **Deleted.** Includes the 500 ms consent poll, `gtag`/`dataLayer` globals and the Iubenda config/events. |
| `src/components/ResourceHints.tsx` | Removed the `googletagmanager.com` and `cdn.iubenda.com` hints. Kept font preconnects and the DEV/Cloudinary hints. |
| `package.json`, `package-lock.json`, `yarn.lock` | Removed `@vercel/analytics` and `@vercel/speed-insights`. Both locks synchronised, including the peer-descriptor lines that referenced them. |
| `.env.example`, `README.md` | Removed Iubenda and GA variable names; README documents `/privacy` and the retirement. |

### Group 2 — availability retirement

| File | Change |
|---|---|
| `src/components/Navbar.tsx` | Removed status state, refs, modal animations, close handler, Rome clock, `/api/status` polling, status copy/config, both status pills and the status modal, plus status-only icons. Preserved scroll behaviour, logo, four nav links, "Let's Talk", hamburger animation, mobile overlay and the GitHub/LinkedIn/Mail links. |
| `src/components/StatusBadge.tsx`, `src/app/api/status/route.ts`, `src/lib/statusStore.ts` | **Deleted.** The unreferenced duplicate badge, the public status API and the process-local store are gone. |
| `scripts/tracker.js`, `start-tracker.bat`, `run-tracker-hidden.ps1`, `run-tracker-hidden.vbs`, `setup-windows-autostart.ps1`, `restart-tracker.ps1`, `README-WINDOWS.md` | **Deleted.** No tracker entry point or Windows autostart guide remains. |
| `package.json`, `package-lock.json`, `yarn.lock` | Removed the `tracker` script, `dotenv` and optional `desktop-idle`. `axios` is retained because Contact uses it. |
| `.env.example`, `README.md` | Removed `STATUS_API_SECRET`, `TRACKER_API_URL` and all tracker/status instructions; README states the feature is retired. |

**Total repository change:** 23 tracked files changed (24 insertions, 1,717 deletions) before adding the new privacy route and this mission's four reports. `public/` assets, `lighthouse-report.html` and the historical reports are unchanged.

## Verification

### Static and build (orchestrator, after worker completion)

| Command | Result |
|---|---|
| `npx tsc --noEmit` | Exit 0 |
| `npm run lint` | Exit 0, 0 errors. Three pre-existing warnings in `FullScreenSection.tsx`, `PostCard.tsx`, `TechStack3D.tsx`; none in changed files. |
| `npm run build` | Exit 0. Next 16.5.0 routes: `/`, `/_not-found`, `/api/contact`, `/icon.svg`, `/privacy`. **No `/api/status`.** `next-sitemap` completed; `robots.txt` and both sitemaps restored byte-for-byte afterwards. |
| Dependency tree | `npm ls --depth=0` healthy; no `@vercel/*`, `dotenv` or `desktop-idle`. |
| Reference scan | Zero matches in `src/`, `package.json`, `.env.example`, `README.md`, `next.config.ts` and both locks for iubenda, googletagmanager, gtag, dataLayer, `@vercel/analytics`, `@vercel/speed-insights`, `/api/status`, statusStore, StatusBadge, desktop-idle, `STATUS_API_SECRET`, `TRACKER_API_URL`, `NEXT_PUBLIC_GA`, `NEXT_PUBLIC_IUBENDA` and dotenv. Historical reports and the saved Lighthouse HTML are excluded and untouched. |

### QA (local production server, no provider key)

| Check | Result |
|---|---|
| `/` and `/privacy` | 200 and 200; privacy HTML contains the draft banner, one `h1`, nine ordered `h2`s, Resend, Vercel, POPIA and a home link |
| Privacy links | Contact consent label and footer both resolve to `/privacy` in the served HTML; no `target="_blank"` on the internal links |
| Retired endpoints | `GET` and `POST /api/status` → 404 |
| Served HTML and all referenced JS chunks | No iubenda, googletagmanager, gtag, dataLayer, `_vercel/insights`, `_vercel/speed-insights` or `/api/status` strings |
| Security headers | `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, strict-origin referrer policy and the permissions policy present; `X-Powered-By` absent; image restrictions unchanged |
| Contact contract (no Resend key) | `{}` → 400; missing privacy → 400; valid + `privacy:true` → 500 generic; oversized → 413. No secret, stack or success response. No email sent. |
| Protected files | `readJsonBody.ts`, `contactFields.ts`, `api/contact/route.ts`, `next.config.ts` headers/images, `devToCover.ts`, `PersonSchema.tsx` and public assets identical to HEAD |

### AFTER vs BEFORE Lighthouse (Lighthouse 13.6.0, headless Chrome 158, three runs per profile)

| Metric (median) | Mobile before → after | Desktop before → after |
|---|---|---|
| Performance | 45 → 51 | 73 → 70 |
| Accessibility | 96 → 96 | 96 → 96 |
| Best Practices | **96 → 100** | **96 → 100** |
| SEO | 100 → 100 | 100 → 100 |
| LCP | 5.869 s → 5.229 s | 1.249 s → 1.286 s |
| TBT | 3,340 ms → 2,018 ms | 449 ms → 548 ms |
| CLS | 0.000040 → 0 | 0.0000054 → 0 |
| Speed Index | 5.482 s → 3.977 s | 2.210 s → 2.062 s |
| Transfer | 399,030 B → 389,206 B (−9,824 B) | same |

Attributable wins: the two Vercel telemetry requests and `/api/status` are absent from all six AFTER runs; console errors fall from 4 per run to 0; Best Practices reaches 100. CLS reaches 0, consistent with removing the mobile status pill, though it was already negligible. **Performance-score, TBT, LCP and FCP movements are mixed and not attributable to this mission**: mobile carried the CPU-calibration warning on 3/3 before runs and 1/3 after, and the remaining bottlenecks (hero render delay, main-thread script work) were out of scope. INP and field data were not measured.

Iubenda and GA never loaded in either local build because no `.env*` file existed, so their removal is evidenced by the code, lockfile and chunk scans above, not by the local Lighthouse runs. A public supplementary run in the baseline audit shows the pre-change vendor footprint only and must not be treated as comparable.

## Privacy notice — review status

The `/privacy` page is a **draft**, visibly marked as pending legal review, and does not claim compliance. Publication requires legal review and at least these edits/confirmations:

1. The retention section currently ends "The exact retention period requires owner confirmation." The owner must supply the real period and lawful basis, and that sentence must be replaced before publication.
2. Confirm the legal entity/registration details, trading name and a monitored contact address; `hello@webtera.co.za` is taken from the repository default and was not independently verified.
3. Confirm processor agreements and any cross-border transfer position for Resend, Vercel, the owner's email provider, DEV Community and Cloudinary.
4. Confirm whether hosting/security cookies or Vercel dashboard-level collection remain, then align the cookie paragraph.
5. Review the POPIA rights text and Information Regulator reference; add any other jurisdiction if applicable.
6. Remove the draft banner only after the above is signed off, and record the review date.

A copy nit remains in the current draft: the retention section still ends with wording that asks the reader to note owner confirmation. It should be replaced during the legal edit before publication. It was left in place because the orchestrator has no application-edit permission and the change belongs to the review pass.

## Tracker shutdown coordination

On 7 December 2026 this host was inspected read-only for active tracker processes, the `StackbyteStatusTracker` scheduled task and startup entries. None were present. No tracker process, scheduled task, startup shortcut or service runner was found to stop. Other operator workstations were **not** inspectable; the owner must confirm no desktop tracker is still running before the retirement is treated as complete, because old clients will now receive 404 responses from `/api/status`.

Outside the repository and still owned by the owner:

- Remove `NEXT_PUBLIC_IUBENDA_POLICY_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID` and `STATUS_API_SECRET` from Vercel.
- Review or disable Vercel Analytics and Speed Insights collection settings.
- Remove any firewall/rate rule targeting `POST /api/status`.
- Confirm no other machine or launch method still runs the tracker.

## Preserved behaviour

- Contact form, field validation, acknowledgement screen and error handling.
- Resend delivery path and the `privacy === true` server check; consent is no longer coupled to Iubenda/GA state.
- `readJsonBody` request-size limit, escaping, typed validation, provider timeout and no-redirect policy from Mission 05.
- `next.config.ts` security headers, image restrictions (SVG disabled, zero redirects, sandbox CSP) and image allowlist.
- Branding, layout, navigation, hero animation, mobile menu, SEO metadata and sitemap generation.

## Checks that could not run

- No real-browser interaction pass: keyboard traversal, mobile-menu behaviour, reduced-motion runtime, focus-visible rendering, screen-reader output and automated colour contrast. No Playwright/puppeteer is installed and none was added.
- No mocked or live Resend success-path test. Only the unconfigured-provider failure path was proven; no email was sent.
- No env-configured or deployed request check for Iubenda/GA, and no production Lighthouse run.
- No Vercel runtime, build, image-runtime, environment-scope, firewall or rollback verification.
- INP and field Core Web Vitals.

## Risks and blockers

| Risk | Status and next action |
|---|---|
| Unreviewed privacy notice | Highest gate. Legal review plus the six items above before publication. The draft banner must not ship as final by accident. |
| Old tracker clients | Any surviving desktop tracker will log HTTP 404. Confirm shutdown on all operator machines. |
| Vercel configuration drift | Unused env names and analytics collection remain until the owner updates the dashboard. |
| Release security gates | Mission 06/WT-13 evidence (runtime, installer, dependency findings, rate limiting, patched rollback target) is still open. No deployment. |
| Pre-existing a11y issue | `CodeRain.tsx` colour contrast keeps Accessibility at 96; out of this mission's scope. |
| Performance | No regression proven, but no performance improvement claimed. Hero/main-thread work remains for WT-09. |
| Worker failure | The cleanup specialist hit the usage limit; the diff was reviewed line-by-line by the orchestrator and independently re-verified by QA. |

## Rollback

- Revert the mission commit to restore the previous code, dependencies and tracker/status files; run `npm ci` with the restored lockfiles.
- The availability feature is intentionally retired; restarting the tracker also requires restoring the status route, store, UI and secret.
- Re-adding Iubenda or GA would require restoring the components, types, hints, env names and vendor configuration; no vendor credentials were changed here.
- Deep link `/privacy`: no redirect exists, but no public deployment of this commit has occurred.
- `public/robots.txt` and the ignored sitemaps were restored to their pre-mission hashes; no rollback needed.

## Commands and evidence

`git status --short --branch`, `git log`, `rg` inventories and scans, `Get-FileHash`, `npm uninstall`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm run start`, `curl`/`Invoke-WebRequest` against loopback, `npm exec --yes --package=lighthouse@13.6.0 -- lighthouse …` (six runs per stage), `npm ls --depth=0`, `schtasks /query`, process inspection and startup-folder listing. Raw Lighthouse JSON, build logs and public-file backups are in temporary folders outside the checkout (`mission07-before`, `mission07-qa`, `mission07-after`); this report and the two specialist reports preserve the extracted figures. No secrets or environment values are reproduced.

## Next action

1. Owner: obtain legal review of `/privacy` and supply the retention period, entity details, processor/transfer position and contact address; apply the review edits and remove the draft banner.
2. Owner: retire the Vercel environment names, review analytics/speed-insights collection and remove the status firewall rule; confirm tracker shutdown on all workstations.
3. Then resume the separate WT-13 release gate (runtime, installer, dependency findings, rate limiting, patched rollback target) and seek explicit deployment approval. Do not deploy or merge from this mission.
