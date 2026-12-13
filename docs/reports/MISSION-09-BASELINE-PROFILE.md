# Mission 09 - Baseline Profile (WT-09 continuation)

**Date:** 2026-12-09 (local session)
**Mode:** Read-only audit/profiling (no deploy, no commit/push, no install/lockfile changes)
**Branch/HEAD:** `optimization/webtera-performance` @ `1a3bb72d4bcb99cfd9a378bc568174a9a434642e`
**Worktree at start:** clean (`git status --short --branch` = `## optimization/webtera-performance...origin/optimization/webtera-performance`)
**Worktree at end:** only this report added (`?? docs/reports/MISSION-09-BASELINE-PROFILE.md`); no source files changed.

## Scope
- Controlled local baseline/profile for Mission 09 before implementation.
- A/B: current code (Mission 08C decorative deferral enabled) vs temporary outside-repo variant with decorative deferral disabled/eager mounting, while preserving Mission 08B hero visibility fix.
- Evidence from local production builds + Lighthouse 13.6.0 (3 mobile + 3 desktop per variant) and Lighthouse audit extraction.

## Guardrails / constraints respected
- No source/package/lockfile/config/public asset changes in main checkout.
- No dependency install, no commit, no push, no deploy.
- A/B disabled variant was created outside repo at `C:\Users\damia\AppData\Local\Temp\opencode\mission09-disabled-copy` (deleted after runs). A detached git worktree attempt (`mission09-disabled-wt`) was also created outside repo and removed.
- Public files backed up before each build and restored byte-for-byte after each build.

## Public-file backup/restore evidence
Canonical hashes (matched before/after every build):
- `public/robots.txt` = `71864874EFEDCAF0E2439DA459ED8BE1F09C7C9068221F0A4C610E1DE823835F`
- `public/sitemap.xml` = `FB5726B8E117631D03CE309494576F4D92855C947C4F0523538B4276F5840207`
- `public/sitemap-0.xml` = `6317C8FF32E0235354AFD3E6B6AE724F80F59C6A9EEFC4CA0FE20F5816A8045C`

Backups:
- Enabled build backup: `C:\Users\damia\AppData\Local\Temp\opencode\mission09-baseline\backup\`
- Disabled build backup: `C:\Users\damia\AppData\Local\Temp\opencode\mission09-baseline\backup-disabled\`
- Both restored and hash-verified (`ALL_MATCH=True`).

## Method

### Enabled variant (current code, deferral ON)
1. Backup public files + hash verify.
2. `npm run build` in main checkout (Next 16.5.0 Turbopack) — exit 0. Build rewrote `robots.txt`/`sitemap-0.xml` via postbuild; restored immediately and hash-verified.
3. `npm.cmd run start -- -p 32140` (prod server). `GET /` = 200, 112050 bytes.
4. 3 mobile + 3 desktop Lighthouse 13.6.0 runs:
   - `npm.cmd exec --yes --package=lighthouse@13.6.0 -- lighthouse http://127.0.0.1:32140/ --chrome-flags="--headless" --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=...`
   - Desktop adds `--preset=desktop`.
5. Stop server, confirm port free.

### Disabled variant (deferral OFF, hero fix preserved) — BLOCKED FROM CLEAN A/B
1. Copied repo (excluding `.git/.next/node_modules`) to temp outside repo; junctioned `node_modules` to main repo `node_modules` (read-only reuse, no install).
2. Changed only `src/app/page.tsx` to mount `NoiseOverlay`, `MouseParticles`, `MouseSpotlight`, `FloatingElements` eagerly/directly (same as pre-08C structure) while keeping all other components/hero fix unchanged.
3. Build attempt A: `node .\node_modules\next\dist\bin\next build` (Turbopack default) failed in temp copy: `Could not find the Next.js package (next/package.json)` / workspace-root resolution issue caused by junctioned node_modules outside repo root. Not a source issue; environment/workspace-resolution issue.
4. Build attempt B: `next build --webpack` failed because temp copy contained both `.browserslistrc` and `package.json.browserslist` (copied from repo state) — conflict. Also package.json had UTF-8 BOM after PowerShell write; removed BOM in temp copy only.
5. Build attempt C: removed `browserslist` field from temp-copy `package.json` only (temp copy; not repo), kept `.browserslistrc`; `next build --webpack` exit 0.
6. Started temp-copy prod server on port 32141; `GET /` = 200, 112164 bytes.
7. Same 3+3 Lighthouse runs.
8. Stopped server; deleted temp copy; removed temp worktree.

**A/B validity limitation (important):** enabled variant used Turbopack production build (normal path). Disabled variant could not be built with Turbopack in the isolated temp copy because Next resolved the workspace root to the junctioned main-repo node_modules context; webpack build was used instead. The temp copy also required a package.json `browserslist` field removal (copy-only) to avoid a browserslist config conflict. Therefore the disabled-vs-enabled delta is **not a clean single-variable A/B** (bundler/config differs). Results are directional only and cannot be used as definitive attribution for Mission 08C.

## Raw Lighthouse results

### Enabled (current code, deferral ON, Turbopack build, port 32140)

| Run | Perf | FCP ms | LCP ms | TBT ms | CLS | SI ms | TTI ms | Transfer B | Unused JS B | Long tasks | Long-task total ms | Bootup ms | Mainthread ms | Console errors |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| mobile-1 | 67 | 1351 | 1351 | 3271 | 0.0000 | 4811 | 8905 | 393185 | 45136 | 20 | 4671 | 5295 | 15058 | 0 |
| mobile-2 | 70 | 1134 | 1134 | 1909 | 0.0000 | 4017 | 7091 | 393185 | 45183 | 20 | 3255 | 4572 | 12239 | 0 |
| mobile-3 | 70 | 1159 | 1159 | 2098 | 0.0000 | 4218 | 7269 | 393185 | 45183 | 20 | 3493 | 4631 | 12273 | 0 |
| desktop-1 | 67 | 448 | 448 | 867 | 0.0000 | 2382 | 2090 | 393185 | 45237 | 9 | 1390 | 1064 | 4322 | 0 |
| desktop-2 | 76 | 416 | 416 | 489 | 0.0000 | 1897 | 1488 | 393185 | 45284 | 7 | 918 | 1054 | 3562 | 0 |
| desktop-3 | 71 | 440 | 440 | 702 | 0.0000 | 1988 | 1762 | 393185 | 45237 | 7 | 1144 | 1028 | 3729 | 0 |

Enabled medians (middle of 3):
- Mobile: Perf **70**, FCP **1159 ms**, LCP **1159 ms**, TBT **2098 ms**, CLS **0**, SI **4218 ms**, TTI **7269 ms**, transfer **393185 B**, unused JS **45183 B**, long tasks **20 / 3493 ms**, bootup **4631 ms**, mainthread **12273 ms**, console errors **0**.
- Desktop: Perf **71**, FCP **440 ms**, LCP **440 ms**, TBT **702 ms**, CLS **0**, SI **1988 ms**, TTI **1762 ms**, transfer **393185 B**, unused JS **45237 B**, long tasks **7 / 1144 ms**, bootup **1054 ms**, mainthread **3729 ms**, console errors **0**.

### Disabled (deferral OFF, hero fix preserved, webpack build, temp copy, port 32141) — confounded

| Run | Perf | FCP ms | LCP ms | TBT ms | CLS | SI ms | TTI ms | Transfer B | Unused JS B | Long tasks | Long-task total ms | Bootup ms | Mainthread ms | Console errors |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| mobile-1 | 71 | 1019 | 1019 | 2075 | 0.0000 | 3432 | 6432* | 345874 | 79459 | 20 | 3425 | 4244 | 10874 | 0 |
| mobile-2 | 70 | 1036 | 1036 | 2318 | 0.0000 | 3829 | 6913* | 345874 | 79530 | 20 | 3680 | 4565 | 12397 | 0 |
| mobile-3 | 74 | 969 | 969 | 1323 | 0.0000 | 3080 | 5969* | 345874 | 79984 | 20 | 2519 | 3877 | 10733 | 0 |
| desktop-1 | 65 | 497 | 497 | 479 | 0.2223 | 1993 | 1846* | 345874 | 79998 | 9 | 981 | 917 | 3370 | 0 |
| desktop-2 | 64 | 392 | 392 | 545 | 0.2223 | 1782 | 1510* | 345874 | 79823 | 7 | 918 | 896 | 3121 | 0 |
| desktop-3 | 57 | 464 | 464 | 777 | 0.2223 | 2231 | 2216* | 345874 | 80008 | 8 | 1229 | 1003 | 3905 | 0 |

\*TTI shown from extraction for completeness; Lighthouse TTI is deprecated/lab-only.

Disabled medians (confounded):
- Mobile: Perf **71**, FCP/LCP **1019 ms**, TBT **2075 ms**, CLS **0**, SI **3432 ms**, transfer **345874 B**, unused JS **79530 B**, long tasks **20 / 3425 ms**, bootup **4244 ms**, mainthread **10874 ms**.
- Desktop: Perf **64**, FCP/LCP **464 ms**, TBT **545 ms**, CLS **0.2223**, SI **1993 ms**, transfer **345874 B**, unused JS **79998 B**, long tasks **8 / 981 ms**, bootup **917 ms**, mainthread **3370 ms**.

## A/B delta (directional only; confounded by bundler/config)

| Metric (median) | Enabled mobile | Disabled mobile | Delta (disabled-enabled) | Enabled desktop | Disabled desktop | Delta |
|---|---:|---:|---:|---:|---:|---:|
| Performance | 70 | 71 | +1 | 71 | 64 | -7 |
| FCP/LCP | 1159 ms | 1019 ms | -140 ms | 440 ms | 464 ms | +24 ms |
| TBT | 2098 ms | 2075 ms | -23 ms (noise) | 702 ms | 545 ms | -157 ms |
| CLS | 0 | 0 | 0 | 0 | 0.2223 | +0.2223 (regression in disabled run) |
| SI | 4218 ms | 3432 ms | -786 ms | 1988 ms | 1993 ms | +5 ms |
| Transfer | 393185 B | 345874 B | -47311 B | 393185 B | 345874 B | -47311 B |
| Unused JS | 45183 B | 79530 B | +34347 B | 45237 B | 79998 B | +34761 B |
| Long tasks | 20 | 20 | 0 | 7 | 8 | +1 |
| Long-task total | 3493 ms | 3425 ms | -68 ms | 1144 ms | 981 ms | -163 ms |
| Bootup | 4631 ms | 4244 ms | -387 ms | 1054 ms | 917 ms | -137 ms |
| Mainthread | 12273 ms | 10874 ms | -1399 ms | 3729 ms | 3370 ms | -359 ms |

**Interpretation (cautious):** The confounded disabled build shows slightly lower mobile TBT/bootup/mainthread and lower transfer, but also higher unused JS and a severe desktop CLS regression (0.222). The transfer/unused-JS differences are likely bundler differences (webpack vs Turbopack) rather than deferral alone. Because of bundler/config confounding, this A/B does **not** prove Mission 08C helped or hurt TBT. A valid A/B must use the same build tool/config and change only the deferral.

## Profile findings (enabled/current build)

### LCP
- LCP == FCP on all enabled runs (mobile 1159/1159 median; desktop 440/440). This is consistent with the hero text/paragraph painting as first contentful paint and no image LCP.
- Lighthouse JSON did not expose `largest-contentful-paint-element` snippet/selector in these headless runs (`lcpEl` empty) — limitation. Mission 08 baseline/A2 already identified hero paragraph as LCP element; this run does not contradict it.

### Main-thread / TBT sources (enabled, representative runs)

Mobile (enabled-mobile-2, TBT 1909 ms, 20 long tasks, 3255 ms total):
- Bootup total: `06u3fo34cc4ga.js` 4950 ms (script eval 2822, parse/compile 42), page HTML/other "" 3115 ms (mostly other), `0icdx8t35pcf8.js` 3034 ms (script eval 1350, parse/compile 13), Unattributable 569 ms, `3evz-piy-6th3.js` 179 ms, `2xroc19hs7aqp.js` 114 ms.
- Main-thread breakdown: Script Evaluation 4556 ms, **Style & Layout 4444 ms**, Other 2097 ms, Rendering 806 ms, Script Parse/Compile 196 ms, GC 53 ms.
- Interpretation: mobile TBT/long tasks are dominated by JS evaluation plus very high style/layout cost in the same window. This points to hydration/startup JS and layout/style recalculation (possibly animation/DOM mutation) rather than network.

Desktop (enabled-desktop-2, TBT 489 ms, 7 long tasks, 918 ms total):
- Bootup: `06u3fo34cc4ga.js` 1202 ms, `0icdx8t35pcf8.js` 977 ms, "" 795 ms, Unattributable 454 ms.
- Main-thread: Style & Layout 1274 ms, Script Evaluation 1111 ms, Other 871 ms, Rendering 215 ms.

### Network / third-party
- Transfer ~393 KB total (enabled), 30-32 requests, 22 scripts, 1 stylesheet, 2 fonts, document ~21506 B.
- Third-party summary: no third-party items reported by Lighthouse (`thirdParty` empty). Aligns with Mission 07 cleanup.
- Console errors: 0.

### Animation/idle-risk code inspection (static)
- `SmoothScroll.tsx`: creates Lenis and runs a permanent `requestAnimationFrame` loop (`raf -> lenis.raf(time); requestAnimationFrame(raf)`). Continuous main-thread work after hydration.
- `MouseSpotlight.tsx`: after first mousemove, starts a continuous `requestAnimationFrame` loop updating `style.background` every ~32ms. Still gated by first mousemove (good), but continuous once active.
- `MouseParticles.tsx`: global `mousemove` listener; on movement creates particles and GSAP tweens; also uses timeouts. Gated by DeferredMount in current code (good) but expensive when active.
- `FloatingElements.tsx`: generates shapes/dots, then GSAP infinite repeat tweens for x/y/rotation/opacity (many simultaneous tweens). Also resize listener + initial RAF.
- `NoiseOverlay.tsx`: static SVG/filter background, no RAF/listeners (low runtime cost; mainly paint/compositing).
- `Hero.tsx`: GSAP context + ScrollTrigger parallax (`scrub:1`, onUpdate sets multiple properties on scroll) and glow/orb entrance animations; desktop-only and respects reduced-motion/mobile checks at effect time. 08B preserved visibility fix.
- `DeferredEffects.tsx`: defers decorative overlays until idle/1500ms timeout or first pointermove/scroll/touchstart. This means overlays can still mount during Lighthouse measurement window (idle timeout 1500ms) and contribute to TBT/long tasks.

## Biggest TBT risks (ranked, evidence-grounded)
1. **Hydration/startup JS evaluation of large app chunks** — enabled mobile bootup shows two large JS chunks dominating (script eval 2822 ms + 1350 ms) and 20 long tasks. (High confidence, Lighthouse bootup/long-tasks.)
2. **Style/layout work during/after startup** — mobile Style & Layout 4444 ms ~= Script Evaluation 4556 ms. Suggests DOM mutations/animations causing layout/recalc. (High confidence from mainthread-work-breakdown; root cause needs trace-level attribution.)
3. **Decorative animation runtime after mount (Lenis RAF always on; GSAP infinite tweens when FloatingElements/MotionSpotlight/Particles active)** — static code evidence; runtime contribution not isolated by clean A/B. (Medium confidence.)
4. **DeferredMount idle timeout (1500ms) may pull decorative chunks into Lighthouse TBT window** — plausible given deferral mechanism; not proven by clean A/B. (Medium confidence.)

## Recommendations for 09B/09C/09D (measurement-grounded)

### 09B (safe, measurement-first)
- Run a **valid same-bundler A/B** in main checkout (or a worktree built with the same Turbopack path): toggle only `DeferredEffects` mounting strategy by a small code change, build same way, same port/profile. This is required before attributing TBT to 08C.
- Capture a Lighthouse trace / Chrome performance trace for the enabled build and inspect long-task attribution (script vs layout) and whether deferred chunks load before TTI/TBT window ends.
- Consider making deferral stricter for Lighthouse/initial-load window: mount decorative effects after first interaction only, or increase idle timeout beyond TBT window, or gate behind `matchMedia('(pointer:fine)')` + user intent. Keep hero/content unaffected.

### 09C (main-thread reduction)
- Target **Style & Layout 4.4s mobile**: audit which components mutate layout-triggering properties during startup (GSAP transforms are usually compositor-friendly, but layout-triggering reads/writes or large DOM changes are not). Use trace to identify.
- Reduce always-on Lenis RAF cost where possible (pause when not scrolling, or respect reduced-motion / low-power). Any change must preserve smooth-scroll UX decision.
- For FloatingElements/MouseParticles, reduce count/frequency or pause when offscreen/tab hidden; keep decorative-only.

### 09D (bundle/hydration)
- Reduce client JS/hydration: identify large chunks (`06u3fo34cc4ga.js`, `0icdx8t35pcf8.js`) by mapping to components; consider splitting/lazy-loading below-fold sections only when safe for anchors/SEO/content visibility.
- Re-check unused JS (currently ~45 KB reported) but main issue is execution/layout, not just transfer.

## Cleanup / safety
- Stopped both local prod servers (32140, 32141). No listen sockets remain.
- Removed temp copy `mission09-disabled-copy` and temp worktree `mission09-disabled-wt`.
- Public files restored and hash-verified after enabled build.
- Main checkout status: only `docs/reports/MISSION-09-BASELINE-PROFILE.md` added.

## Evidence / commands (key)
- Backup hashes: `Get-FileHash public/robots.txt|sitemap.xml|sitemap-0.xml -Algorithm SHA256`
- Enabled build: `npm run build` (exit 0, Next 16.5.0 Turbopack)
- Enabled serve: `npm.cmd run start -- -p 32140` (`GET /` 200)
- Lighthouse: `npm.cmd exec --yes --package=lighthouse@13.6.0 -- lighthouse http://127.0.0.1:32140/ --chrome-flags="--headless" --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=<file>` (+ `--preset=desktop`)
- Disabled attempt evidence: Turbopack workspace-root error; webpack browserslist conflict; webpack build exit 0 after temp-copy-only package.json fix.
- Disabled serve: `node .\node_modules\next\dist\bin\next start -p 32141` (`GET /` 200)
- Raw JSON: `C:\Users\damia\AppData\Local\Temp\opencode\mission09-baseline\enabled-*.json`, `disabled-*.json`, summaries `enabled-summary-clean.json`, `disabled-summary-clean.json`.

## Blockers / next action
- **BLOCKER for definitive 08C A/B:** need a same-bundler build comparison. Current disabled variant is confounded by webpack-vs-Turbopack and temp-copy config adjustment.
- **Next action (09B):** create a controlled toggle in a temp worktree that builds with the same Turbopack setup as main (run build from main-compatible context or use a proper worktree with correct root resolution), change only `DeferredEffects` usage, rerun 3+3, and capture trace for long-task attribution.
