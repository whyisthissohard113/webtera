# Mission 01 — Webtera discovery and baseline audit

The checkout contains an image optimisation configuration and dependency versions in scope of a critical advisory. Confirm the deployed Next.js and Sharp versions and runtime before selecting a patch. The original desktop Lighthouse result was 92, with the main performance opportunities in Iubenda, first-party JavaScript and animation work. [Next.js advisory](https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw)

## Architecture and stack

| Area | Findings |
|---|---|
| Framework | Next.js 16.1.6 App Router, React and React DOM 19.2.0. The server page fetches up to three DEV Community posts with one-hour revalidation and composes interactive client sections. |
| Language and styling | TypeScript 5.9.3, strict mode, ES2022 target, Tailwind CSS 4.1.17 through PostCSS and custom keyframes. |
| UI and animation | GSAP 3.13.0, ScrollTrigger, Lenis 1.3.15, Lucide and React Hook Form. |
| Backend | `/api/contact` sends mail through Resend. `/api/status` reads and writes an in-memory presence store. A Node.js desktop tracker reports availability, and the navbar polls for it. |
| Layout | `src/app/` contains routes, layout, metadata and global styles. `src/components/` contains interactive sections, the form, animations and telemetry. `src/context/`, `src/lib/` and `src/types/` hold shared state, helpers and types. `public/` contains static assets and crawler files. `scripts/` contains the tracker and Windows launch helpers. |

Versions were read from `package-lock.json`. Both lockfiles resolved Next.js 16.1.6. The build scripts were `dev`, `build`, `postbuild`, `start`, `lint` and `tracker`. The postbuild step uses `next-sitemap`. No package manager declaration, checked-in Vercel override or CI workflow was found. Verify the actual installer, Node version and build command from Vercel.

ESLint 9.39.1 uses Next.js Core Web Vitals and TypeScript rules. `eslint-config-next` is pinned to 16.0.4. TypeScript uses strict checking and `noEmit`. No test script, test runner config or test suite was found. Chrome and Edge executables were present. Local Lighthouse CLI and installed project dependencies were absent.

## Git and agent configuration

At the audit, `optimization/webtera-performance` was at `02002c2` with no tracked changes. Root `AGENTS.md` and `lighthouse-report.html` were untracked. A subsequent read-only recheck found a clean worktree at `95f91a6`. The commit added only those two files, and the report checksum matched.

The repository and companion kit had matching `AGENTS.md` rules at the audit. The kit had eight OpenCode definitions, with `00-orchestrator` as primary and `01`–`07` as specialists. Its instructions direct Big Pickle to inherit the selected model. The definitions were outside the checkout and active registration was unverified. The legacy kit status marked Stage 01 pending, with no preceding handover. The new shared project status lives at [docs/project/PROJECT-STATUS.md](../project/PROJECT-STATUS.md).

## Saved Lighthouse baseline

The original [lighthouse-report.html](../../lighthouse-report.html) contains one emulated desktop load of `webtera.vercel.app` captured on 7 December 2026 at 11:00 SAST with Lighthouse 13.6.0.

| Metric | Result |
|---|---:|
| Performance | 92 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |
| Agentic Browsing | 2/2 |
| FCP | 0.3 s |
| LCP | 1.4 s |
| TBT | 100 ms |
| CLS | 0 |
| Speed Index | 1.8 s |

The page transferred 515 KiB. Lighthouse estimated 88 KiB of unused JavaScript, split between 44.1 KiB first-party and 43.7 KiB from Iubenda. It recorded three long tasks, 690 ms of script evaluation, 422 ms of style and layout, 20 non-composited animated elements, a 14.4 KiB render-blocking stylesheet and 1,777 DOM elements. The LCP element was the hero paragraph. Its 3,120 ms render-delay breakdown conflicts with the 1.4 s summary LCP and requires a fresh trace.

## Findings

| Severity | Finding and recommended action |
|---|---|
| Critical | Both lockfiles resolve Next.js 16.1.6 and Sharp 0.34.5. `next.config.ts` permits remote SVG optimisation. Confirm deployed versions and advisory runtime applicability, upgrade to a supported patched release, and narrow image hosts and SVG handling to actual needs. [Advisory](https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw) |
| High | `src/app/api/contact/route.ts` checks truthiness, interpolates submission data into HTML email and exposes provider or exception details. The examined route lacked server-side acknowledgement and bot verification. Validate and bound inputs, render mail safely, return generic errors and verify abuse controls. `src/app/api/status/route.ts` can fail open without configured authentication and `scripts/tracker.js` has a logging path that can expose credential material. Require authentication configuration and redact logs. |
| High | Iubenda transferred 109 KiB and used 112 ms of main-thread time. Vercel Analytics and Speed Insights mount outside the Iubenda consent check. Replace the privacy notice and preserve contact acknowledgement, flag legal review and test the network before and after approved removal. |
| High | `src/components/Hero.tsx` starts the hero wrapper at zero opacity. `src/app/page.tsx` mounts dynamically imported sections immediately. Keep hero copy visible at initial render and trace chunk loading and hydration before deferring below-fold work. |
| Medium | `src/components/SmoothScroll.tsx` runs a global Lenis frame loop. `src/components/MouseSpotlight.tsx` continuously writes a fixed gradient, including when CSS hides it on small screens. GSAP/ScrollTrigger and `src/app/globals.css` animate repeated effects, gradients and code rain. Gate pointer work, pause offscreen effects, expand reduced-motion support, review repeated Contact refreshes and prefer transform or opacity where visually equivalent. Inspect CSS coverage before splitting styles. |
| Medium | `src/app/layout.tsx` preloads two self-hosted Geist WOFF2 files totalling 52.8 KiB. `src/components/ResourceHints.tsx` adds two unused Google Fonts preconnects. `src/components/PostCard.tsx` gives two below-fold covers eager, high-priority loads. Test deferring mono preload and cover downloads and verify responsive image sizing. Image delivery and font display passed in the saved report. |
| Medium | The Vercel homepage was available, and the custom-domain lookup followed a redirect to it. The source canonical, structured data, robots and sitemap use `webtera.co.za`. Confirm the preferred host and verify fresh live headers and crawler routes. `src/lib/statusStore.ts` may reset or diverge across Vercel instances, so verify behaviour before choosing shared storage. [Homepage](https://webtera.vercel.app/) · [Custom domain](https://webtera.co.za/) |
| Low | Source imports did not establish runtime use of either Lottie player, `@react-three/fiber`, `@react-three/drei`, `three`, `react-intersection-observer` or `@floating-ui/react`. Floating UI remains in Next config. `TechStack3D.tsx` uses GSAP and DOM elements. Verify through a build before removal. Axios has contact and tracker callers. `dotenv` and `desktop-idle` serve the tracker. Confirm build usage before changing `baseline-browser-mapping` or `next-sitemap`. README references Turnstile and older email tooling. |
| Low | `public/og-image.jpg` is about 240 KiB. Test compression and the social preview, and version the URL if replacing an asset served under its immutable cache policy. |

## Tracking inventory

- `src/app/layout.tsx` mounts `src/components/IubendaScript.tsx`. It configures the banner and dispatches consent events. The report captured CDN, policy-script and event requests. `src/components/Contact.tsx` and `src/components/Footer.tsx` link to the hosted policy. `src/components/ResourceHints.tsx`, `src/types/iubenda.d.ts`, `.env.example` and `README.md` contain supporting references.
- `src/components/GoogleAnalytics.tsx` listens for consent, polls every 500 ms when configured and conditionally loads `gtag.js`. `ResourceHints.tsx` adds the Google Tag Manager DNS hint. Live consent acceptance, revocation and resulting requests were unverified.
- Vercel Analytics and Speed Insights mount in the root layout. Verify live requests before and after any approved removal.
- Desktop tracker and navbar status polling serve the availability feature. Assess reliability and request frequency separately.

## Original implementation recommendations

1. **Critical, full-stack security specialist and `06-qa-engineer`.** Confirm deployment inputs, patch the image pipeline, and harden contact and status. Verify contact delivery, validation and authentication.
2. **High, `01-website-auditor` and `02-cleanup-engineer`.** Capture desktop and mobile baselines, then replace Iubenda with the approved privacy notice and acknowledgement, remove agreed telemetry, and verify requests and form behaviour.
3. **High, `03-performance-engineer` and `05-animation-engineer`.** Fix hero visibility, reduce measured startup and animation work, and compare median traces across three equivalent runs. Check layout, navigation and reduced motion.
4. **Medium, `04-asset-optimizer` and `03-performance-engineer`.** Tune image and font priority, optimise the social preview and validate dependency removal with build, bundle and tracker checks.
5. **Medium, `06-qa-engineer` then `07-release-engineer`.** Verify functionality, accessibility, responsive behaviour, canonical host, redirects and sitemap. Prepare release and rollback evidence for separate approval. Coordinate through `00-orchestrator`, with one owner per stage.

## Validation and outstanding issues

Evidence came from `git status`, `git log`, `rg`, `Get-Content`, `Get-FileHash`, Node lockfile inspection and public URL checks. SHA-256 of the original report was `31718CBC508C4B888D0204CF52C16420A0C09306D0B61BDF329D88BA0BBB5E26`. Direct shell HTTP requests failed. No fresh Lighthouse, build, lint, browser interaction or form submission was performed in Mission 01. Mobile and field Core Web Vitals, production build settings and live response headers remained open.

Files modified in Mission 01 and its recheck: zero. No install, delegation or deployment occurred. Mission 02 documents the subsequent validation attempts.
