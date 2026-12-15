# Webtera tasks

| ID | Priority | State | Task and completion evidence |
|---|---|---|---|
| WT-01 | High | Done | Audit the repository and saved Lighthouse report. See [Mission 01](../reports/MISSION-01-AUDIT.md). |
| WT-02 | High | Local complete | Standard npm clean install, network-enabled build, TypeScript and ESLint passed. Vercel installer and Node version remain unverified. |
| WT-03 | High | Done | Three Lighthouse CLI runs per device collected after PageSpeed Insights returned HTTP 429. Recorded medians, network and console observations, and historical comparability limits. |
| WT-04 | High | Partial | 10F verified mobile keyboard activation, menu ARIA, mocked Fetch feedback, and motion suppression. Escape, focus visibility, live preference toggling, contrast and real-device/screen-reader checks remain open. |
| WT-05 | High | Done | Establish shared project files and archive both reports. See [Mission 03](../reports/MISSION-03-PROJECT-MANAGEMENT.md). |
| WT-06 | Critical | Patched locally, preview success reported | Next.js 16.5.0 and Sharp 0.35.6 verified locally. Mission 06 recorded two patched Vercel previews and a pre-patch production revision. Current production runtime evidence remains pending. |
| WT-07 | High | Done locally | Contact hardening and the current Fetch flow passed mocked route and browser tests. Production contact abuse controls remain open. The former status and tracker feature is tracked under WT-14. |
| WT-08 | High | Implemented locally, legal review pending | First-party `/privacy` draft added and linked from Contact and Footer. Iubenda, GA, Vercel Analytics and Speed Insights removed from code, locks, env example and README. QA confirms no banned strings in served HTML/chunks and a generic contact failure without a provider key. See [Mission 07](../reports/MISSION-07-INTEGRATION-CLEANUP.md). |
| WT-09 | High | LCP and Mission 10 slices complete; main-thread follow-up open | Initial hero paint and deferred decorative work are implemented. 10F reproduced desktop CLS 0.2223. Profile hydration, GSAP and style/layout before additional changes. See [Mission 10 closeout](../reports/MISSION-10-ASSET-DEPENDENCY-OPTIMISATION.md). |
| WT-10 | Medium | Mission 10 scope complete | Recompressed social JPEG, retained Geist preload, removed dead preconnects, excluded docs from Tailwind and made DEV covers lazy-load. Live cover loading and SEO/canonical verification remain release checks. |
| WT-11 | Medium | Pending approval | Complete release QA and document rollback. Seek explicit deployment approval. |
| WT-12 | Medium | Done | Eight OpenCode roles discovered, with a completed Big Pickle invocation of the website auditor and a structured read-only handover. |
| WT-13 | High | Release gated | Mission 10 resolved source-map-js and fflate and the production audit reports zero findings. Confirm Vercel runtime/installer, contact rate limiting, preview QA and a patched rollback target. |
| WT-14 | High | Retired locally, operator confirmation pending | Availability indicator, navbar polling, status API and store, desktop tracker and Windows wrappers removed. `/api/status` returns 404 by design. Confirm no tracker runs on other workstations and retire the Vercel env names and firewall rule. See [Mission 07](../reports/MISSION-07-INTEGRATION-CLEANUP.md). |
| WT-15 | High | Mission 11 recommended | Reproduce and profile intermittent Process layout shift, measure GSAP/hydration/style work, and verify contrast, mobile keyboard handling and motion changes with approval. |

See [Mission 10 closeout](../reports/MISSION-10-ASSET-DEPENDENCY-OPTIMISATION.md) for current verification, [Mission 09](../reports/MISSION-09-ANIMATION-MAINTHREAD.md) for prior profiling, and [Mission 06](../reports/MISSION-06-AGENT-RELEASE-READINESS.md) for release evidence requirements.
