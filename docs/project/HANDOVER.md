# Webtera handover

**Next action:** review Mission 08 (WT-09) results, then decide the next performance slice and the dependency-approval question. Mission 08 is implemented locally on `optimization/webtera-performance` and is not deployed.

1. **Review Mission 08 evidence:** [MISSION-08-HERO-JAVASCRIPT.md](../reports/MISSION-08-HERO-JAVASCRIPT.md). Hero/LCP content now renders in initial HTML (no opacity gate / 0.5 s delay). Decorative overlays are deferred (idle/first-interaction). Local 3+3 Lighthouse medians: mobile LCP 5,497→1,296 ms (-76%), desktop 1,350→433 ms (-68%), CLS 0. TBT did **not** improve (mobile 3,083→3,249 ms, desktop 403→799 ms). QA passed and mocked Resend success delivery was verified.
2. **Decide next WT-09 step (TBT):** run a controlled 08C-on/off A/B with a main-thread trace, then target below-fold hydration/main-thread work (large client sections mount at load; GSAP/ScrollTrigger cost). Do not blindly lazy-load content/anchor sections. Preserve design, anchors, a11y and reduced motion.
3. **Dependency approval (WT-13/08D):** `three`/`@react-three/fiber`/`@react-three/drei` are unused in source but still installed (fflate advisory path); `source-map-js` 1.2.1 has a fix. Approve removal/bump explicitly before changing lockfiles; then clean install, audit, tsc, lint, build and visual-check TechStack3D/About.
4. **Mission 07 owner actions still open:** legal review of `src/app/privacy/page.tsx` (draft, do not publish as final), Vercel env/analytics/firewall cleanup (`NEXT_PUBLIC_IUBENDA_POLICY_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `STATUS_API_SECRET`, status rule), confirm no desktop tracker runs on any machine. `/api/status` returns 404 by design.
5. **WT-13 release gate:** sanitized Vercel runtime/installer evidence, dependency findings, contact rate limiting, preview smoke and a patched rollback target. Seek explicit deployment approval. No merge or deploy authorised.

Mission 05/07 hardening and cleanup remain intact. Mission 08 used small sequential subtasks with report checkpoints (Mission 07 usage-limit lesson applied). Keep worker scopes small.
