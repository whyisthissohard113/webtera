# Mission 08 — Hero paint and startup JavaScript (WT-09)

9 December 2026 · `whyisthissohard113/webtera` · `optimization/webtera-performance` · starting revision `1a3bb72` · task **WT-09** (hero paint and startup-JavaScript portion). No deployment, no merge, no Vercel dashboard changes.

**Outcome.** The hero/LCP content now paints in the initial server HTML instead of waiting for client hydration and a 0.5 s GSAP reveal. Decorative overlays (noise, spotlight, particles, floating shapes) are deferred behind a client-only idle/first-interaction gate so they no longer compete with startup render/hydration. Equivalent local Lighthouse runs show a large LCP improvement (mobile median 5,497 ms → 1,296 ms, desktop 1,350 ms → 433 ms) with CLS 0. TBT did not improve (mobile flat/+5%, desktop worse), so startup main-thread work remains an open optimisation problem. No dependency/lockfile changes were made.

## Scope / guardrails

- Preserved: branding, layout, copy, CTA links, anchors, section structure, Mission 05 security hardening, Mission 07 integration cleanup, privacy-notice publication gate, reduced-motion behaviour.
- Not in scope / not done: dependency removals or lockfile updates (approval required), Vercel dashboard, production deploy, merge to master, WT-13 release gate.

## Delegation record (actual)

| Stage | Agent | Result |
|---|---|---|
| 08A baseline audit + 3+3 Lighthouse | `01-website-auditor` | Complete. Saved `docs/reports/MISSION-08-BASELINE.md` after A1 (static audit) then appended A2 (baseline runs) — checkpointed for usage-limit resilience. |
| 08B hero visibility | `03-performance-engineer` | Complete. `Hero.tsx` only; build/typecheck/lint/served-HTML evidence recorded in baseline report. |
| 08C startup JS (task 1) | `03-performance-engineer` | Complete. Deferred decorative overlays; build/typecheck/lint/served-HTML evidence recorded in baseline report. |
| 08D dependency review | Orchestrator (read-only) | Complete. No code/lockfile changes. Findings recorded below; approval requested. |
| 08E QA + mocked contact | `06-qa-engineer` | Complete. `docs/reports/MISSION-08-QA.md`. |
| 08E after 3+3 Lighthouse | `01-website-auditor` | Complete. Appended to `docs/reports/MISSION-08-BASELINE.md`. |

No workers edited overlapping source files concurrently. Mission 07's usage-limit lesson was applied: small sequential subtasks with report checkpoints.

## Changes

| File | Change |
|---|---|
| `src/components/Hero.tsx` | Removed the initial opacity gate (`style={{opacity:0}}`), pre-paint `gsap.set` hides, and 0.5 s reveal delays for both desktop and mobile/reduced-motion paths. Hero h1/paragraph/buttons/stats are now visible in initial HTML. Desktop-only parallax/glow/orb motion remains progressive enhancement, guarded by runtime `matchMedia` so SSR-default state cannot animate a mobile/reduced-motion viewport. ScrollTrigger parallax starts at identity (progress 0). No copy/layout/anchor/CTA changes. |
| `src/components/DeferredEffects.tsx` | **New.** Client wrapper that mounts decorative effects only after `requestIdleCallback` (1500 ms timeout) or first `pointermove`/`scroll`/`touchstart` (fallback `setTimeout` 1500 ms). Loads `NoiseOverlay`, `MouseParticles`, `MouseSpotlight`, `FloatingElements` via `dynamic(..., { ssr:false, loading:null })` inside the wrapper (Next 16 forbids `ssr:false` in Server Components). |
| `src/app/page.tsx` | Replaced eager decorative imports/usages with `<DeferredBackgroundEffects />` and `<DeferredFloatingElements />` (kept in the same DOM positions). Content sections, anchors and SSR markup unchanged. |
| `src/components/MouseSpotlight.tsx` | Removed eager `requestAnimationFrame` loop at mount; the gradient-update loop starts on first mouse movement. |

## Before / after measurement (local production, Lighthouse 13.6.0, headless Chrome, 3 runs/profile)

Same method as baseline: `npm run build` → `next start -p 32128` (before) / `32124` (after) → 3 mobile + 3 desktop runs, `--only-categories=performance,accessibility,best-practices,seo`. Public `robots.txt`/`sitemap*.xml` restored after each build.

| Metric (median) | Mobile before | Mobile after | Delta | Desktop before | Desktop after | Delta |
|---|---:|---:|---:|---:|---:|---:|
| Performance | 48 | 67 | +19 | 75 | 69 | -6 |
| Accessibility | 96 | 96 | 0 | 96 | 96 | 0 |
| Best Practices | 100 | 100 | 0 | 100 | 100 | 0 |
| SEO | 100 | 100 | 0 | 100 | 100 | 0 |
| FCP | 1,513 ms | 1,296 ms | -217 ms | 439 ms | 433 ms | -6 ms |
| LCP | 5,497 ms | 1,296 ms | **-4,201 ms (-76.4%)** | 1,350 ms | 433 ms | **-917 ms (-67.9%)** |
| TBT | 3,083 ms | 3,249 ms | +166 ms (+5.4%) | 403 ms | 799 ms | +396 ms (+98.3%) |
| CLS | 0 | 0 | 0 | 0 | 0 | 0 |
| Speed Index | 4,596 ms | 4,689 ms | +93 ms | 2,004 ms | 2,051 ms | +47 ms |
| Transfer | 389,207 B | 393,184 B | +3,977 B | 389,207 B | 393,184 B | +3,977 B |
| Long tasks | 20 | 20 | 0 | 7 | 9 | +2 |

**Attribution (evidence-based):**
- **LCP improvement is attributable to 08B.** Served HTML now contains the hero h1/paragraph with no opacity gate (0 true `opacity:0` occurrences). LCP element is the same hero paragraph on every run; LCP == FCP on every after run. Render delay collapsed from the multi-second baseline.
- **TBT did not improve and cannot be credited to 08C.** Mobile is within run variance (after runs 1,863/3,364/3,249 ms); desktop regressed. The idle/timeout deferral may move decorative work into the Lighthouse TBT measurement window; a controlled 08C-on/off A/B with a main-thread trace is needed before claiming a TBT win.
- **CLS remained 0** (no layout-shift regression).

## Validation

- `npx tsc --noEmit` exit 0.
- `npm run lint` exit 0 (3 pre-existing warnings: `FullScreenSection.tsx` unused `tiltX`, `PostCard.tsx` effect-deps, `TechStack3D.tsx` unused arg; none in changed files).
- `npm run build` exit 0 (Next 16.5.0 Turbopack). Routes: `/`, `/_not-found`, `/api/contact`, `/icon.svg`, `/privacy`. `.next/static`: 28 JS / 1,027,994 B, 1 CSS / 85,034 B.
- QA (local prod): `/` and `/privacy` 200; `/api/status` 404; hero/anchors present; no banned tracker strings in served HTML or 28 built client chunks; security headers present and `x-powered-by` absent; contact contract 400/400/500-generic/413.
- **Mocked Resend success (Mission 07 gap closed):** temp harness imported the real `src/app/api/contact/route.ts` with mocked `fetch` and in-process test env only; asserted 200 `{success:true}`, POST to Resend, HTML escaping of `<script>` payload, no secret leak. `HARNESS_PASS=true`.
- Public files restored to canonical hashes after builds.

## Dependency review (08D, no changes applied)

- `three` / `@react-three/fiber` / `@react-three/drei`: **not imported anywhere in `src/`**. `TechStack3D.tsx` is GSAP+DOM only. Removing the three direct packages would remove the unused graph and the `fflate` advisory path — but this changes `package.json` and both lockfiles and needs explicit approval plus a clean install/build/visual check.
- `source-map-js@1.2.1` (high, fix available 1.2.2) is reachable via `next/postcss` (and dev tooling). `fflate` moderate findings remain in the unused drei graph. `npm audit --omit=dev --json` was recorded before changes (1 high, 1 moderate, 0 critical). No dependency was modified.

## Outstanding blockers / next action

1. **Owner approval needed for dependency changes (WT-13):** approve removing unused `three`/`@react-three/*` and/or bumping `source-map-js` to 1.2.2; then run clean install, audit, tsc, lint, build and About/TechStack3D visual check. Do not deploy.
2. **TBT/main-thread still high:** hero LCP is fixed but long tasks remain (20 mobile / 9 desktop). Next safe targets: audit below-fold client hydration (SkillsShowcase/Process/ReadyToStart/Footer/Contact all mount at load), reduce GSAP/ScrollTrigger main-thread cost, and re-run a controlled A/B. Do not blindly lazy-load content/anchor sections.
3. **Privacy publication gate (Mission 07):** `/privacy` is still a draft pending legal review; do not ship as final.
4. **WT-13 release gate:** Vercel runtime/installer evidence, dependency findings, contact rate limiting, patched rollback target, and explicit deployment approval remain outstanding.
5. **Evidence limits:** no real-browser interactive/keyboard/reduced-motion/contrast pass; no live email send; Lighthouse is local loopback simulation (mobile CPU warning on 1 run).

## Evidence

- `docs/reports/MISSION-08-BASELINE.md` (A1 static audit, A2 baseline, 08B/08C notes, 08E after measurement)
- `docs/reports/MISSION-08-QA.md` (QA + mocked delivery)
- Temp artifacts (not committed): `C:\Users\damia\AppData\Local\Temp\opencode\mission08-baseline\`, `mission08-after\`, `mission08-qa\`
