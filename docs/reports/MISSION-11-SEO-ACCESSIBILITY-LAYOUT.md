# Mission 11 - SEO, accessibility and layout stability closeout

Date: 2026-12-16
Branch: `optimization/webtera-performance`
Status: **Locally implemented and QA-verified (pass with observations). Not deployed. Not merged.**

## Scope

Mission 11 executed WT-15 and the remaining relevant portions of WT-04/WT-09/WT-10 on the existing optimisation branch, in small sequential stages with persistent report checkpoints:

- **11A (WT-15):** reproduce/fix intermittent desktop CLS affecting `section#process` and investigate desktop horizontal overflow.
- **11B (WT-04/WT-09):** mobile-menu keyboard/focus/Escape/ARIA, SkillsShowcase reduced-motion switching both directions + cleanup, contrast check/fix, decorative-content AT hiding, reduced-motion pulse review.
- **11C (WT-04/WT-10):** SEO/metadata/canonical/structured-data/sitemap/robots/anchors/privacy-draft/DEV-feed audit; fix Posts missing-anchor behaviour and remove obsolete Axios footer credit (no canonical/redirect invention).
- **11D (WT-09):** main-thread trace/profile + paired/interleaved measurement; small code change only if profiling justified.
- **11E:** consolidated QA + read-only auditor confirmation.

## Stage evidence

| Stage | Report | Result |
|---|---|---|
| 11A Layout stability | `docs/reports/MISSION-11A-LAYOUT-STABILITY.md` | Reproduced and fixed locally. |
| 11B Accessibility fixes | `docs/reports/MISSION-11B-ACCESSIBILITY.md` | Implemented locally. |
| 11B QA | `docs/reports/MISSION-11B-QA.md` | PASS. |
| 11C SEO/nav audit | `docs/reports/MISSION-11C-SEO-AUDIT.md` | Read-only audit; safe corrections applied. |
| 11D Main-thread profiling | `docs/reports/MISSION-11D-PROFILING.md` | Profiled; no source change (not justified/measurable). |
| 11E QA | `docs/reports/MISSION-11E-QA.md` | PASS WITH OBSERVATIONS. |

## Verified fixes

### 11A - layout stability (evidence-backed, minimal)
- **Root cause (confirmed):** `src/app/page.tsx` loaded `About` via `dynamic(..., { loading: () => null })`. About was absent at first paint and inserted ~1449px above `#process` on hydration (measured top 730.5 -> 2179.5, height constant 890), producing CLS 0.2223 sourced to `#process` (CDP LayoutShift, 1350x940 cold). Evidence: `%TEMP%\opencode\mission11\11a\cls-before.json`.
- **Fix:** static import `About` in `src/app/page.tsx` (no masking/overflow clipping/fixed height/arbitrary delay).
- **Before/after (15 runs each):** max CLS **0.222340 -> 0.00000592**; runs >0.1 **1/15 -> 0/15**; `#process` no longer shift source; mobile 412x823 CLS/overflow 0.
- **Overflow:** intermittent 0-58px desktop overflow traced to decorative offscreen/animated absolutes (Hero/About/ReadyToStart blur/orbit/shimmer, SkillsShowcase marquee clipped by own overflow-hidden parent), not `#process`. Not masked.

### 11B - accessibility
- **Navbar mobile toggle/menu:** visible keyboard `focus-visible` ring (cyan, dark offset) added without changing mouse outline behaviour; Escape closes open menu and restores focus to toggle; menu link and Contact action close menu and restore focus to toggle; `aria-expanded`/`aria-controls`/overlay `aria-hidden` preserved. (`src/components/Navbar.tsx`)
- **SkillsShowcase reduced motion (both directions):** handler now detaches mousemove listener and cancels RAF + resets transforms when motion reduces, and re-attaches listener only when desktop/no-preference; guarded against duplicate listeners. (`src/components/SkillsShowcase.tsx`)
- **Reduced-motion CSS:** `prefers-reduced-motion: reduce` now disables `.animate-pulse` and `.animate-spin` in addition to existing gradient/code-rain rules. (`src/app/globals.css`)
- **Contrast (confirmed settled-state only):** About experience icon/description default `text-gray-500` (3.91:1 on `#0D1117`) -> `text-gray-400` (7.45:1); Footer built-with icon/category/footnote `text-gray-500` -> `text-gray-400`, description `gray-400` -> `gray-300` (12.84:1). Hero reported 3.32/2.68 was not reproduced as a settled source failure (source uses gray-400/white); no Hero design change.
- **Decorative AT hiding:** existing `aria-hidden` decorative duplicates/CodeRain confirmed; no new miss found.

### 11C - SEO/navigation corrections (safe, evidence-backed)
- **Posts missing-anchor fixed:** `DevToPosts` returns null when posts are empty (default when `DEVTO_USERNAME` unset). Navbar/Footer now render Posts link only when `hasPosts` is true; `page.tsx` passes `hasPosts={posts.length > 0}`. This prevents a visible nav/footer link targeting missing `#posts`.
- **Obsolete Axios footer credit removed:** Footer "Built with" entry for Axios removed (runtime already uses fetch; axios absent).
- **Not changed (owner decision / approval required):** canonical host/redirect direction (`webtera.co.za` vs `webtera.vercel.app`), privacy draft noindex/sitemap exclusion/publication, Twitter handle, PersonSchema factual brand/entity/job-title fields, sitemap asset-exclusion policy beyond audit note.

### 11D - main-thread profiling
- **No source change.** Traces/paired Lighthouse runs show dominant cost remains React/Next hydration + GSAP/ScrollTrigger + style/layout/raster/paint (mobile median main-thread 17031 ms, TBT 4686 ms; desktop median 6456 ms/TBT 1452 ms, high variance). SmoothScroll/SkillsShowcase/Process hotspots inspected; no safe measurable micro-fix isolated. No perf win claimed.

## QA / measurement evidence (11E)

- `tsc --noEmit` PASS; `npm run lint` PASS (3 known pre-existing warnings). `npm run build` PASS; public `robots/sitemap/sitemap-0` hashes restored. `npm audit --omit=dev` = 0 vulnerabilities.
- Local prod `http://127.0.0.1:34400/` 200. Contact contract: valid missing-key -> 500 `Failed to send email` (expected), invalid -> 400, oversize -> 413, GET -> 405. Mocked browser contact success/400/500 captured JSON POST payload including `name,email,message,privacy`; 0 console errors.
- Desktop/mobile section order present; `#posts` absent and no `#posts` links when feed empty. Desktop overflow 64px (decorative, not `#process`); mobile 0. Load CLS 0 in QA DOM observer runs.
- Mobile menu focus-visible, Escape close+focus restore, link activation close+focus restore, ARIA states verified by CDP.
- Reduced-motion emulation: pulse disabled under reduce and restored under no-preference; 11B QA also verified SkillsShowcase tilt both directions.
- Security/cleanup preserved: no Iubenda/GA/GTM/Vercel Analytics/Speed Insights strings in source/build; `npm ls axios` empty; contact uses fetch.

### Lighthouse (local, 3 interleaved mobile+desktop pairs; not a perf win)

| Device | Perf median (min-max) | A11y | BP | SEO | LCP ms | TBT ms | CLS | benchIndex |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Mobile | 0.67 (0.65-0.68) | 1.00 | 1.00 | 1.00 | 1289 (1140-1497) | 3526 (3096-4856) | 0 (0-0) | 792.5 (699-1105) |
| Desktop | 0.62 (0.62-0.66) | 1.00 | 1.00 | 1.00 | 542 (535-631) | 1445 (909-1501) | 0 (0-0.0000059) | 1032.5 (711.5-1065.5) |

High variance / local headless only; do not interpret as a production performance win.

## Observations / residual risks (not release-blocking code defects found)

1. **Contact mocked 400/500 UI text heuristic inconclusive** in 11E automation (request contract/status paths verified; no console error). Human browser confirmation recommended.
2. **Desktop horizontal overflow ~64px** remains from decorative offscreen elements (not Process shift). Mobile overflow 0.
3. **SkillsShowcase tilt restore after live reduce->no-preference** was verified in 11B QA; 11E automated mousemove sample was inconclusive (pulse disable/restore confirmed). Human/manual check recommended.
4. **Keyboard-only Enter/Tab path** not fully proven by CDP key dispatch artifact; Escape/click/focus restore/ARIA proven.
5. **Main-thread/TBT remains high** (React/Next hydration + GSAP + style/layout). Needs design-level strategy + controlled A/B.
6. **No real Resend delivery, no real dev.to posts render, no live Vercel/runtime/domain evidence, no human visual/screen-reader signoff.**

## Release blockers / owner decisions (unchanged or confirmed)

- Canonical production host/redirects (`webtera.co.za` vs `webtera.vercel.app`) and alignment of metadata/schema/sitemap/robots/README - owner decision.
- `/privacy` remains a visible draft: legal review/publication decision; noindex/sitemap exclusion decision while draft.
- Twitter handle and PersonSchema factual entity/job-title/sameAs details - owner-confirmed facts only.
- Vercel preview/production runtime evidence, env cleanup (`NEXT_PUBLIC_IUBENDA_POLICY_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `STATUS_API_SECRET`), `/api/status` firewall retirement confirmation, contact rate limiting/abuse controls, patched rollback target, explicit deploy approval.
- Real-device/screen-reader/manual keyboard visual QA.

## Recommendation

**Mission 12 - Independent Release QA.** Run on a clean checkout/preview with owner-confirmed host/privacy decisions, real-device keyboard/screen-reader checks, real Resend/dev.to env where safe, and Vercel runtime evidence before any merge/deploy.