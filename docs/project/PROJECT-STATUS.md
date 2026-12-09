# Webtera project status

Updated 9 December 2026. Mission 08 hero/startup-JS optimisation is implemented locally on `optimization/webtera-performance`. LCP improved substantially; TBT remains a blocker. Privacy publication, dependency approval and production release remain gated.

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

Mission 05 resolves Next.js 16.5.0 and Sharp 0.35.6, restricts the image optimiser and hardens contact and status locally. Normal npm clean install, production-mode build, TypeScript and ESLint passed. Forty mocked cases passed.

Mission 07 removes Iubenda, Google Analytics, Vercel Analytics and Vercel Speed Insights, and retires the availability indicator, status API, navbar polling and desktop tracker. A first-party `/privacy` draft replaces the hosted links and is wired to the contact consent label and footer.

Mission 08 makes hero/LCP content visible in initial HTML (removing the opacity gate and 0.5 s GSAP reveal delay) and defers decorative overlays behind an idle/first-interaction client gate. Local 3+3 Lighthouse medians (same method as Mission 08 baseline): mobile LCP 5,497 ms → 1,296 ms, desktop LCP 1,350 ms → 433 ms, CLS 0 both. TBT did not improve (mobile 3,083 → 3,249 ms, desktop 403 → 799 ms). QA, typecheck, lint and build pass; mocked Resend success delivery was verified.

## Outstanding blockers

- **Privacy review required.** `/privacy` is a visibly marked draft. Publication needs legal review plus owner input on retention period, entity details, processor and cross-border position, cookie statement and contact address. The draft banner must not ship as final.
- **Owner dashboard and operator action.** Remove `NEXT_PUBLIC_IUBENDA_POLICY_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID` and `STATUS_API_SECRET` from Vercel, review Analytics/Speed Insights collection, remove any `POST /api/status` firewall rule, and confirm no desktop tracker still runs on any workstation.
- **Dependency approval required (WT-13/08D).** `three`/`@react-three/fiber`/`@react-three/drei` are unused in source but still installed (carrying the `fflate` advisory path). `source-map-js@1.2.1` has an available fix. No lockfile/dependency change was made; explicit approval and a clean install/build/visual check are required.
- **Performance/TBT.** LCP is improved, but TBT/long tasks remain high (mobile 20 long tasks, desktop 9). A controlled 08C-on/off A/B and below-fold hydration/main-thread work are still needed.
- **Release security gate (WT-13).** Vercel runtime/installer evidence, dependency findings, contact rate limiting and a patched rollback target remain unverified. No deployment or merge.
- **Evidence limits.** No real-browser interaction/contrast pass, no live email send, no Vercel runtime evidence. Lighthouse is local loopback simulation.

See the [roadmap](ROADMAP.md) and [decision log](DECISIONS.md).
