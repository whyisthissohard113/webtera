# Mission 04 — Baseline completion and deployment security verification

Checked 7 December 2026 on `optimization/webtera-performance` at `b80b6dc`. The worktree initially matched its remote-tracking branch. Scope covered WT-02, WT-03, WT-04 and WT-06. The saved Lighthouse HTML is the historical reference.

## Build environment — WT-02

Local Node.js was **24.20.0** and npm **11.19.0**. The locked Next.js package requires Node.js **20.9.0 or newer**. Both npm and Yarn locks are tracked. The repo has no `packageManager` declaration, project Vercel linkage, or checked-in install override. Vercel can infer its installer from a lockfile or use a project override. Without the production build log, the actual lockfile, installer and Node version remain unverified. [Vercel package manager documentation](https://vercel.com/docs/package-managers)

The checkout initially lacked Next.js, ESLint and TypeScript executables. The approved standard `npm ci --no-audit --no-fund` attempt stalled in the sandbox. Its network-enabled retry failed with `ERESOLVE` because `@dotlottie/react-player@1.6.19` declares React support through 18 and the project uses 19.2.0. The approved compatibility retry, `npm ci --legacy-peer-deps --no-audit --no-fund --fetch-retries=0`, installed **471 packages** in npm's reported **8 minutes**, exit 0. It produced Lottie deprecation and npm install-script policy warnings. Installed versions were Next.js **16.1.6** and Sharp **0.34.5** on Windows. This is a local npm compatibility baseline.

| Check | Result |
|---|---|
| `npm.cmd run build`, sandboxed | Exit 1 in **32.575 s**. Turbopack reported two connection warnings and two compilation errors fetching Geist and Geist Mono through `next/font` in `src/app/layout.tsx`. No successful route or bundle output. |
| `npm.cmd run build`, network-enabled | Exit 0 in **37.431 s**, compilation **13.0 s**. TypeScript, static generation and `next-sitemap` completed. No build warnings were printed on this retry. Static home, not-found and icon routes, with dynamic contact and status APIs. |
| `npm.cmd run lint` | Exit 1 in **40.537 s**. Five CommonJS import-rule errors in `scripts/tracker.js`. Seven warnings covered unused variables in the tracker, status route, `FullScreenSection.tsx`, `StatusBadge.tsx` and `TechStack3D.tsx`, and an unstable effect dependency in `PostCard.tsx`. |
| Local `tsc --noEmit --incremental false` | Exit 0 in **27.063 s**. |

Next.js did not print per-route bundle sizes. The output directory `.next/static/chunks/` held **18 JavaScript files totalling 1,034,861 bytes**, one CSS file (**88,378 bytes**) and one source map (**115,717 bytes**). Largest JS chunk was **223,454 bytes**. These are uncompressed disk totals across chunks. Live transfer totals appear below. Optional native `desktop-idle` was absent after restoration, so this install does not establish tracker readiness.

The install/build sequence rewrote `yarn.lock` and `public/robots.txt`. Both were restored from the initial Git revision and verified clean. The npm lockfile and original Lighthouse HTML match the initial revision. Ignored local dependencies and build outputs remain available for verification.

## Fresh Lighthouse — WT-03

PageSpeed Insights again returned HTTP 429 for both profiles. With approval, Lighthouse **13.6.0** ran through npm's temporary cache and installed headless Chrome **158** against the live homepage. Three sequential runs per profile used default mobile simulation (412×823, 4× CPU) and desktop preset (1350×940, 1× CPU). Lighthouse warned about host CPU speed on all mobile runs. Local dependency and verification processes overlapped parts of the measurement session. Results are lab data from this host.

| Metric | Historical desktop | Fresh desktop median | Fresh mobile median |
|---|---:|---:|---:|
| Performance | 92 | 66 | 48 |
| Accessibility | 100 | 96 | 96 |
| Best Practices | 100 | 100 | 100 |
| SEO | 100 | 100 | 100 |
| FCP | 0.3 s | 0.483 s | 1.555 s |
| LCP | 1.4 s | 1.024 s | 4.082 s |
| CLS | 0 | 0.00121 | 0.00052 |
| TBT | 100 ms | 588 ms | 4,626 ms |
| Speed Index | 1.8 s | 2.058 s | 8.544 s |
| Script transfer | Not tabulated | 307,597 B | 428,217 B |
| Long tasks | 3 | 8 | 20 |

| Run | Perf / A11y / BP / SEO | FCP / LCP (s) | CLS | TBT (ms) | Speed Index (s) | JS (B) | Long tasks / longest |
|---|---|---|---:|---:|---:|---:|---|
| Desktop 1 | 66 / 96 / 100 / 100 | 0.537 / 1.053 | 0.00121 | 830 | 2.355 | 307,597 | 9 / 578 ms |
| Desktop 2 | 75 / 100 / 100 / 100 | 0.483 / 1.024 | 0 | 443 | 2.058 | 307,587 | 8 / 284 ms |
| Desktop 3 | 62 / 96 / 100 / 100 | 0.369 / 0.369 | 0.22234 | 588 | 1.884 | 307,615 | 7 / 513 ms |
| Mobile 1 | 48 / 96 / 100 / 100 | 1.555 / 4.082 | 0.00133 | 4,626 | 8.544 | 428,217 | 20 / 1,207 ms |
| Mobile 2 | 47 / 96 / 100 / 100 | 1.816 / 4.285 | 0.00052 | 4,426 | 7.464 | 428,248 | 20 / 1,307 ms |
| Mobile 3 | 57 / 96 / 100 / 100 | 1.142 / 2.829 | 0 | 4,772 | 9.160 | 428,192 | 18 / 779 ms |

Mobile had the highest blocking time and script transfer. The mobile request sample included three Iubenda origins. Desktop run 3 recorded a large layout shift at `section#process`, which the median conceals. Colour contrast failed in all mobile runs and two desktop runs. All six Lighthouse console-error audits listed zero items. The historical report used Headless Chromium 157 and did not establish comparable throttling. The desktop median is numerically 26 points lower with higher TBT, but the different environments prevent attributing the difference to a site regression. There is no historical mobile run. [Historical report](../../lighthouse-report.html)

Reproduce with `lighthouse https://webtera.vercel.app/ --chrome-flags=--headless --only-categories=performance,accessibility,best-practices,seo --output=json`. Add `--preset=desktop` for desktop. Raw files `mobile-1.json` through `mobile-3.json` and `desktop-1.json` through `desktop-3.json` are in the temporary folder `webtera-lighthouse-69ddb4d6-d51d-49e2-9bae-572e823716af`. This report preserves the extracted measurements.

## Deployment security — WT-06

**Confirmed in the repository and local installation.** The locks and restored npm installation resolve Next.js 16.1.6 and Sharp 0.34.5. The Next.js version falls in the affected range for GHSA-2464-fhr4-w9xw, and Sharp is below 0.35.5. The advisory describes an image optimiser vulnerability on glibc-based Linux. The local host is Windows. The minimum 16.x release containing this fix is **16.4.1**. For implementation, review **16.5.0**, the stable release shown by the maintainer at verification, and confirm the resolved Sharp version. Subsequent fixes were also issued in 16.4.5. [Advisory](https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw) · [Next.js October security update](https://nextjs.org/blog/nextjs-security-update-october-14-2026) · [Next.js 16.4.5 security release](https://github.com/vercel/next.js/releases/tag/v16.4.5) · [Next.js 16.5.0](https://github.com/vercel/next.js/releases/tag/v16.5.0)

**Potential production exposure.** [next.config.ts](../../next.config.ts) enables `dangerouslyAllowSVG` and allows HTTPS images from `res.cloudinary.com` and `**.dev.to` without path restrictions. Attachment disposition and an image response CSP are present. These response controls do not establish the safety of upstream image processing. The live homepage was reachable, but no authenticated Vercel build logs, effective install command, deployed Next.js/Sharp versions or image-processing runtime were available. The custom-domain lookup followed a redirect to Vercel using a cached crawl. Deployment exposure remains unconfirmed. No exploit test or production write was attempted. [Public homepage](https://webtera.vercel.app/) · [Custom-domain lookup](https://webtera.co.za/)

**Other confirmed source findings.** The [contact route](../../src/app/api/contact/route.ts) checks field presence, interpolates unescaped submitted data into HTML email, and forwards provider or exception details. It has no visible server-side type or length validation, privacy acknowledgement check or abuse control. Production platform controls are unverified. The [status route](../../src/app/api/status/route.ts) can fail open when its required secret is absent. The [tracker](../../scripts/tracker.js) has a development credential fallback and an error branch that can log sensitive request data. Production configuration and log exposure are unverified. The [store](../../src/lib/statusStore.ts) is instance-local. Keep credential material and raw provider logs out of the public repository.

## Live browser checks — WT-04

Used installed headless Chrome through the DevTools protocol with a temporary browser profile. The contact API and Resend URLs were blocked for the browser checks. No forms were submitted and no email was sent.

| Check | Evidence and scope |
|---|---|
| Desktop at 1440 px | Homepage heading and contact form were present. Six visible navigation links and four expected section targets were detected. First Tab moved focus to a link. |
| Mobile at 390 px | The narrow layout was active. The mobile menu button responded to a scripted click and exposed navigation links. First Tab focused a link. |
| Reduced motion | Chrome emulated reduced motion on mobile. The media query matched and the hero became visible. Full-page motion and focus behaviour remain unverified. The source enables a separate Lenis animation loop. |
| Empty posts | The Posts section was absent in both live views. The navbar defines a Posts link independently and `DevToPosts.tsx` omits the section when posts are absent. The browser cannot establish why the feed was empty. |
| Console and network | Zero runtime exceptions, error-level DevTools log entries or uncancelled network failures were observed in the two 4.5-second smoke windows. Mobile observed the site and Iubenda CDN, policy script and event origins. Desktop observed the site origin in its window. This sample does not establish consent behaviour or exclude delayed errors. |

Production status writes and live email delivery remain out of scope. Full keyboard traversal, focus handling, and reduced-motion coverage need follow-up. Form source registers required name, email, message and privacy fields, plus an email-format check. [Navbar](../../src/components/Navbar.tsx) · [Hero](../../src/components/Hero.tsx) · [Smooth scrolling](../../src/components/SmoothScroll.tsx) · [Posts](../../src/components/DevToPosts.tsx) · [Contact](../../src/components/Contact.tsx)

A local Node harness ran the actual contact and status handler source with a standard `Response` shim in place of `NextResponse`, synthetic test configuration and mocked outbound fetch. Five assertions passed: missing contact fields returned 400 with no provider call, a valid mock submission returned 200, a mocked upstream failure returned 500, status GET returned 200, and a request with an invalid test credential returned 401 with authentication configured. This is handler-level evidence. Framework routing, provider delivery and production credentials remained outside the harness.

A loopback Chrome check used the completed production build with contact POST and provider requests blocked. All four required validation messages appeared for an empty form, and an invalid email showed a format error. No contact requests were attempted. Local status GET returned 200, and the empty-feed Posts link was present without a target. A targeted keyboard retest verified that Enter opened the focused mobile menu and Space closed it. Source omits `aria-expanded` and removes the default focus outline. A retest classified four local error-level events as two resource 404s and two browser security entries. No hydration pattern was identified in those events, and the initial loopback run recorded zero Runtime exceptions. Root causes and full keyboard traversal remain open.

## Agent readiness

All eight role files are present under `webtera-agent-kit/.opencode/agents/`: `00-orchestrator`, `01-website-auditor`, `02-cleanup-engineer`, `03-performance-engineer`, `04-asset-optimizer`, `05-animation-engineer`, `06-qa-engineer` and `07-release-engineer`. The definitions tell agents to read root `AGENTS.md`, but still contain legacy report paths. The repository rules define the current paths.

OpenCode CLI 2.4.5 returned success for `opencode.cmd debug agents`. None of the eight role identifiers were listed for the checkout. There is no repository `.opencode/agents/` directory. Big Pickle access, delegation and actual instruction adherence were not demonstrated. Verify registration in the intended session using the existing definitions. No duplicate role files were created and no delegated work ran.

## Outcome and next mission

**Partially complete.** The local build, TypeScript and six fresh Lighthouse runs are recorded. Lint, optional desktop tracker installation, full keyboard and reduced-motion verification, and deployment provenance remain open. The user indicated they can provide build-log details. The actual deployment evidence was still pending when this report was prepared.

**Mission 05 recommendation: Patch the Next.js image pipeline and harden API boundaries.** Obtain sanitized production installer, framework and image-runtime evidence first. With implementation approval, upgrade to a supported patched Next.js release, verify Sharp at least 0.35.5 and restrict SVG and remote image configuration to required assets. Keep contact/status fixes in separate reviewable changes and verify them locally with mocked delivery and configured/unconfigured authentication checks. Repeat production build, lint, TypeScript and the fresh Lighthouse profiles after changes. Keep deployment subject to separate approval.

## Change and command record

- Created `docs/reports/MISSION-04-BASELINE-SECURITY.md`. Updated `docs/project/PROJECT-STATUS.md`, `docs/project/TASKS.md`, `docs/project/HANDOVER.md` and `docs/project/DECISIONS.md`.
- Key commands: `git status --short --branch`, `git ls-files`, `node -v`, `npm.cmd -v`, `npm.cmd run`, the install/build/lint/typecheck commands above, `npm.cmd exec --yes --package=lighthouse@13.6.0`, `opencode.cmd debug agents`, Node/Chrome DevTools smoke checks, and `Get-FileHash`.
- Original report SHA-256 remained `31718CBC508C4B888D0204CF52C16420A0C09306D0B61BDF329D88BA0BBB5E26`. No application changes, security patches, commits, pushes, deployments, live form submissions or production status writes.
- Verified the Markdown links and whitespace, and confirmed the final tracked changes were limited to the project documentation.
