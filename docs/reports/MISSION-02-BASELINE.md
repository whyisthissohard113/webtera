# Mission 02 — Webtera baseline validation

**Status: incomplete.** The production build stopped before compilation because the local Next.js executable was missing. Both fresh Lighthouse requests reached PageSpeed Insights and returned HTTP 429. Source inspection and a public homepage check were completed.

## Production build

| Check | Result |
|---|---|
| Available scripts | `dev` → `next dev`, `build` → `next build`, `postbuild` → `next-sitemap`, `start` → `next start`, `lint` → `eslint`, `tracker` → `node scripts/tracker.js` |
| Command | `npm.cmd run build` |
| Result | Exit 1 after 1.675 s, measured to failure |
| Error | `'next' is not recognized as an internal or external command, operable program or batch file.` |
| Warnings and output | Compilation and postbuild did not start. No compiler warnings, route sizes or local bundle sizes were available. No `.next` directory was present. |

`node_modules/.bin/next.cmd` was absent. Both npm and Yarn lockfiles exist. Confirm the Vercel installer, Node version and build command before reproducing the deployment. [package.json](../../package.json)

## Previous vs current Lighthouse

The original [lighthouse-report.html](../../lighthouse-report.html) matched its prior checksum. It records one desktop load of [Webtera](https://webtera.vercel.app/) on 7 December 2026 at 11:00 SAST with Lighthouse 13.6.0. No local Lighthouse CLI was available. Chrome and Edge executables were present. A DevTools run was not completed. Both PageSpeed Insights strategies were attempted, with HTTP 429 returned for each.

| Metric | Saved desktop | Fresh desktop | Fresh mobile |
|---|---:|---|---|
| Performance | 92 | Unavailable | Unavailable |
| Accessibility | 100 | Unavailable | Unavailable |
| Best Practices | 100 | Unavailable | Unavailable |
| SEO | 100 | Unavailable | Unavailable |
| LCP | 1.4 s | Unavailable | Unavailable |
| FCP | 0.3 s | Unavailable | Unavailable |
| CLS | 0 | Unavailable | Unavailable |
| TBT | 100 ms | Unavailable | Unavailable |
| Speed Index | 1.8 s | Unavailable | Unavailable |

There is no measured delta or historical mobile run.

## Five performance priorities

| Priority | Saved evidence | Paths and recommended fix |
|---|---|---|
| 1. First-party JavaScript | 44.1 KiB estimated unused first-party JS. Two first-party tasks took 100 ms and 87 ms. The whole page spent 690 ms evaluating scripts. | `src/app/page.tsx`, `src/app/layout.tsx`. Capture chunk coverage and hydration timing. Defer below-fold interactivity and decorative effects where the trace supports it. |
| 2. Iubenda | 109 KiB transferred, 112 ms of main-thread work and 43.7 KiB estimated unused JavaScript. | `src/components/IubendaScript.tsx`, `src/components/GoogleAnalytics.tsx`, `src/app/layout.tsx`. Replace the privacy notice and preserve contact acknowledgement before removing the vendor and consent-dependent tracking. |
| 3. Animation, layout and DOM work | 422 ms in style and layout, 20 non-composited animated elements and 1,777 DOM elements. | `src/app/globals.css`, `src/components/MouseSpotlight.tsx`, `src/components/SmoothScroll.tsx`, `src/components/ReadyToStart.tsx`, `src/components/Contact.tsx`. Profile idle and active rendering, pause offscreen work and reduce paint-heavy decoration. |
| 4. Hero paint timing | The hero paragraph was the LCP element. The wrapper starts hidden. The 3,120 ms render-delay breakdown conflicts with the 1.4 s summary LCP. | `src/components/Hero.tsx`. Confirm in a fresh trace, then keep the copy visible at first render and animate decoration. |
| 5. Initial CSS and fonts | 14.4 KiB render-blocking CSS on a 617 ms critical chain, 52.8 KiB across two WOFF2 files and two unused Google Fonts preconnects. | `src/app/globals.css`, `src/app/layout.tsx`, `src/components/ResourceHints.tsx`. Review CSS coverage, remove stale preconnects and test deferring the Geist Mono preload. |

## Functionality checks

| Area | Verified | Outstanding |
|---|---|---|
| Contact form | The public page exposed the name, email and message inputs, privacy acknowledgement and submit control. Source requires all four values and checks email format. It handles success, API errors and a generic fallback. | Interactive validation, focus and announcements, pending state and delivery. No live form submission or email was sent. |
| Contact API and Resend | `src/app/api/contact/route.ts` checks field presence and calls Resend server-side. Type and length validation and server-side privacy acknowledgement are absent. Submitted text is inserted into HTML, and provider or exception details can be returned. | Test with a mocked mail provider and verify production abuse controls. |
| Status API | Reviewed GET and POST in `src/app/api/status/route.ts` and the in-memory store in `src/lib/statusStore.ts`. The public GET was inaccessible through the web tool. The store can reset or diverge across instances. | Live availability, fail-closed authentication and persistence. No write was attempted. |
| Navigation and responsive layout | `src/components/Navbar.tsx` defines desktop and mobile branches. The about, process, services and contact anchors match sections. The Posts link can point to a missing section when the feed is empty because `src/components/DevToPosts.tsx` returns no section. | Runtime interaction, keyboard focus, anchor scrolling, narrow viewport layout and empty-feed behaviour. |
| Browser console | The public homepage was retrievable. | Console errors, hydration warnings and failed browser requests. The public web tool does not expose these. |

## Integration inventory and removal impact

| Integration | Exact paths and dependencies | Removal impact |
|---|---|---|
| Iubenda | `src/app/layout.tsx`, `src/components/IubendaScript.tsx`, `src/components/GoogleAnalytics.tsx`, `src/components/Contact.tsx`, `src/components/Footer.tsx`, `src/components/ResourceHints.tsx`, `src/types/iubenda.d.ts`, `.env.example`, `README.md`. Historical or policy references in `lighthouse-report.html` and `AGENTS.md`. The scripts are remote, with no npm package. | Replace form and footer policy links, retain appropriate acknowledgement, and flag legal review. Removing the banner also removes events GA relies on. Preserve the saved report. |
| Google Analytics | `src/app/layout.tsx`, `src/components/GoogleAnalytics.tsx`, `src/components/ResourceHints.tsx`, `src/types/iubenda.d.ts`. Remote `gtag.js`, inline initialisation and a 500 ms consent poll when configured. | Ends GA page-view collection and removes the poll. Verify requests before and after removal, including after consent interaction. |
| Vercel Analytics | `src/app/layout.tsx`, `package.json`, `package-lock.json`, `yarn.lock`. Dependency `@vercel/analytics`. | Ends Vercel traffic analytics. The component mounts outside the Iubenda consent check. |
| Vercel Speed Insights | `src/app/layout.tsx`, `package.json`, `package-lock.json`, `yarn.lock`. Dependency `@vercel/speed-insights`. | Ends new performance telemetry from this integration. Confirm whether measurements are still needed before approving removal. |
| Desktop presence | `scripts/tracker.js`, `src/components/Navbar.tsx`, `src/app/api/status/route.ts`, `src/lib/statusStore.ts` and Windows helpers in `scripts/`. Uses Axios, `dotenv` and `desktop-idle`. | Drives visible availability. Preserve through analytics cleanup. Address authentication, log redaction and persistence separately. |

## Animation findings

- `src/components/MouseSpotlight.tsx` continuously rewrites a fixed gradient while idle, even where CSS hides it. Gate on input capability and update on pointer movement. Profile the global Lenis loop in `src/components/SmoothScroll.tsx` before changing its idle behaviour.
- `src/components/Contact.tsx` schedules repeated `ScrollTrigger.refresh()` calls and repeating effects. `src/components/ReadyToStart.tsx` also has repeating timelines. Pause offscreen animation, consolidate verified redundant refreshes and extend reduced-motion support beyond `src/components/Hero.tsx`.
- The saved report flags non-composited gradient and border-colour animations. Prefer transform and opacity where visually equivalent. Saved desktop CLS was 0. Mobile, scrolling and interaction-driven shifts are unmeasured.
- Neither Lottie player, `@react-three/fiber`, `@react-three/drei` nor `three` had runtime imports in the source search. `src/components/TechStack3D.tsx` uses DOM and GSAP. Verify a successful build and compare output before removing packages. GSAP, ScrollTrigger and Lenis have active callers.

## Priorities and outstanding risks

1. **Critical.** Confirm deployed Next.js and Sharp versions and runtime. The lockfiles resolve Next.js 16.1.6 and Sharp 0.34.5, and `next.config.ts` allows SVG optimisation. Review a patch and SVG restrictions for approval. [Next.js advisory](https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw)
2. **High.** Complete the baseline with successful build and bundle output, repeatable desktop and mobile Lighthouse runs, console and responsive checks, and mocked contact tests. Production build settings, current timings and field Core Web Vitals remain outstanding.
3. **High.** Plan contact and status hardening, the first-party privacy notice and acknowledgement, legal review, and the agreed telemetry removal scope.
4. **Medium.** Start performance changes with hero visibility and idle rendering. Verify CSS and font changes, test lower fetch priority and lazy loading in `src/components/PostCard.tsx`, and fix empty-feed navigation.

## Execution record

Commands included `git status --short --branch`, `npm.cmd run`, `npm.cmd run build`, `npm.cmd ls --global --depth=0`, `Get-Command`, `Test-Path`, `Get-FileHash`, `rg`, and `Get-Content`. Public web checks covered the homepage and attempted the status GET. PowerShell attempted both PageSpeed Insights requests. The first attempt failed to connect and the network-approved retry returned 429 for each strategy.

Files modified in Mission 02: zero. The branch remained clean. No dependencies were installed, no source or status files changed, and no live form submission or deployment occurred.
