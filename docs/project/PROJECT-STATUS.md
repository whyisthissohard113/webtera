# Webtera project status

Updated 8 December 2026. Mission 07 integration cleanup is implemented on `optimization/webtera-performance`. Privacy publication, Vercel dashboard retirement and production release await owner action, legal review and separate approval.

| Mission | Status | Evidence |
|---|---|---|
| 01 · Discovery and audit | Complete | [Audit report](../reports/MISSION-01-AUDIT.md) |
| 02 · Baseline validation | Incomplete | [Baseline report](../reports/MISSION-02-BASELINE.md). Build and fresh browser measurements remain open. |
| 03 · Persistent project management | Complete | [Workflow setup report](../reports/MISSION-03-PROJECT-MANAGEMENT.md) |
| 04 · Baseline completion and deployment security verification | Partial | [Build, security and Lighthouse report](../reports/MISSION-04-BASELINE-SECURITY.md) |
| 05 · Image pipeline security and API hardening | Implemented locally | [Security patch report](../reports/MISSION-05-SECURITY-PATCH.md) |
| 06 · OpenCode registration and security release readiness | Review complete, release gated | [Readiness report](../reports/MISSION-06-AGENT-RELEASE-READINESS.md) |
| 07 · First-party privacy, telemetry cleanup and availability retirement | Implemented locally, publication and release gated | [Integration cleanup report](../reports/MISSION-07-INTEGRATION-CLEANUP.md) |

Mission 05 resolves Next.js 16.5.0 and Sharp 0.35.6, restricts the image optimiser and hardens contact and status locally. Normal npm clean install, production-mode build, TypeScript and ESLint passed. Forty mocked cases passed.

Mission 07 removes Iubenda, Google Analytics, Vercel Analytics and Vercel Speed Insights, and retires the availability indicator, status API, navbar polling and desktop tracker. A first-party `/privacy` draft replaces the hosted links and is wired to the contact consent label and footer. TypeScript, ESLint and the production build pass. Local QA confirms the retired requests are absent, console errors fall from four per run to zero and Best Practices reaches 100 on both profiles. Lighthouse performance movements are mixed and not attributable to the cleanup.

## Outstanding blockers

- **Privacy review required.** `/privacy` is a visibly marked draft. Publication needs legal review plus owner input on retention period, entity details, processor and cross-border position, cookie statement and contact address. The draft banner must not ship as final.
- **Owner dashboard and operator action.** Remove `NEXT_PUBLIC_IUBENDA_POLICY_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID` and `STATUS_API_SECRET` from Vercel, review Analytics/Speed Insights collection, remove any `POST /api/status` firewall rule, and confirm no desktop tracker still runs on any workstation. This host had no tracker process, scheduled task or startup entry.
- **Old status URLs** now return 404 by design; any surviving tracker client will log a failure until shutdown is confirmed.
- **Release security gate (WT-13).** GitHub's latest Production record still points to `02002c2`, whose lockfile predates the security patch. Effective production Next.js/Sharp runtime, installation and build inputs, the two transitive dependency findings, contact rate limiting and a patched rollback target remain unverified. No deployment or merge has occurred.
- **Evidence limits.** No real-browser interaction or automated contrast pass, no mocked or live Resend success test, no env-configured vendor request check and no production Lighthouse run. Iubenda/GA removal rests on code, lockfile and served-chunk scans.
- **Worker availability.** The Mission 07 cleanup specialist hit the provider usage limit after applying its changes; the orchestrator completed review and verification, and QA independently re-verified the result.

See the [roadmap](ROADMAP.md) and [decision log](DECISIONS.md).
