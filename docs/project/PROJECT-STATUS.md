# Webtera project status

Updated 13 December 2026. Mission 09 animation/main-thread work (09A-09D) is implemented and QA-verified locally on `optimization/webtera-performance`. LCP is fixed; startup work is reduced but TBT remains a blocker. 09E dependency work, privacy publication and production release remain gated.

| Mission | Status | Evidence |
|---|---|---|
| 01 · Discovery and audit | Complete | [Audit report](../reports/MISSION-01-AUDIT.md) |
| 02 · Baseline validation | Incomplete | [Baseline report](../reports/MISSION-02-BASELINE.md). Build and fresh browser measurements remain open. |
| 03 · Persistent project management | Complete | [Workflow setup report](../reports/MISSION-03-PROJECT-MANAGEMENT.md) |
| 04 · Baseline completion and deployment security verification | Partial | [Build, security and Lighthouse report](../reports/MISSION-04-BASELINE-SECURITY.md) |
| 05 · Image pipeline security and API hardening | Implemented locally | [Security patch report](../reports/MISSION-05-SECURITY-PATCH.md) |
| 06 · OpenCode registration and security release readiness | Review complete, release gated | [Readiness report](../reports/MISSION-06-AGENT-RELEASE-READINESS.md) |
| 07 · First-party privacy, telemetry cleanup and availability retirement | Implemented locally, publication and release gated | [Integration cleanup report](../reports/MISSION-07-INTEGRATION-CLEANUP.md) |
| 08 · Hero paint and startup JavaScript | Implemented locally, measurement recorded | [Hero/JS report](../reports/MISSION-08-HERO-JAVASCRIPT.md) |
| 09 · Animation/JS idle work and below-fold hydration (WT-09 continuation) | Implemented and QA-verified locally (conditional pass); 09E dependency slice blocked; TBT still open | [Baseline profile](../reports/MISSION-09-BASELINE-PROFILE.md) · [Animation/JS](../reports/MISSION-09-ANIMATION-JS.md) · [Below-fold](../reports/MISSION-09-BELOWFOLD.md) · [QA](../reports/MISSION-09-QA.md) · [Closeout](../reports/MISSION-09-ANIMATION-MAINTHREAD.md) |

Mission 05 resolves Next.js 16.5.0 and Sharp 0.35.6, restricts the image optimiser and hardens contact and status locally. Normal npm clean install, production-mode build, TypeScript and ESLint passed. Forty mocked cases passed.

Mission 07 removes Iubenda, Google Analytics, Vercel Analytics and Vercel Speed Insights, and retires the availability indicator, status API, navbar polling and desktop tracker. A first-party `/privacy` draft replaces the hosted links and is wired to the contact consent label and footer.

Mission 08 makes hero/LCP content visible in initial HTML (removing the opacity gate and 0.5 s GSAP reveal delay) and defers decorative overlays behind an idle/first-interaction client gate. Local 3+3 Lighthouse medians (same method as Mission 08 baseline): mobile LCP 5,497 ms → 1,296 ms, desktop LCP 1,350 ms → 433 ms, CLS 0 both. TBT did not improve (mobile 3,083 → 3,249 ms, desktop 403 → 799 ms). QA, typecheck, lint and build pass; mocked Resend success delivery was verified.

Mission 09 keeps the LCP fix and reduces startup work. 09B/09C gate/pause continuous pointer, smooth-scroll and floating animations (reduced-motion aware). 09D defers purely decorative CodeRain and the ReadyToStart particle/orb/glow systems until their section approaches the viewport. Measured on local production builds, 8 mobile Lighthouse runs before vs 8 after: FCP/LCP 1,088.5 → 939 ms (−13.7%), TBT 2,869.5 → 2,422 ms (−15.6%), bootup 4,857.5 → 4,100.5 ms (−15.6%), main-thread work 13,913 → 12,031 ms (−13.5%), CLS 0, `errors-in-console` 0, 30 → 29 requests. A paired interleaved A/B confirms the mobile improvement; desktop TBT is unchanged in the controlled comparison (bootup −22%). Content, anchors, a11y structure and contact behaviour are unchanged; all after runs score a11y 100.

09F QA (types, lint, production build, SSR smoke, contact contract, headers, tracker strings, keyboard order, mobile menu, layout width, reduced motion, console errors) passes with three pre-existing findings. Post-change 3+3 Lighthouse medians: mobile Perf 70 / LCP 971 ms / TBT 2,319 ms / CLS 0 / 20 long tasks with 0 console errors; desktop Perf 80 / LCP 430 ms / TBT 386 ms / CLS 0, with one 73/623 ms desktop outlier. The only controlled comparison remains 09D's interleaved A/B (mobile TBT -15.6%); the 3-run sets vary by several hundred milliseconds, so no overall Mission 09 TBT win is claimed. Residual: 17 infinite `.gradient-animated*` CSS animations still run under `prefers-reduced-motion: reduce` (20 running animations in both preference states), mobile menu toggle lacks `aria-expanded`/`aria-controls`, and the SkillsShowcase tilt loop ignores reduced motion.

## Outstanding blockers

- **Privacy review required.** `/privacy` is a visibly marked draft. Publication needs legal review plus owner input on retention period, entity details, processor and cross-border position, cookie statement and contact address. The draft banner must not ship as final.
- **Owner dashboard and operator action.** Remove `NEXT_PUBLIC_IUBENDA_POLICY_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID` and `STATUS_API_SECRET` from Vercel, review Analytics/Speed Insights collection, remove any `POST /api/status` firewall rule, and confirm no desktop tracker still runs on any workstation.
- **Dependency approval required (WT-13/08D).** `three`/`@react-three/fiber`/`@react-three/drei` are unused in source but still installed (carrying the `fflate` advisory path). `source-map-js@1.2.1` has an available fix. No lockfile/dependency change was made; explicit approval and a clean install/build/visual check are required.
- **Performance/TBT.** LCP is fixed and startup/decorative work is reduced. Latest 3+3 medians: mobile TBT 2,319 ms with 20 long tasks and desktop TBT 386 ms with 6 long tasks (desktop spread 383-623 ms); 09D's controlled interleaved A/B showed mobile TBT 2,869.5 -> 2,422 ms. The dominant remaining mobile cost is Script Evaluation ~4.1 s and Style & Layout ~4.1 s, led by chunk `06u3fo34cc4ga.js` (~2.3 s of long tasks, 2.7 s scripting) and `0icdx8t35pcf8.js`. A main-thread trace and a longer interleaved desktop set are still required.
- **Animation/accessibility residuals.** 17 mobile / 18 desktop `.gradient-animated*` elements keep animating `background-position` (non-composited) even when `prefers-reduced-motion: reduce` matches, because `globals.css` has no reduced-motion override (09F measured 20 running animations in both preference states). Decorative blur overlays also duplicate six headings for screen readers, and the About overlay reads "developer" where the visible word is "project". Two `transition-all` border transitions and dead Google Fonts preconnects remain. Fix these before declaring the animation workstream complete.
- **Release security gate (WT-13).** Vercel runtime/installer evidence, dependency findings, contact rate limiting and a patched rollback target remain unverified. No deployment or merge.
- **Evidence limits.** No real-browser interaction/contrast pass, no live email send, no Vercel runtime evidence. Lighthouse is local loopback simulation.

See the [roadmap](ROADMAP.md) and [decision log](DECISIONS.md).
