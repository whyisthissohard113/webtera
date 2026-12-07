# Webtera handover

**Next proposed mission:** Mission 07, first-party privacy, telemetry cleanup and availability retirement. Start WT-08 and WT-14 in [TASKS.md](TASKS.md) after implementation approval. Continue the security release gate under WT-13 separately.

1. Read [AGENTS.md](../../AGENTS.md), [project status](PROJECT-STATUS.md), and the [Mission 06 report](../reports/MISSION-06-AGENT-RELEASE-READINESS.md). Select Big Pickle and use `00-orchestrator` to delegate approved cleanup to `02-cleanup-engineer`.
2. Prepare the first-party privacy notice and verify both links and contact acknowledgement. Obtain legal review before publication, then remove approved vendor tracking and verify before/after requests.
3. Coordinate desktop tracker shutdown with the owner, retire availability UI and status routes, and verify no heartbeat or polling remains. Preserve unrelated navigation and Resend.
4. Obtain sanitized Vercel build and image-runtime evidence for the security release. Review in-scope dependency fixes, contact POST rate limiting, the preview smoke and a patched rollback target. Seek separate deployment approval.
5. Save evidence in `docs/reports/`, then update status, tasks, decisions and this handover.

Mission 05 passed normal npm install, production-mode build, TypeScript, ESLint and 40 mocked cases. GitHub now reports successful Vercel previews for `480c41f` and `e0a2a66`. The latest listed Production deployment points to `02002c2`. The [current review](../reports/MISSION-06-AGENT-RELEASE-READINESS.md) lists the exact evidence needed from the owner.

OpenCode 2.4.5 listed all eight project agents. The archived Big Pickle session invoked the auditor and returned a structured read-only handover. The owner confirmed the availability feature should be retired in Mission 07.
