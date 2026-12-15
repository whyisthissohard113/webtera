# Webtera handover

**Next proposed mission:** Mission 11 — layout stability, accessibility and main-thread profiling. Start WT-15 on `optimization/webtera-performance` after the mission scope is approved.

1. Read [AGENTS.md](../../AGENTS.md), [project status](PROJECT-STATUS.md), [task states](TASKS.md) and the [Mission 10 closeout](../reports/MISSION-10-ASSET-DEPENDENCY-OPTIMISATION.md). Mission 10's completed dependency, asset and Fetch changes are already on the branch.
2. Use the recovered 10D trace and the independent 10F reproduction for `section#process` CLS 0.2223. Capture Chrome Performance timing, prior/current section geometry, ScrollTrigger updates, font readiness and overflow. Determine the trigger before making a narrow change. Check mobile overlay Escape and visible focus, motion-preference switching and the Posts link with no DEV feed. Re-check contrast during reveal and after settling with keyboard and assistive technology.
3. Profile controlled desktop/mobile startup. Prior traces identify React/App Router, GSAP/ScrollTrigger and style/layout as the dominant costs. Compare equivalent production builds with paired/interleaved runs and keep deterministic transfer separate from variable timing.
4. Keep Resend, form consent, local image restrictions and analytics retirement intact. Test delivery with mocks. Obtain owner/legal review before publishing the `/privacy` draft. Confirm Vercel runtime, installer, contact rate limits and patched rollback before any release. Retire old dashboard flags and tracker config with owner approval.
5. Record exact tests, unresolved findings and evidence limits. Update status and tasks, then commit and push only approved mission files to the optimisation branch per AGENTS.md.

Mission 10F confirmed standard install, build, TypeScript, lint, mock delivery and Fetch feedback. The new production audit reports zero findings. Seven development advisories need separate triage. The closeout records the recovered Lighthouse provenance discrepancies and the new comparison.
