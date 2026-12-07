# Webtera decisions

| Date | Decision | Rationale |
|---|---|---|
| 2026-12-07 | The repository owns shared mission state and handovers in `docs/project/`. Detailed reports belong in `docs/reports/`. | Agents can resume from the same files without transferring reports in chat. |
| 2026-12-07 | Preserve the companion kit and its legacy records. Repository `AGENTS.md` defines current reporting paths for this checkout. | Existing OpenCode roles remain available, and agents have one authoritative reporting location. |
| 2026-12-07 | Preserve the original Lighthouse HTML and separate saved figures from fresh measurements. | The historical report is reproducible evidence. Missing metrics stay marked unavailable. |
| 2026-12-07 | Keep Mission 02 incomplete until build and fresh browser evidence exists. Verify the potentially critical deployed image-pipeline issue promptly. | Prevent unsupported baseline claims while routing confirmed security exposure for approval. |
| 2026-12-07 | Require explicit approval for commits, pushes and deployments. Keep live form submissions subject to approval. | Mission 03 authorises documentation work and retains the existing change controls. |
| 2026-12-07 | Treat the approved npm legacy-peer install as a local compatibility baseline. Keep both tracked lockfiles intact until production provenance is verified. | Standard npm restore failed on the Lottie peer range. The actual Vercel installer remains unknown. |
| 2026-12-07 | Use the three fresh Lighthouse CLI runs per profile for future like-for-like checks. Store historical desktop results separately. | Chrome, host and throttling differ from the saved report. |
| 2026-12-07 | Keep the image pipeline patch separate from baseline verification and deployment. | Locked and local versions are affected-range evidence. The effective production runtime still needs confirmation. |
| 2026-12-07 | Pin Next.js and its ESLint config to 16.5.0, remove the unused incompatible Lottie player, and retain both updated lockfiles. | The project can install with normal npm peer resolution. Vercel's effective installer remains unverified. |
| 2026-12-07 | Apply the separately approved Axios and cross-spawn fixes within their existing dependency ranges. | The audit flagged high Axios findings and a critical Windows cross-spawn finding. The remaining transitive findings need separate review. |
| 2026-12-07 | Keep presence process-local and defer production contact rate-limit configuration to release review. | Request limits and authentication are enforced locally. Volume controls need platform evidence and approval. |
