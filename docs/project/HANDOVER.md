# Webtera handover

**Next proposed mission:** Mission 06, OpenCode registration and security release readiness. Begin with WT-12 and WT-13 in [TASKS.md](TASKS.md).

1. Read [AGENTS.md](../../AGENTS.md), [project status](PROJECT-STATUS.md), and the [Mission 05 report](../reports/MISSION-05-SECURITY-PATCH.md). Review the local framework and API changes as separate groups.
2. Register the eight existing roles in the intended OpenCode session and verify that Big Pickle can delegate and follow repository reporting rules. Reuse the companion definitions.
3. Obtain sanitized Vercel installer, Node, Next.js and Sharp evidence. Review the remaining transitive advisories, contact POST rate limiting and native tracker compatibility. Keep secrets out of reports.
4. Seek approval for the security release. Verify an approved preview build, mocked email delivery and legitimate status behaviour before deployment. Obtain a separate decision on integration cleanup and legal review.
5. Save evidence in `docs/reports/`, then update status, tasks, decisions and this handover.

Mission 05 passed normal npm install, production-mode build, TypeScript, ESLint and 40 mocked cases. Its loopback evidence is separate from the [Mission 04 public baseline](../reports/MISSION-04-BASELINE-SECURITY.md) and the [original Lighthouse report](../../lighthouse-report.html).

OpenCode listed none of the eight kit roles from this checkout in Mission 04. Repository rules and report destinations take precedence over legacy kit output paths. Defer Iubenda and telemetry removal until security release review and approval of the privacy replacement.
