# Mission 09 - Animation, idle work and below-fold main-thread cost

Date: 2026-12-13
Branch: `optimization/webtera-performance`
Base commit: `9299bed` (Mission 08 closeout)
Status: implemented and QA-verified locally; committed to `optimization/webtera-performance` as `6c8b953` plus a follow-up evidence commit; **not merged or deployed**

## 1. Objective and scope

Mission 09 (WT-09 continuation) targets residual main-thread cost after the Mission 08
hero/LCP fix: continuous animations that keep the compositor and main thread busy,
unnecessary timelines and refresh calls, and decorative below-fold JavaScript that is
hydrated/started before the visitor can see it.

Approved slices, executed one at a time:

| Stage | Owner | Scope |
| --- | --- | --- |
| 09A | `01-website-auditor` | Controlled local baseline and profile; A/B of Mission 08 deferred effects |
| 09B | `05-animation-engineer` | Lenis, MouseSpotlight, MouseParticles, FloatingElements, NoiseOverlay idle/pause/gating |
| 09C | `05-animation-engineer` | Unnecessary timelines and repeated `ScrollTrigger.refresh()`, cleanup, paint-heavy effects, AnimatedOrb |
| 09D | `03-performance-engineer` | Below-fold hydration/decorative work (SkillsShowcase/Process/ReadyToStart/Footer/Contact investigation) |
| 09E | `02-cleanup-engineer` | Dependency removal/lockfile work - **not started, awaiting explicit approval** |
| 09F | `06-qa-engineer`, then `01-website-auditor` | QA, browser checks, Lighthouse before/after |

Preserved: Mission 05 security header/contact hardening, Mission 07 tracker removal and
`/privacy` draft, Mission 08 hero-on-first-paint. No redesign, no production deploy, no
merge to the default branch.

## 2. 09A baseline and A/B (confounded, directional only)

Report: `docs/reports/MISSION-09-BASELINE-PROFILE.md`.

- Current-code baseline, Lighthouse 13.6.0, 3 mobile + 3 desktop, local production build:
  mobile Perf 70 / LCP 1,159 ms / TBT 2,098 ms / CLS 0 / 20 long tasks; desktop Perf 71 /
  LCP 440 ms / TBT 702 ms.
- Main-thread profile: Script Evaluation ~4,556 ms and Style & Layout ~4,444 ms on
  mobile; chunks `06u3fo34cc4ga.js` (~4,950 ms bootup) and `0icdx8t35pcf8.js` (~3,034 ms)
  dominate.
- The A/B of the Mission 08 deferred decorative effects (eager vs deferred) is
  **confounded**: the "disabled" variant was built with webpack in a temporary copy while
  the current tree builds with Turbopack, and the disabled variant showed a desktop
  CLS 0.2223 regression. It is directional only and is **not** used to claim that the
  Mission 08 deferral helped or hurt TBT.

## 3. 09B animation idle work

Report: `docs/reports/MISSION-09-ANIMATION-JS.md`.

Changed files: `SmoothScroll.tsx`, `MouseSpotlight.tsx`, `MouseParticles.tsx`,
`FloatingElements.tsx`.

- Lenis now stops its rAF loop and Lenis instance on `document.hidden` and restarts on
  return; it is skipped entirely when `prefers-reduced-motion: reduce` matches.
- Pointer effects (spotlight, particles, orb parallax) only attach on
  `(pointer: fine) and (hover: hover)`; touch/coarse-pointer devices no longer run
  pointer listeners.
- FloatingElements pause offscreen (IntersectionObserver) and when the tab is hidden,
  and render static under reduced motion.
- `NoiseOverlay` was reviewed and left unchanged (no continuous work).

`tsc` and lint passed for the slice (3 pre-existing warnings).

## 4. 09C timelines, refresh calls and paint cost

Changed files: `Contact.tsx`, `AnimatedOrb.tsx`.

- Contact's `ScrollTrigger.refresh()` calls were consolidated behind one coalesced
  `requestAnimationFrame` guard (`scheduleRefresh`); the image-load refresh listeners
  were removed. Decorative infinite tweens are gated under reduced motion and paused
  while hidden/offscreen.
- AnimatedOrb now checks reduced motion and pointer type, pauses offscreen and on tab
  hide, and cleans up listeners.
- Orchestrator follow-up fixed two runtime bugs introduced by the slice: GSAP 3.13
  `Context` has no `pause()`/`resume()`, so `FloatingElements` and `AnimatedOrb` now
  pause/resume `ctx.getTweens()` individually; AnimatedOrb's initial playback update was
  moved after `const ctx` to remove a TDZ `ReferenceError`.
- After the fix: `tsc` exit 0, lint exit 0 (3 pre-existing warnings), `npm run build`
  exit 0, and a JS-executing Lighthouse mobile run reported 0 `errors-in-console` items.

## 5. 09D below-fold decorative work

Report: `docs/reports/MISSION-09-BELOWFOLD.md`.

Changed files: `src/hooks/useNearViewport.ts` (new), `Process.tsx`, `ReadyToStart.tsx`.

- New one-shot `useNearViewport` IntersectionObserver gate (200 px root margin,
  disconnects after first intersection, falls back to eager activation when
  IntersectionObserver is unavailable).
- `CodeRain` is loaded with `ssr: false` and gated; ReadyToStart particles, orbs and glows
  start only when the section approaches the viewport. All copy, headings, anchors and
  CTAs remain server-rendered.
- Rejected as higher risk: deferring SkillsShowcase's ScrollTrigger-driven card scene
  (its initial visual state depends on progress 0), converting `ScrollingBackgroundText`
  to scroll-driven React state, and deferring Footer/Contact.
- Measured on 8 mobile runs before vs 8 after: FCP/LCP 1,088.5 -> 939 ms, TBT
  2,869.5 -> 2,422 ms, bootup 4,857.5 -> 4,100.5 ms, main-thread work 13,913 -> 12,031 ms,
  CLS 0, `errors-in-console` 0, 30 -> 29 requests. A paired interleaved A/B confirmed the
  mobile improvement; desktop TBT was flat (bootup -22%). Initial DOM at 800x600 fell
  from 755 to 349 divs.

## 6. 09E dependency work - blocked

No dependency or lockfile change was made. `three`, `@react-three/fiber` and
`@react-three/drei` remain installed although unused in source (the `fflate` advisory
path); `source-map-js@1.2.1` still has an available fix. 09E requires an explicit
owner decision (`approve both` / `approve three removal only` /
`approve source-map-js only` / `skip deps`) and then a clean install, audit, build and
visual check of TechStack3D/About. The claim that removal reduces client transfer has not
been tested and is not made.

## 7. 09F QA

Report: `docs/reports/MISSION-09-QA.md`.

- The `06-qa-engineer` delegation hit the provider free-usage limit and produced no
  report. Following the 2026-12-08 decision, the orchestrator completed QA directly
  instead of re-running overlapping work: types, lint, production build, SSR smoke,
  contact contract, headers, tracker strings, keyboard traversal, mobile menu, layout
  width, reduced motion and console errors.
- Results: `tsc` exit 0; lint exit 0 with 3 pre-existing warnings; build exit 0;
  `/`, `/privacy` 200; `/api/status` 404; hero and all anchors server-rendered; no hero
  opacity gate; contact returns 400 for invalid/overlong/no-consent payloads, 413 for
  >32 KiB, 405 for GET and a generic 500 without a provider key; security headers present;
  no tracker strings in served HTML/chunks; 12-stop keyboard order with no trap; mobile
  menu opens; `scrollWidth` equals `innerWidth`; 0 console errors.
- Findings: no regression from Mission 09. Three pre-existing gaps were recorded: infinite
  gradient CSS animations ignore `prefers-reduced-motion` (17 elements), the mobile menu
  button lacks `aria-expanded`/`aria-controls`, and the SkillsShowcase tilt loop does not
  check reduced motion and can miss one pending rAF in cleanup.

## 8. Post-change measurement (3 mobile + 3 desktop)

Method: Lighthouse 13.6.0 via `npx`, headless Chrome, local production build
(`npm run build`, `next start -p 33160`), mobile defaults and `--preset=desktop`,
categories performance/accessibility/best-practices/seo, same branch/commit as the QA run.

| Run | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | SI | Long tasks | Long total | Bootup | Main thread | Console |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mobile-1 | 70 | 100 | 100 | 100 | 971 | 971 | 2,319 | 0 | 4,044 | 20 | 3,691 | 4,092 | 12,135 | 0 |
| mobile-2 | 70 | 100 | 100 | 100 | 1,234 | 1,234 | 2,060 | 0 | 3,834 | 20 | 3,589 | 4,334 | 12,594 | 0 |
| mobile-3 | 70 | 100 | 100 | 100 | 937 | 937 | 2,425 | 0 | 3,802 | 20 | 3,635 | 4,109 | 11,980 | 0 |
| desktop-1 | 80 | 100 | 100 | 100 | 420 | 420 | 386 | 0 | 1,794 | 6 | 775 | 840 | 2,995 | 0 |
| desktop-2 | 80 | 100 | 100 | 100 | 430 | 430 | 383 | 0 | 1,799 | 6 | 757 | 728 | 2,910 | 0 |
| desktop-3 | 73 | 100 | 100 | 100 | 457 | 457 | 623 | 0 | 1,844 | 6 | 1,069 | 764 | 3,062 | 0 |

Medians with observed min-max spread:

| Metric | Mobile median | Mobile spread | Desktop median | Desktop spread |
| --- | --- | --- | --- | --- |
| Performance | 70 | 70-70 | 80 | 73-80 |
| LCP | 971 ms | 937-1,234 | 430 ms | 420-457 |
| TBT | 2,319 ms | 2,060-2,425 | 386 ms | 383-623 |
| Long-task total | 3,635 ms | 3,589-3,691 | 775 ms | 757-1,069 |
| Bootup time | 4,109 ms | 4,092-4,334 | 764 ms | 728-840 |
| Main-thread work | 12,135 ms | 11,980-12,594 | 2,995 ms | 2,910-3,062 |
| CLS | 0 | 0-0 | 0 | 0-0 |

Transfer weight 393 KB and 29/31 requests on mobile/desktop in every run. Unused JS was
~45 KB across two items on both profiles. This is below the earlier ~100 KB+ "unused
JavaScript" burden but the audit's savings estimate is 0 ms, so no runtime claim is made.

Remaining cost (mobile-1): bootup by script - `06u3fo34cc4ga.js` 4,944 ms total /
2,740 ms scripting, `0icdx8t35pcf8.js` 2,360 ms total / 960 ms scripting, document 3,353 ms
total / 37 ms scripting. Long tasks by URL - `06u3fo34cc4ga.js` 2,308 ms over 12 tasks,
document 732 ms over 3, `0icdx8t35pcf8.js` 223 ms over 2. Main-thread categories - Style &
Layout 4,096 ms, Script Evaluation 4,053 ms, Other 2,712 ms, Rendering 907 ms.

### Before/after interpretation

| Comparison | Mobile | Desktop |
| --- | --- | --- |
| 09A baseline (3 runs) -> 09F (3 runs) | Perf 70 -> 70, LCP 1,159 -> 971 ms, TBT 2,098 -> 2,319 ms | Perf 71 -> 80, LCP 440 -> 430 ms, TBT 702 -> 386 ms |
| 09D controlled interleaved A/B (8 vs 8, mobile; 09D report) | TBT 2,869.5 -> 2,422 ms, bootup 4,857.5 -> 4,100.5 ms, main thread 13,913 -> 12,031 ms | TBT flat, bootup -22% |

What is supported: the 09D interleaved A/B is a controlled same-session comparison and
shows a mobile TBT/bootup/main-thread improvement with CLS 0. LCP is stable to better in
every set. Desktop TBT point estimate is much lower than the 09A baseline but the 09F
desktop set includes a 73/623 ms outlier, so the desktop Perf 80 result is not conclusive.

What is **not** supported: an overall Mission 09 TBT reduction from the 09A baseline. The
09F mobile median (2,319 ms) is 221 ms higher than the 09A median (2,098 ms) and lower
than the 09D pre-change median (2,869.5 ms); cross-set variation of several hundred
milliseconds is larger than this difference. No 60 FPS, frame-budget or "smoothness"
claim is made: Lighthouse uses simulated throttling, n=3, loopback, and no frame trace was
captured.

### Measurement audit

Independently reviewed read-only by `01-website-auditor`
(`ses_d91b2ba92ffejPhxwJ0patOGXc`) against the same eight JSON artifacts. The worker
modified nothing, re-ran no Lighthouse and reported these confirmations and additions:

- Per-run values, medians and spread match the table above (it computed bootup median
  4,108.5 ms by averaging the two middle values; this report rounds to 4,109 ms).
- `desktop-3` is an outlier caused by one 555 ms "Unattributable" long task; Script
  Evaluation stayed flat while "Other" rose to 1,124 ms, so the extra cost is
  browser-internal, not app JS.
- All three mobile runs carried Lighthouse's "tested device appears to have a slower CPU"
  warning and `benchmarkIndex` ranged 755-1,479 across the session. Absolute values are
  not transferable; paired/interleaved runs are needed for causal claims.
- Non-composited animations: 17 mobile / 20 desktop; 17 mobile and 18 desktop flags are
  the `.gradient-animated*` gradient loop. The other two desktop flags are `border-*-color`
  transitions from `transition-all` on the navbar and the About radio dot - **not** GSAP
  and **not** `CodeRain` (whose transform/opacity animation is composited).
- `animate-code-rain` is not flagged in any run, and no flagged animation is a GSAP
  transform, so 09B/09C did not leave a mis-composited GSAP loop.
- Decorative blur overlays expose a duplicate copy of six headings to assistive
  technology; the About overlay even reads "developer" where the visible word is
  "project". Lighthouse a11y stays 100 and cannot see this.
- `lighthouse-report.html` in the repo root is a rendered PageSpeed Insights snapshot
  (production desktop, 7 Dec 2026, Perf 92/TBT 100) without embedded JSON. It is preserved
  untouched but is not machine-comparable with these loopback runs.
- LCP element is the hero paragraph in both profiles, LCP equals FCP, and element render
  delay is 1,277.6 ms mobile / 1,619.4 ms desktop. Third-party runtime domains: 0.

Artifacts and SHA-256 hashes are recorded in section 11 so the numbers can be re-derived.

## 9. Residual findings

| # | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| 1 | Medium | 17 mobile / 20 desktop non-composited animations; 17 mobile and 18 desktop are the infinite `.gradient-animated*` `background-position` loop (the other 2 desktop flags are `border-*-color` transitions). The loop still runs under `prefers-reduced-motion: reduce`; `globals.css` has no override. CDP at 390 px found 20 running animations (17 gradient targets) in both preference states. | Open. Not a Mission 09 regression, but the animation workstream should not be called complete until it is fixed or accepted. |
| 2 | Medium | Decorative blurred gradient overlays duplicate six headings in the accessibility tree (ReadyToStart "CODE."/"CONQUER.", Process "Real results.", About "project"/"story.", DevToPostsHeader "My Posts"); the About overlay reads "developer" where the visible word is "project". None of the overlays has `aria-hidden`. Lighthouse a11y stays 100 because axe cannot detect it. | Open, pre-existing. Add `aria-hidden="true"` and correct the About overlay in the next small slice. |
| 3 | Low | `transition-all` on the navbar (`Navbar.tsx:153`) and the About radio dot (`About.tsx:230`) animates `border-*-color` and appears as 2 non-composited desktop animations. | Open, pre-existing; narrow to `transform`/`opacity`/`background-color`. |
| 4 | Low | `Navbar` mobile toggle has `aria-label` but no `aria-expanded`/`aria-controls`. | Open, pre-existing. |
| 5 | Low | `SkillsShowcase` tilt loop ignores `prefers-reduced-motion` and nulls `rafId` after scheduling a frame, so cleanup can miss one pending frame (it self-terminates). | Open, pre-existing; deliberately not expanded in 09D. |
| 6 | Low | `ResourceHints.tsx` preconnects to `fonts.googleapis.com` and `fonts.gstatic.com`, but fonts are self-hosted via `next/font`; the hints are dead. | Open, pre-existing. |
| 7 | Info | No CSP header from `next start`. | Open, deployment/Vercel scope. |
| 8 | Info | Lighthouse desktop variance (73-80 Perf, 383-623 ms TBT) and mobile `benchmarkIndex` range 755-1,479 with a "slower CPU" warning. | Reported, not hidden; use paired runs. |

## 10. Blockers and limits

- **09E dependency approval** (WT-13/08D): no dependency or lockfile change; needs an
  explicit owner decision. `three`/fiber/drei are unused but remain installed.
- **Privacy publication**: `/privacy` is still a draft pending legal review and owner
  inputs (retention, entity, processors, cross-border, cookies, contact address).
- **Owner/Vercel actions**: remove retired env names, review Analytics/Speed Insights,
  remove the status firewall rule, confirm no desktop tracker runs, provide sanitized
  runtime/installer evidence and a patched rollback target.
- **Evidence limits**: local loopback Lighthouse with simulated throttling; no real
  mobile/desktop hardware, no Safari/Firefox, no screen reader, no live email send, no
  Vercel runtime, no frame-level trace. Lighthouse `n=3` is indicative, not a statistical
  proof.
- **Not done here**: no deploy, no merge, no production push, no dependency install.

## 11. Evidence index

- 09A baseline/profile: `docs/reports/MISSION-09-BASELINE-PROFILE.md`
- 09B/09C changes and follow-up fix: `docs/reports/MISSION-09-ANIMATION-JS.md`
- 09D below-fold: `docs/reports/MISSION-09-BELOWFOLD.md`
- 09F QA: `docs/reports/MISSION-09-QA.md`
- Lighthouse JSON (outside the repo, temp): mobile-1..3, desktop-1..3,
  reduced-motion-mobile2.json

SHA-256 of the stored artifacts:

```
mobile-1.json   E5DF4A165D55AB2C051847EACE62BA90A0E91E7127E4E7CDDB9ECE3E1B77B757
mobile-2.json   59DD325E3007715F559D944289B632427B8744A96E9A804AEEE8A46C391C3F11
mobile-3.json   EEB967C11A34382CABE26C97914F7FCC9E4BD73A598662A02480E2FACC4768E5
desktop-1.json  C9EB579EA56FDA48A15A145F7A356CBF1C11FEF015BEF1B1AC1C33F25B82AD3A
desktop-2.json  3D55FC9B5281EE3D66700070F1DC7186CEEA704F160B8AB2E14C42B067F7E0DE
desktop-3.json  BD8331207DC2E34E81C767729DC7DAEA7E123C26A4ECBFE82BEB05644CCFAD62
```

Reduced-motion smoke (`--force-prefers-reduced-motion`, performance + accessibility +
best-practices, n=1): Perf 74, A11y 100, BP 100, LCP 1,130 ms, TBT 1,348 ms, CLS 0,
console errors 0.

## 12. Closeout

Files changed by Mission 09 (source):

- `src/components/SmoothScroll.tsx`
- `src/components/MouseSpotlight.tsx`
- `src/components/MouseParticles.tsx`
- `src/components/FloatingElements.tsx`
- `src/components/Contact.tsx`
- `src/components/AnimatedOrb.tsx`
- `src/components/Process.tsx`
- `src/components/ReadyToStart.tsx`
- `src/hooks/useNearViewport.ts` (new)

Reporting and project state: this report, the four stage reports, `PROJECT-STATUS.md`,
`TASKS.md`, `DECISIONS.md`, `HANDOVER.md`.

Not changed: dependencies and both lockfiles, `public/robots.txt` (restored; canonical
SHA-256 `71864874...3835F`), sitemap files (ignored, regenerated by `postbuild` and
restored), `/privacy` content, security headers, contact route/validation.

Commit and push of this branch are authorised at closeout by the standing owner approval
for `optimization/webtera-performance`. Merge to the default branch, production push and
deploy remain unauthorised.

Next action: obtain the 09E dependency decision; then take the cheap animation
slice (reduced-motion CSS override, `aria-hidden` on the six decorative overlays and the
About overlay text fix, narrow the two `transition-all` border transitions); then profile
the root runtime chunk and GSAP core bootup cost with a main-thread trace, since decoration
is no longer the dominant mobile cost.
