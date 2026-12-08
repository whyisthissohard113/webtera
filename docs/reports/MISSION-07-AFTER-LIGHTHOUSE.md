# Mission 07 — AFTER Lighthouse / comparison (WT-08, WT-14)

8 December 2026 · `whyisthissohard113/webtera` · branch `optimization/webtera-performance` · stage 4 of 4 (read-only AFTER measurement). Source/application files were **not** edited.

## Scope and constraints

- Read-only with respect to `src/`, `scripts/`, `public/` (restored), `package.json`, lockfiles, `.env.example`, `README.md`, `next.config.ts`, and `docs/project/*`.
- No Lighthouse run against production. No deployment. No live form submission. No commit/push.
- BEFORE procedure reproduced as in `docs/reports/MISSION-07-BASELINE-AUDIT.md` (same port 32129, same Lighthouse 13.6.0 npm cache invocation, same categories, 3 mobile + 3 desktop sequential runs, same public-file backup/restore discipline).
- `lighthouse-report.html` at repo root was not touched.

## Revision / git state

| Check | Result |
|---|---|
| `git status --short --branch` (start) | `## optimization/webtera-performance...origin/optimization/webtera-performance` with the expected Mission 07 WT-08/WT-14 working-tree change set (modified: `.env.example`, `README.md`, `package-lock.json`, `package.json`, `src/app/layout.tsx`, `src/components/Contact.tsx`, `src/components/Footer.tsx`, `src/components/Navbar.tsx`, `src/components/ResourceHints.tsx`, `yarn.lock`; deleted: status/tracker scripts+API+store, `GoogleAnalytics.tsx`, `IubendaScript.tsx`, `StatusBadge.tsx`, `src/types/iubenda.d.ts`; untracked: `docs/reports/MISSION-07-BASELINE-AUDIT.md`, `docs/reports/MISSION-07-QA.md`, `src/app/privacy/`). |
| HEAD | `335d80d` (`335d80d Register Webtera agents and record security release readiness`) — unchanged during measurement. |
| Env files present (names only) | `.env.example` only. No `.env` / `.env.local` present at build time. |

## Public-file backup/restore (exact procedure)

Backed up to `C:\Users\damia\AppData\Local\Temp\opencode\mission07-after\` before build:

| File | SHA-256 before build (and backup) | Final SHA-256 after restore |
|---|---|---|
| `public/robots.txt` | `71864874EFEDCAF0E2439DA459ED8BE1F09C7C9068221F0A4C610E1DE823835F` | `71864874EFEDCAF0E2439DA459ED8BE1F09C7C9068221F0A4C610E1DE823835F` (match) |
| `public/sitemap.xml` | `FB5726B8E117631D03CE309494576F4D92855C947C4F0523538B4276F5840207` | `FB5726B8E117631D03CE309494576F4D92855C947C4F0523538B4276F5840207` (match) |
| `public/sitemap-0.xml` | `6317C8FF32E0235354AFD3E6B6AE724F80F59C6A9EEFC4CA0FE20F5816A8045C` | `6317C8FF32E0235354AFD3E6B6AE724F80F59C6A9EEFC4CA0FE20F5816A8045C` (match) |

`git status --short` after restore shows the same working-tree change set as before (no application drift; no public-file drift).

## Build

Command: `npm.cmd run build` (exit **0**, log `C:\Users\damia\AppData\Local\Temp\opencode\mission07-after\build.log`).

- Next.js **16.5.0 (Turbopack)**, compiled successfully (3.5s), TypeScript finished (7.5s), static pages 7/7.
- Route table (key evidence): `○ /`, `○ /_not-found`, `ƒ /api/contact`, `○ /icon.svg`, `○ /privacy`. **`/api/status` is absent** (BEFORE had `ƒ /api/status`; `/privacy` was absent before).
- `next-sitemap` postbuild completed (regenerated public sitemap/robots; restored after).
- Only warning: `Experiments (use with caution): optimizeCss / optimizePackageImports` (pre-existing).

Built-output totals (uncompressed, `.next/static`, same method as BEFORE): **24 JS files, 1,026,958 B**; **1 CSS file, 85,005 B**. (BEFORE: 21 JS / 1,041,713 B; 1 CSS / 88,723 B.) Next.js 16 Turbopack does **not** print per-route First Load JS — recorded as unavailable (same as BEFORE).

## Runtime / Lighthouse procedure

- Started: `npm.cmd run start -- -p 32129` (ready 533ms). Confirmed `GET /` = **200** (113,969 bytes), `GET /privacy` = **200** (23,529 bytes).
- Lighthouse **13.6.0** (`npm.cmd exec --yes --package=lighthouse@13.6.0 -- lighthouse ...`), Chrome 158 headless, categories `performance,accessibility,best-practices,seo`, `--chrome-flags=--headless`.
- 3 mobile runs (default mobile emulation) + 3 desktop runs (`--preset=desktop`), sequential. Artifacts: `C:\Users\damia\AppData\Local\Temp\opencode\mission07-after\after-mobile-{1,2,3}.json` and `after-desktop-{1,2,3}.json` (all exit 0).

## Per-run results and medians

Times in seconds unless noted. Transfer/unused in bytes.

| Device | Run | Perf | A11y | BP | SEO | FCP (s) | LCP (s) | TBT (ms) | CLS | SI (s) | Transfer | Unused JS | Unused CSS | Long tasks |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Mobile | 1 | 51 | 96 | 100 | 100 | 1.225 | 5.230 | 2,018.0 | 0 | 3.925 | 389,206 | 45,324 | 0 | 18 |
| Mobile | 2 | 50 | 96 | 100 | 100 | 1.138 | 5.229 | 2,001.5 | 0 | 4.219 | 389,206 | 44,724 | 0 | 20 |
| Mobile | 3 | 51 | 96 | 100 | 100 | 1.139 | 5.101 | 2,086.1 | 0 | 3.977 | 389,206 | 44,724 | 0 | 20 |
| **Mobile median** | — | **51** | **96** | **100** | **100** | **1.139** | **5.229** | **2,018.0** | **0** | **3.977** | **389,206** | **44,724** | **0** | **20** |
| Desktop | 1 | 73 | 96 | 100 | 100 | 0.419 | 1.286 | 468.0 | 0 | 2.030 | 389,206 | 45,324 | 0 | 8 |
| Desktop | 2 | 70 | 96 | 100 | 100 | 0.413 | 1.337 | 548.0 | 0 | 2.067 | 389,206 | 45,234 | 0 | 8 |
| Desktop | 3 | 68 | 96 | 100 | 100 | 0.396 | 1.246 | 658.0 | 0 | 2.062 | 389,206 | 45,234 | 0 | 6 |
| **Desktop median** | — | **70** | **96** | **100** | **100** | **0.413** | **1.286** | **548.0** | **0** | **2.062** | **389,206** | **45,234** | **0** | **8** |

Notes: mobile run 2 emitted the Lighthouse CPU-calibration warning ("slower CPU than Lighthouse expects"); mobile runs 1/3 and all desktop runs emitted no warning. BEFORE had the CPU warning on all three mobile runs. Desktop emitted no warnings in both BEFORE and AFTER.

## AFTER vs BEFORE delta (BEFORE medians from MISSION-07-BASELINE-AUDIT.md)

BEFORE medians (reference): Mobile perf **45** / a11y **96** / BP **96** / SEO 100 / FCP **0.958 s** / LCP **5.869 s** / TBT **3,340 ms** / CLS **0.000040** / SI **5.482 s** / transfer **399,030 B**. Desktop perf **73** / a11y **96** / BP **96** / SEO 100 / FCP **0.399 s** / LCP **1.249 s** / TBT **449 ms** / CLS **0.0000054** / SI **2.210 s** / transfer **399,030 B**.

| Metric (median) | Mobile BEFORE | Mobile AFTER | Delta | Desktop BEFORE | Desktop AFTER | Delta |
|---|---:|---:|---:|---:|---:|---:|
| Performance | 45 | 51 | +6 | 73 | 70 | -3 |
| Accessibility | 96 | 96 | 0 | 96 | 96 | 0 |
| Best Practices | 96 | 100 | **+4** | 96 | 100 | **+4** |
| SEO | 100 | 100 | 0 | 100 | 100 | 0 |
| FCP (s) | 0.958 | 1.139 | +0.181 (worse) | 0.399 | 0.413 | +0.014 (worse) |
| LCP (s) | 5.869 | 5.229 | -0.640 (better) | 1.249 | 1.286 | +0.037 (worse) |
| TBT (ms) | 3,340 | 2,018 | -1,322 (better) | 449 | 548 | +99 (worse) |
| CLS | 0.000040 | 0 | -0.000040 (better) | 0.0000054 | 0 | -0.0000054 (better) |
| Speed Index (s) | 5.482 | 3.977 | -1.505 (better) | 2.210 | 2.062 | -0.148 (better) |
| Total transfer (B) | 399,030 | 389,206 | -9,824 (-2.5%) | 399,030 | 389,206 | -9,824 (-2.5%) |
| Unused JS (B) | 45,228 | 44,724 | -504 | 45,439 | 45,234 | -205 |
| Unused CSS (B) | 0 | 0 | 0 | 0 | 0 | 0 |
| Long tasks | 20 | 20 | 0 | 8 | 8 | 0 |

**Interpretation (evidence-bound):** The only clean, attributable improvement is **Best Practices 96 → 100** on both devices, consistent with removal of the two local Vercel telemetry 404s / console errors (see console section). Total transfer dropped by ~9.8 KB and the two Vercel script requests + one `/api/status` request are gone (see request table). CLS dropped to 0 in these runs (BEFORE had tiny navbar/status-pill shifts of 0.000040 mobile / 0.0000054 desktop attributed to the status UI); the status UI was removed, which is consistent, but CLS was already negligible.

Performance-score/TBT/LCP/SI/FCP movements are **mixed and not attributable to this mission** as a performance optimization. Mobile shows large median swings (LCP -0.64 s, TBT -1322 ms, SI -1.51 s, perf +6) but mobile runs carry CPU-calibration warning behavior (BEFORE: warning on 3/3 mobile runs; AFTER: warning on 1/3). Desktop perf moved -3 with small regressions in FCP/LCP/TBT within normal lab variance. These metrics remain dominated by the same app/runtime bottlenecks observed before (hero/LCP render delay, main-thread script work, long tasks). No INP/field data exists.

## Request presence (BEFORE vs AFTER)

BEFORE union (from MISSION-07-BASELINE-AUDIT.md): 32 entries including `GET /api/status` (200, 596 B, 6/6), `/_vercel/insights/script.js` (404, 470 B, 6/6), `/_vercel/speed-insights/script.js` (404, 470 B, 6/6). No iubenda/googletagmanager/gtag requests in local baseline (env not set).

AFTER union (all 6 runs): 28 network entries (26 common + 2 desktop-only inline SVG data images).

| Request / signal | BEFORE (local, 6/6 unless noted) | AFTER (local, 6/6 unless noted) | Presence |
|---|---|---|---|
| `http://127.0.0.1:32129/` (Document) | 200 | 200 | present (expected) |
| `/_next/static/*` JS chunks + 1 CSS + 2 fonts + manifest + icon + 2 RSC fetches | present | present (chunk set differs due to code change) | present (expected) |
| `/_vercel/insights/script.js` | **404, 470 B, 6/6** | **absent (0/6)** | **REMOVED** |
| `/_vercel/speed-insights/script.js` | **404, 470 B, 6/6** | **absent (0/6)** | **REMOVED** |
| `/api/status` | **200, 596 B, 6/6** | **absent (0/6)** | **REMOVED** |
| `cdn.iubenda.com` / iubenda | absent (0/6, env not set) | absent (0/6) | not observed locally (see limitation) |
| `googletagmanager.com` / `gtag` | absent (0/6, env not set) | absent (0/6) | not observed locally (see limitation) |
| `/_vercel/insights` / `/_vercel/speed-insights` (any) | present (404 scripts) | absent | **REMOVED** |

Third-party hosts in AFTER runs: **none** (all requests to `127.0.0.1:32129` or inline `data:` SVG). BEFORE also had no third-party hosts locally.

Resource-type transfer (mobile run 1, representative): Document 21,913 B; Script 292,948 B; Stylesheet 14,618 B; Font 53,388 B; Fetch 4,097 B; Manifest 774 B; Other 1,468 B; total 389,206 B.

## Accessibility / console findings

| Check | BEFORE | AFTER | Comparison |
|---|---|---|---|
| Accessibility score | 96 (6/6) | 96 (6/6) | unchanged |
| A11y failures | `color-contrast` only (CodeRain nodes; 4/5/2 mobile, 7/12/9 desktop items) | `color-contrast` only (CodeRain; 4/5/2 mobile, 3/8/8 desktop items) | unchanged failure class (pre-existing, unrelated to WT-08/WT-14) |
| Best Practices | 96 (6/6) due to `errors-in-console` | **100 (6/6)** | **improved** |
| Console errors (`errors-in-console`) | 4 entries per run: 2 Vercel telemetry 404s + 2 "Refused to execute script..." CSP/security console entries for those same scripts | **0 entries per run (6/6)** | **cleared** — consistent with Vercel telemetry removal |
| SEO | 100 (6/6) | 100 (6/6) | unchanged |

LCP element (all 6 AFTER runs): hero paragraph `section.relative > div.max-w-7xl > div.max-w-4xl > p.text-base` ("We are Webtera..." lead copy), same element class/selector family as BEFORE; element carries transform styling (animated). CLS sources: none reported (CLS 0 in all runs).

## Measurement limitations / honesty notes

1. **No local vendor env at either build.** `.env`/`.env.local` were absent; `NEXT_PUBLIC_IUBENDA_POLICY_ID` and `NEXT_PUBLIC_GA_MEASUREMENT_ID` were not set during the BEFORE or AFTER builds. Therefore these local Lighthouse runs **cannot demonstrate Iubenda or GA disappearance**. The absence of Iubenda/GA network requests is environmental, not removal proof. Removal evidence for those vendors comes from code/chunk inspection in `docs/reports/MISSION-07-QA.md` (no banned tracker strings in served home/privacy HTML or referenced JS chunks; `IubendaScript.tsx`/`GoogleAnalytics.tsx`/types/resource hints removed) and from the implementation diff — not from these Lighthouse runs.
2. **Supplementary public production run is not an after measurement.** It was not run here; if referenced elsewhere it must not be treated as comparable AFTER evidence.
3. **INP / field data not measured.** INP is a field metric; not inferred from TBT. No CrUX/field data collected.
4. **Mobile CPU-calibration warning:** present on 1/3 AFTER mobile runs (run 2) and on 3/3 BEFORE mobile runs. Absolute mobile perf numbers should be compared only cautiously; directionally useful but not a clean lab-isolated claim.
5. **Lab only, no interaction.** No manual DevTools trace, no consent accept/reject flow (no banner present), no status modal (removed), no form submission. Single local machine, sequential runs.
6. **First Load JS unavailable** in Next.js 16.5 Turbopack output; uncompressed `.next/static` totals reported instead.
7. **Performance deltas are not mission-attributable.** The mission removed telemetry/availability code and requests; it did not target render/JS execution bottlenecks. Mixed perf/LCP/TBT/FCP results are within/consistent with lab variance and the known CPU-warning/mobile instability.

## Source-change confirmation

- No files under `src/`, `scripts/`, `public/` (after restore), `package.json`, lockfiles, `.env.example`, `README.md`, `next.config.ts`, or `docs/project/` were edited by this stage.
- Public generated files restored byte-for-byte (hash-verified).
- Server stopped after measurements. Only this report was created: `docs/reports/MISSION-07-AFTER-LIGHTHOUSE.md`.

## One-line verdict

**The removals verifiably reduced local requests/console errors:** `/api/status` and both Vercel telemetry script requests are gone (0/6) and console errors dropped from 4/run to 0, raising Best Practices 96→100; **no performance change is attributable to this mission** (mobile perf swings sit on CPU-warning/variance and desktop is flat-to-slightly-noisier), and Iubenda/GA disappearance cannot be proven by these local runs because no vendor env was configured in either build (code/chunk evidence in MISSION-07-QA.md covers that).