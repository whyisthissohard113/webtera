# Webtera handover

**Next proposed mission:** Mission 04, baseline completion and deployment security verification. Start after user approval. Review WT-02, WT-03, WT-04 and WT-06 in [TASKS.md](TASKS.md).

1. Read [AGENTS.md](../../AGENTS.md), [project status](PROJECT-STATUS.md), and the [baseline report](../reports/MISSION-02-BASELINE.md). Inspect the working tree and preserve other agents' edits.
2. Confirm production build inputs and deployed Next.js and Sharp versions from available deployment evidence. Record versions and runtime only. If production exposure is confirmed, surface it promptly for a patch decision.
3. Obtain production build output from an approved environment. Run fresh mobile and desktop Lighthouse and interactive QA with available tooling. Use mocked form delivery or a separately approved test endpoint.
4. Save evidence and blockers to `docs/reports/`, then update status, tasks and this handover.

The last build attempt failed before compilation because `next` was missing. Both PageSpeed Insights calls returned HTTP 429. The original desktop report is preserved at [lighthouse-report.html](../../lighthouse-report.html). [Mission 01](../reports/MISSION-01-AUDIT.md) contains the architecture and risk review.

The OpenCode definitions remain in the companion kit. Big Pickle can read and write this shared record when working from the same repository checkout. Active OpenCode registration and Big Pickle's access were not verified in Mission 03.
