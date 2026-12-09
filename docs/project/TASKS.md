# Webtera tasks

| ID | Priority | State | Task and completion evidence |
|---|---|---|---|
| WT-01 | High | Done | Audit the repository and saved Lighthouse report. See [Mission 01](../reports/MISSION-01-AUDIT.md). |
| WT-02 | High | Local complete | Standard npm clean install, network-enabled build, TypeScript and ESLint passed. Vercel installer and Node version remain unverified. |
| WT-03 | High | Done | Three Lighthouse CLI runs per device collected after PageSpeed Insights returned HTTP 429. Recorded medians, network and console observations, and historical comparability limits. |
| WT-04 | High | Partial | Responsive smoke, Enter/Space menu activation, empty-feed defect, local validation and mocked routes checked. Verify full keyboard traversal, reduced-motion behaviour and local browser error causes. |
| WT-05 | High | Done | Establish shared project files and archive both reports. See [Mission 03](../reports/MISSION-03-PROJECT-MANAGEMENT.md). |
| WT-06 | Critical | Patched locally, preview success reported | Next.js 16.5.0 and Sharp 0.35.6 verified locally. GitHub reports two patched Vercel previews. Production source revision still predates the patch and runtime evidence is pending. |
| WT-07 | High | Done locally | Contact and status hardening, client validation and tracker logging verified with mocked tests. Production abuse controls and native tracker smoke remain open. |
| WT-08 | High | Implemented locally, legal review pending | First-party `/privacy` draft added and linked from Contact and Footer. Iubenda, GA, Vercel Analytics and Speed Insights removed from code, locks, env example and README. QA confirms no banned strings in served HTML/chunks and a generic contact failure without a provider key. See [Mission 07](../reports/MISSION-07-INTEGRATION-CLEANUP.md). |
| WT-09 | High | In progress (hero/LCP done, TBT open) | Hero content renders in initial HTML (no opacity gate / 0.5 s delay). Decorative overlays deferred (idle/first-interaction, client-only). 3+3 local Lighthouse: mobile LCP 5,497→1,296 ms, desktop 1,350→433 ms, CLS 0; TBT flat/worse (3,083→3,249 ms mobile, 403→799 ms desktop). Mocked Resend success verified. See [Mission 08](../reports/MISSION-08-HERO-JAVASCRIPT.md). |
| WT-10 | Medium | Pending approval | Tune fonts, images and CSS. Review dependency candidates and align public host, redirects and crawler metadata. |
| WT-11 | Medium | Pending approval | Complete release QA and document rollback. Seek explicit deployment approval. |
| WT-12 | Medium | Done | Eight OpenCode roles discovered, with a completed Big Pickle invocation of the website auditor and a structured read-only handover. |
| WT-13 | High | Reviewed, release gated | Confirm Vercel runtime and build settings, approve the narrow dependency follow-up (remove unused three/drei/fiber; resolve source-map-js/fflate) or record risk acceptance, review rate limiting and choose a patched rollback target. |
| WT-14 | High | Retired locally, operator confirmation pending | Availability indicator, navbar polling, status API and store, desktop tracker and Windows wrappers removed. `/api/status` returns 404 by design. Confirm no tracker runs on other workstations and retire the Vercel env names and firewall rule. See [Mission 07](../reports/MISSION-07-INTEGRATION-CLEANUP.md). |

See [Mission 08](../reports/MISSION-08-HERO-JAVASCRIPT.md) for the hero/startup-JS evidence, [Mission 07](../reports/MISSION-07-INTEGRATION-CLEANUP.md) for cleanup, [Mission 06](../reports/MISSION-06-AGENT-RELEASE-READINESS.md) for the release checklist and [Mission 05](../reports/MISSION-05-SECURITY-PATCH.md) for patch results.
