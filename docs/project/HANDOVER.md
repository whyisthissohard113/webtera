# Webtera handover

**Next proposed mission:** Mission 05, image pipeline security and API hardening. Start implementation after approval. Begin with WT-06 and WT-07 from [TASKS.md](TASKS.md).

1. Read [AGENTS.md](../../AGENTS.md), [project status](PROJECT-STATUS.md) and the [Mission 04 report](../reports/MISSION-04-BASELINE-SECURITY.md). Inspect the working tree and preserve other agents' edits.
2. Obtain sanitized Vercel build-log lines for installer, lockfile and Node/Next.js versions, plus confirmation of which runtime handles image optimisation and which Sharp version it uses. Escalate confirmed critical production exposure immediately for a patch decision. Keep credentials and environment values out of reports.
3. With approval, patch Next.js and verify Sharp is at least 0.35.5. Restrict SVG handling and remote hosts to the site's actual needs. Keep contact input handling, provider errors, status authentication and tracker logging changes reviewable separately.
4. Repeat build, lint, TypeScript, local browser checks and the fresh Lighthouse profiles. Use mocked mail delivery or a separately approved test endpoint. Document the remaining lint, browser, accessibility and tracker issues. Seek separate deployment approval.
5. Save evidence in `docs/reports/`, then update status, tasks, decisions as appropriate, and this handover.

The network-enabled local build passed using the npm compatibility restore. TypeScript passed. Lint reported five errors and seven warnings. Desktop and mobile Lighthouse medians are 66 and 48, with three runs per profile. The [original Lighthouse report](../../lighthouse-report.html) remains the historical comparison. The [Mission 01 audit](../reports/MISSION-01-AUDIT.md) and [Mission 02 report](../reports/MISSION-02-BASELINE.md) provide the prior evidence.

OpenCode listed none of the eight kit roles from this checkout. Check the intended Big Pickle session and register the existing roles through an approved configuration path. The repository rules and report destinations take precedence over legacy kit output paths. See WT-12.
