# Mission 07 — Pre-implementation audit and BEFORE baseline

7 December 2026 · `whyisthissohard113/webtera` · branch `optimization/webtera-performance` · revision **`335d80d`** · stage 1 of 4 for WT-08 and WT-14.

**Outcome.** The checkout was clean at the expected revision. This stage inventories every Iubenda, Google Analytics, Vercel telemetry and availability reference, records a reproducible local production baseline (three mobile and three desktop Lighthouse 13.6.0 runs), and preserves the pre-build copies of generated public files. No application, package, lockfile, configuration or project-record file was changed. No commit or push was made.

## Scope and constraints

- Read-only with respect to `src/`, `scripts/`, `public/`, `package.json`, `package-lock.json`, `yarn.lock`, `.env.example`, `README.md` and `next.config.ts`.
- Only this report was added. `docs/project/` was not edited.
- No live form submission, contact POST, secret value, deployment or dashboard change.
- The saved root `lighthouse-report.html` was not modified or regenerated. Its SHA-256 is `31718CBC508C4B888D0204CF52C16420A0C09306D0B61BDF329D88BA0BBB5E26`, matching the historical value recorded in Mission 05.

## Repository state

| Check | Result |
|---|---|
| `git status --short --branch` at start | `## optimization/webtera-performance...origin/optimization/webtera-performance`, no working-tree entries |
| `git log -1 --oneline` | `335d80d Register Webtera agents and record security release readiness` |
| Expected HEAD | `335d80d` — match, no mismatch reported |
| Node / npm | Node **24.20.0**, npm **11.19.0** |
| Lighthouse | **13.6.0**, cached under `C:\Users\damia\AppData\Local\npm-cache\_npx\ba16b138af87a83e` (no download needed) |
| Chrome | **158.0.8127.37** (HeadlessChrome 158) |
| Local env files | `.env.example` only. No `.env`, `.env.local` or other env file was present. |

## Commands run

| Command | Result |
|---|---|
| `git status --short --branch`; `git log -1 --oneline` | Clean tree; expected revision |
| `rg` inventories over source, scripts, docs and config | Results in Part A |
| `Get-FileHash public\robots.txt,public\sitemap.xml,public\sitemap-0.xml` | Recorded below; copies saved to `C:\Users\damia\AppData\Local\Temp\opencode\mission07-before\*.bak` |
| `npm.cmd run build` | Exit **0** in a network-enabled production build; log at `...\mission07-before\build.log` |
| `npm.cmd run start -- -p 32129` | Ready in 681 ms; `GET http://127.0.0.1:32129/` returned **200**, 115,234 bytes |
| 6 × `npm.cmd exec --yes --package=lighthouse@13.6.0 -- lighthouse http://127.0.0.1:32129/ --chrome-flags=--headless --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=...` (3 mobile default, 3 with `--preset=desktop`) | All exit **0**; six JSON files saved |
| 1 supplementary public run on `https://webtera.vercel.app/` (mobile, performance + best-practices) | Exit **0**; labelled non-comparable evidence only |
| Restore `robots.txt`, `sitemap.xml`, `sitemap-0.xml` from backup; re-hash; `git status --short` | Byte-identical hashes; clean tree |

## Part A — Integration inventory (no edits)

### A1 — Iubenda

| Location | Evidence |
|---|---|
| `src/components/IubendaScript.tsx` | Line 3 imports `IubendaConfig`; 7 defines the component; 8 reads `NEXT_PUBLIC_IUBENDA_POLICY_ID`; 11–43 builds `window._iub.csConfiguration` with banner styling, storage and `onConsentGiven`/`onConsentRejected` callbacks that dispatch custom events (32–37); 45–47 returns `null` when the ID is absent; 50–58 loads `https://cdn.iubenda.com/cs/iubenda_cs.js` with `strategy="lazyOnload"`. |
| `src/app/layout.tsx` | Line 2 imports `IubendaScript`; line 121 mounts it inside `BackgroundProvider` (outside `SmoothScroll`). |
| `src/types/iubenda.d.ts` | Whole file (1–38): `IubendaConfig`, `IubendaArray`, and global `Window._iub`, plus coupled `gtag`/`dataLayer` globals at 33–34. |
| `src/components/ResourceHints.tsx` | Line 15 `<link rel="dns-prefetch" href="https://cdn.iubenda.com" />`. Font, GTM, dev.to and Cloudinary hints are separate lines 4–17. |
| `src/components/Contact.tsx` | Form type `privacy: boolean` at 18; checkbox 720–752 with `register("privacy")` required 725–727; hosted policy anchor 734–743 reading the env ID; inline error 746–750. |
| `src/components/Footer.tsx` | Hosted policy anchor 272–284 reading the env ID. |
| Env name (name only) | `NEXT_PUBLIC_IUBENDA_POLICY_ID` — `.env.example:11`, `README.md:101` and `README.md:233`. No value is reproduced here. |
| `next.config.ts` | No Iubenda reference. No removal needed for this vendor. |
| `public/` | No Iubenda reference in `robots.txt`, sitemap files, `site.webmanifest` or other public assets. |
| Historical docs | `docs/reports/MISSION-01`, `02`, `04`, `05`, `06`, `docs/project/ROADMAP.md:7`, `AGENTS.md:4`. Keep as history; do not rewrite. |

Public HTML observation: the current production homepage HTML contains two hosted Iubenda policy anchors (Contact and Footer), one Iubenda DNS hint and the matching React payload copy. It does not contain the Iubenda script tag in initial HTML because the script is client-mounted. The policy ID visible in public links is the same committed example ID found in `.env.example`.

### A2 — Google Analytics

| Location | Evidence |
|---|---|
| `src/components/GoogleAnalytics.tsx` | Whole file 1–88. Line 9 reads `NEXT_PUBLIC_GA_MEASUREMENT_ID`; 11–13 mount flag; 15–59 requires mount + ID, polls `window._iub.getConsent` every **500 ms** (47), listens for `iubendaConsentGiven`/`iubendaConsentRejected` (44–45) and removes both on cleanup (51–58); 61–63 renders nothing until consent; 67–71 lazy loads `https://www.googletagmanager.com/gtag/js?id=…`; 72–85 inline init pushes to `window.dataLayer` and calls `gtag('config', …)`. |
| `src/app/layout.tsx` | Line 1 imports; line 122 mounts after `IubendaScript`. |
| Coupling | `src/types/iubenda.d.ts:33–34` declares `Window.gtag` and `Window.dataLayer` inside the Iubenda type file. No other file calls `gtag` or `dataLayer`. |
| `src/components/ResourceHints.tsx` | Line 14 `dns-prefetch` to `https://www.googletagmanager.com`. |
| Env name (name only) | `NEXT_PUBLIC_GA_MEASUREMENT_ID` — `GoogleAnalytics.tsx:9`, `.env.example:18`. Not present in README. |
| `next.config.ts` | No GA reference. |

### A3 — Vercel Analytics and Speed Insights

| Location | Evidence |
|---|---|
| `src/app/layout.tsx` | Lines 7–8 import `{ Analytics }` from `@vercel/analytics/next` and `{ SpeedInsights }` from `@vercel/speed-insights/next`; 125–126 mount both inside `SmoothScroll`, outside the Iubenda consent gate. |
| `package.json` | `@vercel/analytics` **^1.6.1** at line 18; `@vercel/speed-insights` **^1.3.1** at line 19. |
| `package-lock.json` | Root declarations lines 15–16; resolved entries `node_modules/@vercel/analytics` (2788) and `node_modules/@vercel/speed-insights` (2826). |
| `yarn.lock` | `@vercel/analytics@^1.6.1` at 727; `@vercel/speed-insights@^1.3.1` at 732. |
| Env names | None. The packages have no explicit application environment variable in their imports. |
| Dashboard | Vercel project analytics/speed-insights collection settings are outside the repository and unverified. |

### A4 — Availability stack

| Location | Evidence |
|---|---|
| `src/components/Navbar.tsx` | Status type 24; state `status/loading/showStatusModal/isClosingModal` 56–59; modal refs 69–70; modal animation effects 168–213; close handler 215–222; Rome clock effect 224–238; **poll `/api/status` every 10 s** 240–261; status copy/config 263–306; desktop pill 356–374; mobile pill 382–402; full status modal 500–642. Icons used only by status UI: `X` 528, `Activity` 538, `MapPin` 570, `Clock` 579, `MessageSquare` 593, `Wifi` 604, `Zap` 616, `ShieldCheck` 632, `Globe` 636. `Github` 466, `Linkedin` 473 and `Mail` 494 are unrelated social/menu links and must stay. |
| `src/components/StatusBadge.tsx` | Unreferenced component (only `README.md:220` mentions it). Defines its own poll on `/api/status` every 10 s at 124–145, Rome clock 108–122, status copy 147–190, floating pill 196–221, modal 223–365. Duplicates Navbar's status copy. |
| `src/app/api/status/route.ts` | Whole file 1–35. `GET` 10–12 returns the process-local status with `Cache-Control: no-store`; `POST` 14–35 fails closed without `STATUS_API_SECRET` (15–18), enforces a 2 KiB body (20), constant-time digest comparison (27), and status allow-list (30–31). |
| `src/lib/statusStore.ts` | Whole file 1–40. Process-local state (comment 1–2), allow-list 4–8, initial value 16–19, 70 s staleness timeout 21–32, setter 34–40. |
| `scripts/tracker.js` | Requires Axios 2 and dotenv 4; reads `TRACKER_API_URL` and `STATUS_API_SECRET` 6–7, 60 s idle threshold 8; exits without secret 10–13 and without optional `desktop-idle` 15–21; posts status with timeout/no redirects 23–31; redacted error logging 32–39; starts immediately and every **30 s** 42–44. |
| `scripts/start-tracker.bat` | `node scripts/tracker.js` line 3. |
| `scripts/run-tracker-hidden.ps1` | Hidden PowerShell runner; references tracker 1–26. |
| `scripts/run-tracker-hidden.vbs` | Startup wrapper; runs tracker hidden 1–28. |
| `scripts/setup-windows-autostart.ps1` | Registers scheduled task **`StackbyteStatusTracker`** (29, 61) with VBS wrapper (39) at system startup. |
| `scripts/restart-tracker.ps1` | Restarts `StackbyteStatusTracker` 4–26. |
| `scripts/README-WINDOWS.md` | Full Windows tracker operations guide (approx. 250 lines): env setup 11–12, scheduled task 34, manual start 46–73, disable/enable/unregister 73–99, restart/verification 102–195, troubleshooting 217–249. |
| `package.json` | Script `"tracker": "node scripts/tracker.js"` line 11; `axios` ^1.13.2 line 20; `dotenv` ^17.2.3 line 22; optional `desktop-idle` ^1.3.0 lines 34–36. |
| `package-lock.json` / `yarn.lock` | `desktop-idle` and `dotenv` entries present (lock roots 19/44 and 1169/1193). `axios` is also required by Contact, so it is not a tracker-only dependency. |
| `.env.example` | `STATUS_API_SECRET` line 2; `TRACKER_API_URL` line 3. |
| `README.md` | Real-time status claim 3 and 16; Axios credit 43; env block 79–81; full status-tracker section 116–177; architecture/`status` route 188–194; `statusStore` 205; `StatusBadge` 220; `STATUS_API_SECRET` 228; `npm run tracker` 241. |
| Callers of `/api/status` | Only `Navbar.tsx:243`, `StatusBadge.tsx:127` and `scripts/tracker.js:27`. No other application or script caller found. |
| Axios callers | `src/components/Contact.tsx:4` (import) and `:454` (POST `/api/contact`); `scripts/tracker.js:2` and `:27`. `Footer.tsx:70–72` is only a credit link to axios-http.com. |
| dotenv / desktop-idle callers | `scripts/tracker.js` only. Next.js loads `.env*` itself, so app code does not need `dotenv`. |

### A5 — Privacy route and links

- **No privacy route exists.** `src/app/` contains only `layout.tsx`, `page.tsx`, `error.tsx`, `not-found.tsx`, assets, `api/contact` and `api/status`. There is no `src/app/privacy/`.
- Both notice links currently point to the hosted Iubenda policy: `Contact.tsx:734–743` and `Footer.tsx:272–284`.
- The contact form's consent is a local required checkbox (`Contact.tsx:720–752`) and the server requires the literal boolean `privacy === true` (`src/app/api/contact/route.ts:36`). That check is independent of the Iubenda banner and must survive replacement.
- Replacement must therefore create a first-party route and repoint both links before the hosted links and banner are removed.

### A6 — Documentation/config follow-ups outside `src/`

These become stale or operationally misleading when the integrations are removed. Historical mission reports are evidence and should not be rewritten.

| Area | Follow-up |
|---|---|
| `README.md` | Remove/replace Iubenda env line 100–101 and 233; remove status/tracker claims 3, 16, 43, 79–81, 116–177, 188–194, 205, 220, 228, 241; adjust project-structure block 182–208 to drop `status/`, `statusStore.ts`, `tracker.js`. |
| `.env.example` | Remove `STATUS_API_SECRET`/`TRACKER_API_URL` 1–3, the Iubenda block 10–11 and `NEXT_PUBLIC_GA_MEASUREMENT_ID` 18 after code removal; keep Resend 5–8 and social/dev.to 13–17. |
| `package.json` | Remove `tracker` script 11; remove `@vercel/analytics` 18 and `@vercel/speed-insights` 19; remove `dotenv` 22 and optional `desktop-idle` 34–36 only after confirming no remaining caller; keep `axios` 20 for Contact. |
| Both lockfiles | Regenerate/synchronise both `package-lock.json` and `yarn.lock` for any dependency removal. Do not hand-edit only one. |
| `scripts/` | Remove `tracker.js`, `start-tracker.bat`, `run-tracker-hidden.ps1`, `run-tracker-hidden.vbs`, `setup-windows-autostart.ps1`, `restart-tracker.ps1` and `README-WINDOWS.md`, or replace the README with retirement instructions after operator shutdown. |
| `next.config.ts` | No vendor-specific configuration found; no change expected. Keep Mission 05 image restrictions and security headers. |
| `public/` and `next-sitemap.config.js` | No vendor references. Sitemaps are generated/ignored and must be preserved or restored after builds. |
| `docs/project/` | ROADMAP step 3, TASKS WT-08/WT-14 states, PROJECT-STATUS mission 07 row and HANDOVER steps need updating after implementation; DECISIONS already records the retirement decision. |
| Vercel dashboard (outside repo) | Retire `NEXT_PUBLIC_IUBENDA_POLICY_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID` and `STATUS_API_SECRET` after code removal; review Analytics/Speed Insights collection settings and any firewall rule for `POST /api/status`. Requires owner evidence and separate approval. |
| `AGENTS.md` and `.opencode/agents/` | Policy/instructions mention Iubenda and Mission 07 scope; they are not runtime configuration. Update only if the owner wants policy wording aligned. |

## Part B — Build and BEFORE baseline

### B1 — Preserved public files

| File | SHA-256 before build | After build | Final (restored) |
|---|---|---|---|
| `public/robots.txt` | `71864874…E823835F` | changed by next-sitemap | `71864874…E823835F` |
| `public/sitemap.xml` (ignored) | `FB5726B8…5840207` | regenerated | `FB5726B8…5840207` |
| `public/sitemap-0.xml` (ignored) | `6317C8FF…6A8045C` | regenerated | `6317C8FF…6A8045C` |

Backups: `C:\Users\damia\AppData\Local\Temp\opencode\mission07-before\robots.txt.bak`, `sitemap.xml.bak`, `sitemap-0.xml.bak`. Restoration was byte-for-byte by hash. `git status --short` after restoration showed no change.

### B2 — Production build

`npm.cmd run build` exited **0**.

```
▲ Next.js 16.5.0 (Turbopack)
✓ Compiled successfully in 4.3s
  Running TypeScript ... Finished TypeScript in 7.6s
✓ Generating static pages using 3 workers (7/7) in 1313ms
Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/contact
├ ƒ /api/status
└ ○ /icon.svg
> postbuild: next-sitemap → generation completed (1 index, 1 sitemap)
```

- Warnings: only Next's `Experiments (use with caution)` notice for `optimizeCss`/`optimizePackageImports`. No build or TypeScript warnings were printed. ESLint was not run in this stage.
- **First Load JS:** Next.js 16.5 Turbopack does not print per-route First Load JS. As a substitute, the built output contains **21 JS files, 1,041,713 B uncompressed** and **1 CSS file, 88,723 B uncompressed** — the same totals recorded in Mission 05. These are not Lighthouse transfer figures.
- The build regenerated `public/robots.txt` and the ignored sitemaps; all three were restored.

### B3 — Baseline method

- Target `http://127.0.0.1:32129/` served by `next start` from this build. `/` returned HTTP 200.
- Lighthouse 13.6.0, headless Chrome 158, simulated throttling. Mobile used default Lighthouse mobile emulation; desktop used `--preset=desktop`. Categories: performance, accessibility, best-practices, SEO. Three sequential runs per device, no concurrent load.
- Raw JSON: `C:\Users\damia\AppData\Local\Temp\opencode\mission07-before\before-mobile-{1,2,3}.json` and `before-desktop-{1,2,3}.json`; parsed summary in `summary.json`.
- All three mobile runs emitted the CPU-calibration warning ("slower CPU than Lighthouse expects"). Desktop runs emitted no warnings.

### B4 — Measurements

Times in seconds unless stated. Transfer/JS/CSS in bytes.

| Device | Run | Perf | A11y | BP | SEO | FCP | LCP | TBT (ms) | CLS | SI | Transfer | Unused JS | Unused CSS | Long tasks |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Mobile | 1 | 45 | 96 | 96 | 100 | 0.976 | 5.879 | 3,340 | 0.001609 | 5.482 | 399,030 | 45,228 | 0 | 20 |
| Mobile | 2 | 44 | 96 | 96 | 100 | 0.958 | 5.869 | 3,758 | 0.000040 | 5.604 | 399,030 | 45,228 | 0 | 20 |
| Mobile | 3 | 48 | 96 | 96 | 100 | 0.939 | 5.418 | 2,576 | 0 | 4.717 | 399,030 | 45,251 | 0 | 20 |
| **Mobile median** | — | **45** | **96** | **96** | **100** | **0.958** | **5.869** | **3,340** | **0.000040** | **5.482** | **399,030** | **45,228** | **0** | **20** |
| Desktop | 1 | 73 | 96 | 96 | 100 | 0.399 | 1.224 | 449 | 0.0000054 | 2.217 | 399,030 | 45,439 | 0 | 6 |
| Desktop | 2 | 80 | 96 | 96 | 100 | 0.409 | 1.358 | 282.5 | 0.0000059 | 2.187 | 399,030 | 45,439 | 0 | 8 |
| Desktop | 3 | 72 | 96 | 96 | 100 | 0.385 | 1.249 | 477 | 0 | 2.210 | 399,030 | 45,439 | 0 | 8 |
| **Desktop median** | — | **73** | **96** | **96** | **100** | **0.399** | **1.249** | **449** | **0.0000054** | **2.210** | **399,030** | **45,439** | **0** | **8** |

Additional observed values:

- Mobile long-task maximum: 851 ms, 822 ms, 737 ms. Desktop: 276 ms, 217 ms, 242 ms.
- Unused JS is concentrated in two chunks: `4172ssl2kzr-4.js` (22,917/23,091 B wasted) and `04zpk7emb-i0i.js` (22,311/22,348 B wasted). Unused CSS audit reported 0 savings.
- Script transfer is **301,355 B** per run (identical to Mission 05), CSS 15,121 B, fonts 53,388 B, document 22,103 B. Total-byte-weight reports 399,030 B.
- Long-task attribution (mobile run 1): `4172ssl2kzr-4.js` 2,853 ms aggregate, document 832 ms, `0icdx8t35pcf8.js` 705 ms, unattributable 110 ms, `02by_wm7c48rp.js` 96 ms. Desktop run 1: same chunk 365 ms, unattributable 276 ms, document 171 ms.
- **LCP element:** the hero paragraph, `<p class="text-base sm:text-lg md:text-xl text-gray-400 …">` beginning “We are Webtera — A full-stack engineering, code artisans, digital problem solvi…”, in `section.relative > div.max-w-7xl > div.max-w-4xl`. It carries an animation transform in both device runs. The LCP breakdown insight reported TTFB 44 ms and element render delay 2,451 ms (mobile run 1), and TTFB 38 ms / render delay 3,225 ms (desktop run 1); the reported LCP metrics are higher than those subparts, so the insight should not be treated as a complete LCP budget.
- **CLS sources:** all shifts are negligible (≤0.00161). Mobile runs 1–2 shifted the navbar mobile container `nav.fixed > div.max-w-7xl > div.md:hidden` (the status pill, label “AWAY”) by 0.001609 and 0.000040. Desktop runs 1–2 shifted `div.flex-1 > div.relative > div.flex > div` by about 5.4e-6. Mobile run 3 and desktop run 3 recorded no layout shifts.
- INP was not measured. It is a field metric and is not inferred from TBT.

### B5 — Request presence

Unique request union across the six local runs (32 entries; the 19 JS chunk requests are listed after this block, each requested in 6/6 runs):

```
6/6 200  22,103  Document    http://127.0.0.1:32129/
6/6 200     867  Fetch       http://127.0.0.1:32129/?_rsc=5CB68i4pnAekjehf
6/6 200   3,358  Fetch       http://127.0.0.1:32129/?_rsc=8nTjltbQWvg6NcbE
6/6 200  15,121  Stylesheet  http://127.0.0.1:32129/_next/static/chunks/1r8i7wfkemkk8.css
6/6 200  23,604  Font        http://127.0.0.1:32129/_next/static/media/07a39a8a4660cc7c-s.p.0r6juujl39pe6.woff2
6/6 200  29,784  Font        http://127.0.0.1:32129/_next/static/media/605ce01b664af129-s.p.0wgildi0cnwt9.woff2
6/6 200     774  Manifest    http://127.0.0.1:32129/site.webmanifest
6/6 200   1,468  Other       http://127.0.0.1:32129/icon.svg
6/6 404     470  Script  FLAG http://127.0.0.1:32129/_vercel/insights/script.js
6/6 404     470  Script  FLAG http://127.0.0.1:32129/_vercel/speed-insights/script.js
6/6 200     596  Fetch   FLAG http://127.0.0.1:32129/api/status
```

19 JS chunk requests (6/6, all 200): `02by_wm7c48rp.js` 9,532 · `04zpk7emb-i0i.js` 34,146 · `0812qis6tkqrn.js` 4,708 · `0icdx8t35pcf8.js` 27,662 · `1_nedjwgk2y0n.js` 10,521 · `1aiggghhkvz54.js` 8,809 · `1k4yhoghkjsb4.js` 23,101 · `1qcm55zgz47sw.js` 2,986 · `1ye59_sy_cgqy.js` 18,030 · `1ymfrfa46p0-v.js` 1,793 · `2p77a7aq5aknf.js` 1,390 · `2qkn2ta7d6hyn.js` 2,942 · `2tgpdtu_4-emo.js` 45,789 · `3h9nsp14y5ana.js` 9,613 · `3t0ma7drwli-g.js` 1,506 · `3trhar_05ik7q.js` 8,788 · `4172ssl2kzr-4.js` 72,583 · `41gpip06hs3_v.js` 11,758 · `turbopack-2lihmh2pdnr2x.js` 4,758. All under `/_next/static/chunks/`.

Desktop-only: two inline `data:image/svg+xml` images (0 B transfer, 3/6 runs each). Total request counts: 30 mobile, 32 desktop per run.

| Vendor / endpoint | Present in local baseline? | Evidence |
|---|---|---|
| Iubenda (`cdn.iubenda.com`, `cs.iubenda.com`, `idb.iubenda.com`) | **No — 0/6 runs** | `NEXT_PUBLIC_IUBENDA_POLICY_ID` was not set at build time, so `IubendaScript` returned `null`. Absence is environmental, **not** evidence of removal. |
| Google Analytics / Tag Manager | **No — 0/6 runs** | `NEXT_PUBLIC_GA_MEASUREMENT_ID` was not set; even if set, GA is behind the consent gate. Same environmental limitation. |
| Vercel Speed Insights | **Yes — 6/6**, HTTP 404, 470 B | Script mounted by `layout.tsx:125`; loopback has no Vercel endpoint. |
| Vercel Analytics | **Yes — 6/6**, HTTP 404, 470 B | Script mounted by `layout.tsx:126`; loopback has no Vercel endpoint. |
| `/api/status` | **Yes — 6/6**, HTTP 200, 596 B | Navbar 10 s poll; one capture per run window. |
| Other third-party hosts | **None** | Fonts are self-hosted (`/_next/static/media`); no dev.to/Cloudinary request in these runs. |

### B6 — Accessibility and console findings

| Check | Finding |
|---|---|
| Accessibility score | 96 in all six runs. The only failing audit is `color-contrast`. |
| Colour contrast | Decorative CodeRain code lines (`src/components/CodeRain.tsx:88`) render at 12 px with foreground `#0c2a33` on `#0d1117`, ratio **1.25** against the required 4.5. Failing nodes: 4, 5 and 2 in mobile runs; 7, 12 and 9 in desktop runs. These nodes are exposed to assistive technology (no `aria-hidden`). Pre-existing; unrelated to the approved removals. |
| Best Practices | 96 in all six runs, caused solely by `errors-in-console`: **4 entries per run** — the two Vercel telemetry 404s plus two “Refused to execute script …” security entries for the same scripts. |
| SEO | 100 in all runs; no failing SEO audits. |
| Duplicate accessible text | Navbar renders the status label twice in the DOM (desktop pill `hidden md:flex` at 356–374 and mobile pill `md:hidden` at 382–402). The CSS-hidden copy is not announced, but the status feature is the only source of this duplication. `Privacy Policy` intentionally appears in both Contact and Footer. `StatusBadge.tsx` duplicates Navbar's status/modal copy but is not imported anywhere. |
| Animation hotspots | The dominant long-task chunk is `4172ssl2kzr-4.js` (228,375 B raw, 72,583 B transfer). The LCP hero paragraph is transform-animated. CodeRain creates repeated low-contrast DOM nodes and contributes long tasks. GSAP effects run for nav, menu, modal and section reveals. |

### B7 — Supplementary public-site inspection (not a baseline)

One mobile Lighthouse run against `https://webtera.vercel.app/` at `2026-12-07T17:24:36Z`, saved as `public-supplementary-mobile-1.json`: Performance **54**, Best Practices **100**, FCP **1.066 s**, LCP **3.912 s**, TBT **3.023 s**, CLS **0**, SI **5.711 s**, transfer **521,975 B**.

Flagged requests observed there: four Iubenda requests (two from `cdn.iubenda.com` including the 115,918 B `core-en.js`, one 2,133 B config from `cs.iubenda.com`, one 573 B XHR to `idb.iubenda.com` = about **121 KB**), Vercel Speed Insights 200/7,802 B, Vercel Analytics 200/2,299 B, and `/api/status` 200/201 B. No `googletagmanager.com` request appeared because the consent banner was not accepted in that run.

Mission 06 records the current production deployment as revision `02002c2`, which predates the security patch; origin, build and request timing differ. This single run is context for the vendor footprint, **not** a comparable BEFORE measurement.

## Tooling limitations and checks that could not run

1. **No local vendor configuration.** There is no `.env*` file, so `NEXT_PUBLIC_IUBENDA_POLICY_ID` and `NEXT_PUBLIC_GA_MEASUREMENT_ID` were absent at build time. The local BEFORE baseline therefore cannot show Iubenda or GA requests, and a local after-removal run under the same conditions also cannot demonstrate their removal. Vendor-removal verification needs an env-configured build or a post-deploy runtime check with owner approval. The supplementary public run shows the vendors but is not comparable.
2. **First Load JS unavailable.** Next.js 16.5 Turbopack printed no per-route First Load JS. Uncompressed `.next` totals are recorded instead.
3. **Lab only.** INP, real-user LCP/CLS, field traffic and device mix were not measured. TBT is not INP.
4. **Mobile CPU calibration warning** appeared on all three mobile runs; absolute mobile scores should be compared only with identically warned runs.
5. **No interactive browser session.** No manual DevTools performance trace, waterfall interaction test (consent accept/reject, status modal, mobile menu), console review or live form submission was performed. No contact POST or Resend call occurred.
6. **Supplementary public run is single and single-device**, against an older production revision.
7. Scripts beyond `scripts/tracker.js` and the wrappers were not executed; scheduled task state on this host and other operator workstations was not inspected.

## Removal risks and preservation notes

| Risk | Detail and required control |
|---|---|
| **Privacy notice gap (highest)** | There is no first-party privacy route. Removing Iubenda before creating and linking `/privacy` would leave the footer link dead and the contact checkbox pointing at a removed vendor. Build the accessible first-party notice, repoint `Contact.tsx:734–743` and `Footer.tsx:272–284`, and keep the form's required boolean plus server `privacy !== true` rejection. Flag legal review; do not claim compliance. |
| **Contact / Resend / acknowledgement** | Keep `src/app/api/contact/route.ts`, `src/lib/contactFields.ts`, `src/lib/readJsonBody.ts`, the Resend request and the acknowledgement UI unchanged. Keep `axios` (Contact import and POST) even though the tracker also uses it. Do not tie form consent to the removed GA consent state. |
| **Availability UI removal** | In `Navbar.tsx`, remove only the status state/refs/effects/pills/modal and status-only icons. Preserve the logo, desktop nav links, `Let's Talk`, mobile hamburger menu, mobile menu overlay and the GitHub/LinkedIn/Mail links. Removing the status pill also removes the only material CLS source measured locally. Remove `StatusBadge.tsx` only after confirming no import (none found). |
| **Status API retirement** | Stop the operator tracker and the `StackbyteStatusTracker` scheduled task before deleting `POST /api/status`; otherwise the tracker logs repeated failures (no secret exposure). Remove `scripts/tracker.js`, the Windows wrappers, tracker docs, the `tracker` npm script, `dotenv` and optional `desktop-idle` only after shutdown confirmation and after checking no other client remains. Decide the old `/api/status` response (404 is expected). Retire `STATUS_API_SECRET` in Vercel separately. |
| **Mission 05 hardening** | `src/lib/readJsonBody.ts` is shared by contact and status: keep it for contact's 32 KiB limit. Keep contact escaping, typed validation, provider timeout, no-redirect policy and generic errors. The status route's timing-safe comparison and 2 KiB limit disappear with the route by design. `next.config.ts` headers and image restrictions must remain untouched. |
| **Vercel telemetry removal** | Remove the two mounts and both packages, then synchronise both lockfiles. Locally this should also remove the two 404s and two console entries (Best Practices 96 → expected 100 is a hypothesis to verify, not a measured result). Review dashboard collection settings separately. |
| **GA removal** | Remove the loader, the 500 ms poll, both event listeners and the coupled `gtag`/`dataLayer` globals in `src/types/iubenda.d.ts`. Keep the Iubenda type removal separate from any unrelated global types. Only `GoogleAnalytics.tsx` calls `gtag`/`dataLayer`. |
| **Resource hints** | Remove only the GTM and Iubenda `dns-prefetch` lines (14–15). Keep Google Fonts `preconnect`, dev.to and Cloudinary hints. |
| **Docs/config drift** | README, `.env.example`, `scripts/README-WINDOWS.md`, package script/deps and both lockfiles will be stale immediately. Public assets and `next.config.ts` need no vendor edits. Vercel env names and dashboard settings are outside the repo. |
| **Unrelated a11y findings** | Colour contrast in `CodeRain.tsx:88` and the two Vercel console errors are the current score limiters. Removing telemetry should clear the console errors; colour contrast and any INP work belong to separate approved missions, not this cleanup. |

## Confirmation of no application change

- `git status --short --branch` after restoring public files: branch line only — **no tracked change**. `git log -1 --oneline`: `335d80d Register Webtera agents and record security release readiness`.
- No file under `src/`, `scripts/`, `public/`, `package.json`, either lockfile, `.env.example`, `README.md` or `next.config.ts` was edited, added, moved or deleted.
- `public/robots.txt`, `public/sitemap.xml` and `public/sitemap-0.xml` were restored to their pre-build SHA-256 values.
- No commit, push, deploy, dependency install, dashboard change or live request submission occurred. Lighthouse and build artifacts are confined to the temporary `mission07-before` folder. The only repository addition is this report.

## Next action

Stage 2 (implementation, separately approved): create the reviewed first-party privacy route and repoint both links first; then remove Iubenda/GA/resource hints, Vercel telemetry mounts and packages, and the availability UI/API/tracker in separate reviewable groups. Coordinate the workstation tracker shutdown before deleting the status route. Re-run this identical build and six-run Lighthouse procedure after implementation, plus an env-configured or deployed request-presence check, and compare against the medians above. Update `docs/project/PROJECT-STATUS.md`, `TASKS.md`, `HANDOVER.md` and record any new decision.
