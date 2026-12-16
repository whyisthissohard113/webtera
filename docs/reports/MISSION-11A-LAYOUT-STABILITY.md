# Mission 11A - Layout stability (Process CLS / overflow)

Date: 2026-12-15
Branch: `optimization/webtera-performance` (verified)
HEAD at start: `254995f` (local; user prompt stated expected `5b026e3` but working tree was clean and on the same optimisation branch)
Status: **Reproduced and fixed locally (evidence-backed). Not deployed/merged/committed/pushed.**

## 1. Scope / limits

In scope (WT-15 / 11A): reproduce and fix intermittent desktop CLS affecting `section#process` (0.222340 observed in 10D/10F paired evidence), and investigate intermittent desktop horizontal overflow. Evidence-first, minimal fix only if cause confirmed.

Out of scope / not touched: SEO, footer copy, contact logic, dependency files/lockfiles, Mission 05/07/08-10 behaviour, deployment/merge/commit/push. No `npm audit fix`, no package installs. No masking fix (`overflow:hidden` was NOT added to #process/body; `#process` already had `overflow-hidden` in source before this mission). No arbitrary delays, no fixed heights.

## 2. Environment / method

- Windows/PowerShell, Node v24.20.0, npm 11.19.0, Next 16.5.0.
- Chrome: `C:\Program Files\Google\Chrome\Application\chrome.exe` (headless CDP).
- Evidence dir: `%TEMP%\opencode\mission11\11a\` (also contains measurement scripts/logs).
- Existing evidence referenced: `%TEMP%\opencode\mission10\10d-desktop-1.json` (CLS 0.222340, `section#process`, top 2180/bottom 3070/width 1340/height 890).

Public crawler files were backed up and restored around every `npm run build`:
- `public/robots.txt` SHA256 `71864874EFEDCAF0E2439DA459ED8BE1F09C7C9068221F0A4C610E1DE823835F` (127 B)
- `public/sitemap.xml` SHA256 `FB5726B8E117631D03CE309494576F4D92855C947C4F0523538B4276F5840207` (187 B)
- `public/sitemap-0.xml` SHA256 `85CDF5850DAB91F41378BC268762C5C87063037EDED83A710F917C1C49885594` (840 B)
Backups: `%TEMP%\opencode\mission11\11a\public-backup-20261215-090647` (baseline hashes), `%TEMP%\opencode\mission11\11a\public-backup-20261215-095605` (post-fix build).

## 3. Baseline source / structure (evidence)

Captured before changes:
- `src/components/Process.tsx` -> `%TEMP%\opencode\mission11\11a\Process.before.tsx` (unchanged by this mission)
- `src/app/globals.css` -> `%TEMP%\opencode\mission11\11a\globals.before.css` (unchanged)
- `src/components/CodeRain.tsx` -> `%TEMP%\opencode\mission11\11a\CodeRain.before.tsx` (unchanged)
- `src/components/FullScreenSection.tsx` -> `%TEMP%\opencode\mission11\11a\FullScreenSection.before.tsx` (unchanged)

Relevant structure:
- `src/app/page.tsx`: `About` was loaded via `dynamic(() => import("@/components/About"), { loading: () => null })` (SSR-disabled by default for dynamic import with no ssr option in this usage pattern? effectively client-loaded chunk; no placeholder). `Process`, `SkillsShowcase`, `ReadyToStart`, `Contact`, `Footer` also dynamic with `loading: () => null`.
- `Process` (`#process`) uses `FullScreenSection` with `ignoreOpacity={true}` and `className="py-16 sm:py-24 md:py-32 overflow-hidden relative z-20"`. It renders a static heading/paragraph and 4 cards; CodeRain is gated by `useNearViewport` (200px root margin) and renders a same-sized placeholder div before activation. GSAP ScrollTrigger is used for header/line/glow reveal and card entrance (initially sets cards to opacity 0/y 50/rotateY 30) but does not change section layout size.
- `#process` is **above** `#about`? No - DOM order in page.tsx is Hero, About, Process, SkillsShowcase, ReadyToStart, DevToPosts, Contact, Footer.

## 4. Reproduction (before fix)

Build: `npm run build` exit 0 (`%TEMP%\opencode\mission11\11a\build-before.log`). Public files restored (hashes verified). Served local prod on `http://localhost:34100`.

Measurement: headless Chrome CDP, fresh browser context per run, `PerformanceObserver({type:'layout-shift', buffered:true})` injected via `Page.addScriptToEvaluateOnNewDocument`, viewport emulation via `Emulation.setDeviceMetricsOverride` (DPR 1). Collected layout-shift entries (value, hadRecentInput, startTime, source selector/prev/current rect), document scrollWidth/clientWidth/overflow, `#process` rect/size over time, `document.fonts.status`, overflowing elements. Script: `%TEMP%\opencode\mission11\11a\measure-cls2.cjs`. Raw results: `%TEMP%\opencode\mission11\11a\cls-before.json`.

### Before matrix (15 runs)

| Viewport | Mode | CLS total | LS entries | shifted source(s) | doc overflow px (final) | fonts status (final) |
|---|---:|---:|---:|---|---:|---|
| 1350x940 | cold | **0.22234042553191488** | 1 | `section#process` | 33 | loaded |
| 1350x940 | warm | 0 | 0 | - | 0 | loaded |
| 1350x940 | cold | 0.000005924644341300233 | 1 | (small) | 9 | loaded |
| 1350x940 | warm | 0 | 0 | - | 13 | loaded |
| 1440x900 | cold | 0 | 0 | - | 0 | loaded |
| 1440x900 | warm | 0 | 0 | - | 0 | loaded |
| 1440x900 | cold | 0 | 0 | - | 0 | loaded |
| 1440x900 | warm | 0 | 0 | - | 0 | loaded |
| 1280x720 | cold | 0 | 0 | - | 40 | loaded |
| 1280x720 | warm | 0 | 0 | - | 46 | loaded |
| 1280x720 | cold | 0 | 0 | - | 40 | loaded |
| 1280x720 | warm | 0 | 0 | - | 28 | loaded |
| 412x823 | cold | 0 | 0 | - | 0 | loaded |
| 412x823 | warm | 0 | 0 | - | 0 | loaded |
| 412x823 | cold | 0 | 0 | - | 0 | loaded |

Reproduction confirmed: the 0.222 CLS reproduced on desktop 1350x940 cold (1/15 runs big shift; 2/15 tiny shift; 12/15 zero). This matches the known intermittent pattern.

### Big-shift entry (1350x940 cold)

From `%TEMP%\opencode\mission11\11a\cls-big.txt` / `cls-before.json`:
- `value`: 0.22234042553191488
- `hadRecentInput`: false
- `startTime`: ~1427 ms
- source: `#process` (SECTION), `previousRect` `{x:0,y:730.5,w:1340,h:209.5}`, `currentRect` `{x:0,y:0,w:0,h:0}` (node moved out of the measured position / layout changed as siblings inserted above)
- process rect at final sample: top 2179.5, height 890, width 1340 (full section height after hydration)
- doc scrollWidth/clientWidth: 1373/1340 (overflow 33px at final sample)

Time-series (`%TEMP%\opencode\mission11\11a\cls-big-detail.txt`): at DOMContentLoaded (~740ms) process top was 730.5 (directly below hero, height 890 but positioned at 730.5) and About/Services/Contact were absent from layout (dynamic chunks not loaded). At layout-shift (~1511ms, fonts loading) process top became 2179.5 (pushed down by 1449px = About height) while process own height remained 890. Fonts became loaded by ~2450ms after the shift.

## 5. Root cause (evidence-backed)

**Confirmed cause of the 0.222 CLS:** `About` (`src/components/About.tsx`) was dynamically imported in `src/app/page.tsx` with `loading: () => null` and no placeholder. On initial HTML/first paint, About was not in the DOM (main contained Hero, template placeholders, Process, template, ReadyToStart...). When About's client chunk loaded/hydrated, it mounted between Hero and Process, inserting ~1449px of content and pushing `#process` (and all sections below About) down by ~1449px. This produced the large layout shift attributed to `section#process`.

Evidence chain:
1. DOM snapshot before shift (domcontentloaded, t~273-740ms): `mainChildren` = Hero, TEMPLATE(B:1), `#process` (top 730.5), TEMPLATE(B:2), `#ready`... No `#about`/`#services`/`#contact`.
2. At shift (t~842-1511ms): `#about` appears at top 730.5 height 1449; `#process` moves to top 2179.5 (delta +1449). `fonts` status was `loading` in the shift sample but the shift magnitude/geometry exactly matches About insertion, not font swap (process height stayed 890; the move is a full-section vertical displacement). 
3. The same pattern is visible in 10D evidence (CLS 0.2223404255319149 on `section#process`, top 2180, height 890).
4. Process's own GSAP reveals (opacity/y/rotateY) animate visual properties but do not create the measured document-flow shift; section height/position stayed stable after insertion.

**Not the cause:** font swap (fonts loaded after shift; geometry delta matches missing section), CodeRain mount (gated by near-viewport, placeholder same structure), Process GSAP height animation (no height change), ScrollTrigger refresh (no section size change observed).

## 6. Overflow investigation (diagnosed, not masked)

The intermittent small horizontal overflow (0-58px depending viewport/sample) was **not** caused by `#process`. Evidence (`%TEMP%\opencode\mission11\11a\diag-overflow.log`, before/after runs):
- Main overflowing elements were: the SkillsShowcase marquee row (`div` with `whitespace-nowrap text-[15vh]...`, scrollWidth 16079, clientWidth 1340, `overflowX:hidden` on its sticky parent - clipped, does not create document overflow), and small absolutely-positioned decorative/animated elements in Hero/About/ReadyToStart (blur circles, shimmer translate layer) whose right edge slightly exceeded viewport during animation.
- `#process` itself had `overflow:hidden` already and no overflowing children in the big-shift run (`overflowingChildren: []`, `processScrollWidth==processClientWidth==1340`).
- Document overflow was 0-58px and did not correlate with the CLS event. Mobile 412x823 had 0 document overflow.

I did **not** apply an overflow masking fix. The overflow sources are outside Process and fixing them would require touching Hero/About/ReadyToStart/SkillsShowcase decorative animation positioning; that is a separate, small follow-up (see residual risks). The SkillsShowcase marquee is already inside an `overflow-hidden` sticky container (so it is clipped) but its huge intrinsic width is worth a containment follow-up.

## 7. Fix applied (minimal, evidence-supported)

**File changed:** `src/app/page.tsx`

**Change:** replaced the dynamic lazy import of `About` with a static import.

Before:
```tsx
const About = dynamic(() => import("@/components/About"), {
  loading: () => null,
});
```

After:
```tsx
import About from "@/components/About";
```

Why this fixes the cause: `About` is now part of the page's server-rendered/client-hydrated module graph like the hero content, so its markup is present in initial HTML / initial React render. This prevents the ~1449px late insertion above `#process` that caused the 0.222 CLS. No layout, animation, visual identity, or content changed; no masking; no fixed heights; no delay.

Scope note: other below-the-fold sections remain dynamically imported as before (they were not the measured CLS source). Only the confirmed cause was changed.

## 8. After-fix measurement

Build: `npm run build` exit 0 (`%TEMP%\opencode\mission11\11a\build-after.log`). Public files restored. Served local prod on `http://localhost:34101`.
Raw results: `%TEMP%\opencode\mission11\11a\cls-after.json`.

### After matrix (15 runs, same method/viewports)

| Viewport | Mode | CLS total | LS entries | shifted source(s) | doc overflow px (final) |
|---|---:|---:|---:|---|---:|
| 1350x940 | cold | 0.000005924644341300233 | 1 | small DIV (not #process) | 0 |
| 1350x940 | warm | 0 | 0 | - | 22 |
| 1350x940 | cold | 0.000005924644341300233 | 1 | small DIV (not #process) | 12 |
| 1350x940 | warm | 0 | 0 | - | 7 |
| 1440x900 | cold | 0 | 0 | - | 0 |
| 1440x900 | warm | 0 | 0 | - | 0 |
| 1440x900 | cold | 0 | 0 | - | 0 |
| 1440x900 | warm | 0 | 0 | - | 0 |
| 1280x720 | cold | 0 | 0 | - | 54 |
| 1280x720 | warm | 0 | 0 | - | 45 |
| 1280x720 | cold | 0 | 0 | - | 53 |
| 1280x720 | warm | 0 | 0 | - | 54 |
| 412x823 | cold | 0 | 0 | - | 0 |
| 412x823 | warm | 0 | 0 | - | 0 |
| 412x823 | cold | 0 | 0 | - | 0 |

### Before/after comparison (key metric)

| Metric | Before | After |
|---|---:|---:|
| Max CLS (all runs) | 0.22234042553191488 | 0.000005924644341300233 |
| Runs with CLS > 0.1 | 1/15 | 0/15 |
| Runs with CLS > 0.0025 | 1/15 | 0/15 |
| `#process` identified as shift source | Yes (big shift) | No |
| 1350x940 cold big shift reproduced | Yes | No (2 cold runs) |
| Mobile (412x823) overflow | 0 | 0 |

The remaining 0.0000059 entries (2 runs) were tiny shifts from a small DIV during load (not `#process`, not visually meaningful; well below CLS thresholds). The large `section#process` shift did not reproduce after the fix.

## 9. Checks run

| Check | Result |
|---|---|
| `npx tsc --noEmit` | exit 0 |
| `npm run lint` | exit 0; 3 pre-existing warnings (`FullScreenSection.tsx` unused `tiltX`, `PostCard.tsx` effect deps, `TechStack3D.tsx` unused `context`) - unchanged by this fix |
| `npm run build` (after fix, with public-file backup/restore) | exit 0 |
| Public file hashes after restore | match baseline (`71864874...`, `FB5726B8...`, `85CDF585...`) |
| Headless CDP layout-shift/overflow runs | 15 before + 15 after (see matrices) |

## 10. Residual risks / next action

- **Intermittent small desktop overflow (0-58px)** remains from decorative absolute-positioned elements (Hero/About blur/rotating orbit, button shimmer translate) and the SkillsShowcase marquee has very large intrinsic width (clipped by overflow-hidden parent). Not caused by `#process`; not a CLS source; did not reproduce on mobile. Recommend a small follow-up to audit/contain these decorative elements (without masking real content).
- **Other dynamically imported sections** (`Process`, `SkillsShowcase`, `ReadyToStart`, `Contact`, `Footer`) still use `loading:null`. They were not the measured CLS source in this reproduction; if their load order changes they could create below-fold shifts. Not changed here (evidence did not require it).
- **Production/Vercel verification not run** (local only). 
- **Existing lint warnings** are pre-existing.
- **Next action:** Mission 11B/11C or WT-15 follow-up - (1) profile/confirm no regression in startup JS from making About static (expected small increase in initial chunk but removes a layout shift; measure if needed), (2) contain decorative overflow sources (Hero orbit/blur, button shimmer) with a minimal transform/containment fix after reproducing the exact overflowing node per viewport, (3) continue with mobile menu a11y/contrast/reduced-motion live checks per handover.

## 11. Files changed by this mission

- `src/app/page.tsx` - static import for `About` (CLS fix).
- `docs/reports/MISSION-11A-LAYOUT-STABILITY.md` - this report.

No other source/config/dependency/public/lockfile files changed. Public sitemap/robots were restored to baseline hashes after builds.
