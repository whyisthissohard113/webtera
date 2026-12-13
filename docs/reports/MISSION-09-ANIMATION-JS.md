# Mission 09 - Animation/JS idle work (WT-09 continuation)

**Date:** 2026-12-09 (local session)
**Mode:** Implementation (no deploy, no commit/push, no install/lockfile changes)
**Branch/HEAD:** `optimization/webtera-performance` @ `9299bed` (per mission; verify actual HEAD in commands)
**Scope (09B only):** continuous/idle animation work in `src/components/SmoothScroll.tsx`, `src/components/MouseSpotlight.tsx`, `src/components/MouseParticles.tsx`, `src/components/FloatingElements.tsx`, `src/components/NoiseOverlay.tsx` (expected no change).
**Out of scope:** Hero.tsx, DeferredEffects.tsx, page.tsx, layout, GSAP/ScrollTrigger audit below fold (09C/09D), dependencies (09E), Lighthouse re-measurement (09F).

## Guardrails
- Preserve Mission 05 security, Mission 07 cleanup, Mission 08 hero visibility fix.
- No dependency/lockfile/package.json changes. No deploy/commit/push.
- Preserve visual identity/layout/anchors/SEO; progressive enhancement only.
- Respect `prefers-reduced-motion: reduce`; no continuous decorative rAF loops when reduced motion.
- Gate pointer effects to fine-pointer/hover-capable devices.

## Intended changes (checkpoint before edits)
1. **SmoothScroll.tsx** - pause Lenis rAF loop on `document.visibilitychange` when hidden; resume when visible. Skip Lenis initialization when `prefers-reduced-motion: reduce` (avoids continuous loop; native scroll remains). Cleanup listeners/rAF/Lenis on unmount.
2. **MouseSpotlight.tsx** - start only on `(pointer: fine) and (hover: hover)` and not reduced-motion; pause/resume rAF on visibility; remove listeners/cancel rAF on unmount. No layout/style changes.
3. **MouseParticles.tsx** - start only on `(pointer: fine) and (hover: hover)` and not reduced-motion; ignore/pause on hidden; clean up listeners/timeouts/GSAP tweens on unmount; avoid work on touch-only devices.
4. **FloatingElements.tsx** - pause GSAP tweens on hidden and when offscreen (IntersectionObserver); resume when visible+onscreen; for reduced-motion render static decorative state (no infinite tweens/rAF-driven animation). Full cleanup (observers/listeners/ctx revert).
5. **NoiseOverlay.tsx** - no change expected (static SVG/CSS, no JS animation).

## Verification plan
- After each file change: `npx tsc --noEmit` and `npm run lint` (record pre-existing warnings separately).
- At least once: `npm run build` with public robots/sitemap backup+restore+hash verify.
- If feasible: `next start` on free port, confirm `/` and `/privacy` 200, hero text present with no opacity gate, anchors `#about #process #services #contact` present, no console errors.

## Change log

### 09B implementation (this session)

**Actual HEAD at start:** `9299bed0af4be3b8ff39a986807e0a6a505c566e` (`git status`: clean except pre-existing untracked `docs/reports/MISSION-09-BASELINE-PROFILE.md`).
**Worktree at end:** modified only the 4 scoped component files + this report; no other source files changed.

#### Changes (verified one-by-one)

1. **`src/components/SmoothScroll.tsx`** (idle loop pause)
   - Added `prefers-reduced-motion: reduce` guard: when reduced motion is active, Lenis is not initialized and no rAF loop runs (native scroll preserved).
   - Added `visibilitychange` handling: cancels rAF when `document.hidden`/visibility is `hidden`; restarts when visible.
   - Added explicit `running` flag + `cancelRaf()`/`startRaf()` to avoid duplicate loops and to ensure the loop only reschedules while active.
   - Cleanup: removes `visibilitychange` listener, cancels rAF, destroys Lenis, clears ref.
   - Visual/behavior intent preserved: same Lenis config (duration/easing/wheel/touch) when motion is allowed.
   - Verification: `npx tsc --noEmit` exit 0; `npm run lint` exit 0 (3 pre-existing warnings only: FullScreenSection tiltX, PostCard effect-deps, TechStack3D unused arg).

2. **`src/components/MouseSpotlight.tsx`** (pointer gate + visibility pause)
   - Gated startup to `(pointer: fine) and (hover: hover)` and `prefers-reduced-motion: reduce == false`; returns early on touch-only/coarse pointer or reduced motion (no mousemove listener, no rAF).
   - Kept existing behavior: rAF loop starts only on first mousemove (no idle startup loop).
   - Added `visibilitychange` pause/resume: stops rAF when hidden; resumes on visible only if a pointer position was already captured.
   - Cleanup: removes mousemove + visibility listeners, cancels rAF.
   - Kept same DOM/style (`hidden md:block`, same gradient/radius/alpha, same throttle 32ms).
   - Verification: `npx tsc --noEmit` exit 0; `npm run lint` exit 0 (same 3 pre-existing warnings).

3. **`src/components/MouseParticles.tsx`** (pointer/reduced-motion gate + cleanup)
   - Gated effect to `(pointer: fine) and (hover: hover)` and not reduced-motion via matchMedia; listens for media-query changes (addEventListener/removeEventListener with addListener/removeListener fallback).
   - When disabled/reduced-motion/touch-only: clears particles/animated state and renders `null` (no listeners/timeouts/GSAP work).
   - Mousemove handler ignores events while `document.visibilityState === 'hidden'`; visibilitychange clears particles when hidden (pauses work).
   - Cleanup hardening: clears fade timeout on effect cleanup/unmount; kills GSAP tweens for removed/unmounted particle elements; removes listeners on cleanup. Fixed a lint warning by copying ref values (`particleRefs.current`, `animatedParticles.current`) into local variables for unmount cleanup.
   - Preserved visual identity: same snippets, same max 6 particles, same spawn throttle/randomness, same opacity/scale animation values, same `hidden md:block` styling.
   - Verification: `npx tsc --noEmit` exit 0; `npm run lint` exit 0 after fix (same 3 pre-existing warnings; MouseParticles ref warning resolved).

4. **`src/components/FloatingElements.tsx`** (visibility/offscreen pause + reduced-motion static)
   - Added `prefers-reduced-motion` detection (matchMedia with change listener). For reduced motion: sets static positions/opacity only (no infinite GSAP tweens, no continuous animation). Decorative elements remain visible.
   - For animated mode: keeps existing GSAP context/tweens/keyframes/durations/positions/opacity intent.
   - Added pause/resume: on `visibilitychange` hidden pauses GSAP context; on visible resumes only when container is onscreen.
   - Added `IntersectionObserver` (threshold 0) to pause when the decorative container is offscreen and resume when onscreen (also checks viewport rect). Initial `updatePlayback()` applies paused state if hidden/offscreen at mount.
   - Cleanup: removes visibility listener, disconnects observer, `ctx.revert()` (reverts tweens/sets).
   - Kept same DOM structure/classes/styles and mounted SSR placeholder behavior.
   - Verification: `npx tsc --noEmit` exit 0; `npm run lint` exit 0 (same 3 pre-existing warnings).

5. **`src/components/NoiseOverlay.tsx`**
   - No change. Static SVG/CSS overlay, no JS animation/listeners/rAF.

#### Build / runtime evidence

- Public file backup (before build): `C:\Users\damia\AppData\Local\Temp\opencode\webtera-m09b-public-backup\`
  - `public/robots.txt=71864874EFEDCAF0E2439DA459ED8BE1F09C7C9068221F0A4C610E1DE823835F`
  - `public/sitemap.xml=FB5726B8E117631D03CE309494576F4D92855C947C4F0523538B4276F5840207`
  - `public/sitemap-0.xml=6317C8FF32E0235354AFD3E6B6AE724F80F59C6A9EEFC4CA0FE20F5816A8045C`
- `npm run build` (Next.js 16.5.0 Turbopack): **exit 0**. Compiled successfully; TypeScript finished; static pages generated (7/7). Routes: `/`, `/_not-found`, `/api/contact`, `/icon.svg`, `/privacy`. Postbuild `next-sitemap` rewrote public sitemap files as expected.
- Public files restored after build and hash-verified: all three match canonical hashes above.
- Runtime smoke (`next start -p 33156`, local prod): `GET /` = 200; `GET /privacy` = 200; home HTML contains anchors `id="about"`, `id="process"`, `id="services"`, `id="contact"` = true; no `style="opacity:0"` match in served HTML. Hero h1 text confirmed in source as "Crafting efficient, scalable solutions in software & web." (Mission 08 visibility fix intact; my initial grep used wrong string). Server stopped after check.

#### Pre-existing lint warnings (not introduced by 09B)
- `src/components/FullScreenSection.tsx` unused `tiltX`
- `src/components/PostCard.tsx` react-hooks/exhaustive-deps warning
- `src/components/TechStack3D.tsx` unused `context`

#### Evidence limitations / not verified
- No Lighthouse/trace/FPS/TBT re-measurement (out of scope; 09F). No claim of FPS/TBT improvement.
- No real-browser interactive check for: actual visibility-tab pause/resume behavior, reduced-motion runtime behavior, touch-device pointer gating, or IntersectionObserver pause while offscreen. Code paths were implemented and type/lint/build/smoke passed.
- `next start` emitted an earlier EADDRINUSE on port 32155 during a rerun attempt (stale/parallel local process on that port); reran on free port 33156 successfully.
- Did not run a full console-error browser capture; only HTTP status/HTML checks were performed.

#### Risks / follow-ups
- **SmoothScroll reduced-motion:** now skips Lenis entirely when `prefers-reduced-motion: reduce` is set at mount. This removes smooth-scroll inertia for those users (acceptable/recommended for reduced motion) but also means no Lenis behavior. If product wants reduced-motion but still non-animated smooth anchor scrolling, that would need a different design decision.
- **MouseParticles media-query change:** when device capability/media query changes to disabled, particles are cleared (safe). Enabling after mount works because state/effects re-run; but this is an edge case.
- **FloatingElements offscreen pause:** uses IntersectionObserver + rect check; when paused offscreen, tweens resume from paused state (GSAP context.resume) which preserves position continuity. Visual parity expected but not pixel-verified.
- **No 09C/09D:** main-thread/TBT sources identified in 09A (large JS eval + style/layout) remain unaddressed.
## Stage 09C (GSAP/ScrollTrigger audit + targeted fixes)

**Date:** 2026-12-09 (local session)
**Mode:** Implementation/audit (no deploy, no commit/push, no install/lockfile changes)
**Base:** 09B accepted; kept 09B changes intact. Did not edit 09B files.

### Audit findings (evidence-driven)

- **Contact.tsx was the clearest main-thread risk (high confidence):** it called `ScrollTrigger.refresh()` multiple times on mount/load/resize (2x in `refreshAfterLoad`, plus `refreshScrollTrigger()` on mount, plus resize handler did `refreshScrollTrigger()` + direct `scrollTrigger.refresh()/update()`, plus load handler did `ScrollTrigger.refresh()` + direct `scrollTrigger.refresh()/update()`). It also attached image load/error listeners without cleanup and performed repeated refresh work. This is consistent with 09A's high style/layout + script cost.
- **AnimatedOrb.tsx:** infinite decorative tweens (core glow, rings, orbit) and a global `mousemove` parallax handler ran regardless of reduced-motion/visibility/offscreen. Hero uses AnimatedOrb dynamically (desktop) so this can contribute startup/idle work after hero mounts.
- **Other components audited:** SkillsShowcase, About, Process, ReadyToStart, TechStack3D, FullScreenSection, ScrollingBackgroundText, Button, StunningLoader, CodeRain, Hero. Most use `ctx.revert()` (good). Some have global mousemove/resize listeners or infinite decorative tweens but lower confidence/risk for startup TBT than Contact's repeated refreshes; I avoided broad rewrites.
- **Layout-property animations:** no obvious width/height/top/left/margin tween hotspots found in audited GSAP code (mostly transform/opacity/background-position). No safe transform/opacity conversion was necessary.

### Changes made (small, verified)

1. **`src/components/Contact.tsx`**
   - **Lines ~86-420 (effect):** consolidated ScrollTrigger refresh logic into a single coalesced `scheduleRefresh()` (`requestAnimationFrame` guard) used for initial layout settle and load. Removed duplicate/multiple `ScrollTrigger.refresh()` + per-trigger `refresh()/update()` calls (previously 6 refresh calls across mount/load/resize/image-load paths). Removed image load/error listener attachment loop.
   - **Resize:** debounced (150ms timeout) and coalesced to one refresh; avoids stacking refresh work during resize.
   - **Cleanup:** removes resize/load/visibility listeners, disconnects IntersectionObserver, clears pending RAF/timeout, kills ScrollTrigger instance, then `ctx.revert()`.
   - **Decorative infinite tweens (dots/glows/background blobs/border gradient):** gated by `prefers-reduced-motion: reduce` (skip creating them). When allowed, they are tracked and paused/resumed only via `tween.pause()/resume()` when document hidden or section offscreen (IntersectionObserver + rect check). This does **not** pause the content ScrollTrigger/scrub animation.
   - **Why equivalent/safe:** visual animation values unchanged; only scheduling/duplication and offscreen-hidden runtime were reduced. Content remains visible (initial state still set; ScrollTrigger still active).

2. **`src/components/AnimatedOrb.tsx`**
   - **Lines ~89-260 (effect):** added `prefers-reduced-motion` guard (skip infinite decorative tweens) and `pointer: fine + hover: hover` guard for mouse-parallax listener (touch-only devices no longer attach global mousemove). 
   - Added visibility/offscreen pause via `visibilitychange` + `IntersectionObserver` (`ctx.pause()/ctx.resume()`), with cleanup disconnect/remove/cancel RAF.
   - Kept existing animation values, theme interaction, hover/press behavior, and visual structure.
   - **Why safe:** decorative-only; does not affect hero text/content visibility (Mission 08). Reduced-motion users get static orb (no continuous animation) which is consistent with policy.

### Considered but rejected (risk/insufficient evidence)

- **Rewriting SkillsShowcase/ReadyToStart particle systems to canvas or removing them:** high visual/behavior risk and larger diff; 09A did not isolate them as the top startup source. Left for 09D/trace-driven follow-up.
- **Pausing ScrollTrigger scrub animations globally on offscreen for content sections:** risky for reveal/position correctness and could cause visible jumps; only paused decorative infinite tweens in Contact/AnimatedOrb.
- **Mass refactor of all components to shared animation utility/hooks:** violates small-diff/no-rewrite guidance.
- **Changing Hero animation logic:** out of scope except non-regressive safety; no hero edits made.
- **Disabling Lenis/GSAP globally or removing ScrollTrigger:** would change feel/behavior and contradict mission.
- **AnimatedOrb particle system rewrite (many tweens):** kept as-is; added pause/reduced-motion gates around container/context. Deeper rewrite deferred pending measurement.

### Verification (exact)

- After Contact edit: `npx tsc --noEmit` exit 0; `npm run lint` exit 0 (3 pre-existing warnings only: FullScreenSection unused `tiltX`, PostCard effect-deps, TechStack3D unused `context`).
- After AnimatedOrb edit: `npx tsc --noEmit` exit 0; `npm run lint` exit 0 (same 3 pre-existing warnings).
- Build: public files backed up to `C:\Users\damia\AppData\Local\Temp\opencode\webtera-m09c-public-backup\` with hashes:
  - `public/robots.txt=71864874EFEDCAF0E2439DA459ED8BE1F09C7C9068221F0A4C610E1DE823835F`
  - `public/sitemap.xml=FB5726B8E117631D03CE309494576F4D92855C947C4F0523538B4276F5840207`
  - `public/sitemap-0.xml=6317C8FF32E0235354AFD3E6B6AE724F80F59C6A9EEFC4CA0FE20F5816A8045C`
- `npm run build` (Next.js 16.5.0 Turbopack) **exit 0**. Routes: `/`, `/_not-found`, `/api/contact`, `/icon.svg`, `/privacy`. Postbuild next-sitemap ran.
- Public files restored and hash-verified (all match).
- Runtime smoke (`next start -p 33157`): `GET /` 200; `GET /privacy` 200; hero h1 present (`Crafting efficient,` true), hero paragraph present (`We are Webtera` true), no `style="opacity:0"` match; anchors `#about #process #services #contact` present; contact form fields present (`name`, `email`, `message`, `privacy`). Server stopped after check.

### Could not verify / limitations

- No Lighthouse/trace/FPS/TBT re-measurement (09F). No performance win claimed.
- No real-browser interactive check for Contact scroll animation correctness after refresh consolidation, offscreen pause behavior, or reduced-motion runtime.
- No headless console-error capture; only HTTP/HTML smoke.
- Contact section's ScrollTrigger is created once but the effect depends on `isMobile` (existing pattern); rebuilds trigger on breakpoint changes. I did not change this because it affects layout behavior.

### Risks / blockers / next action

- **Risk:** Contact refresh consolidation removes image-load-driven refreshes; if layout shifts after late-loading images affect Contact trigger positions, a single load/initial refresh may be insufficient. Mitigation: kept load + initial coalesced refresh; ScrollTrigger also performs its own refresh on resize. Validate on real browser.
- **Risk:** Pausing decorative tweens when offscreen is safe visually, but `ctx.pause()` in Contact pauses tweens in context (including scroll-driven tweens managed there) only while section is out of viewport; when back in viewport they resume. This is intended for offscreen cost reduction but should be sanity-checked.
- **Next action (09D/09F):** run a same-bundler Lighthouse/trace before/after on this state, focusing on Contact/AnimatedOrb contribution and remaining long tasks from large JS chunks (`06u3fo34cc4ga.js`, `0icdx8t35pcf8.js`) and style/layout. Consider below-fold hydration splitting only with anchor/SEO safeguards.
## Stage 09C follow-up — GSAP context pause bug (runtime regression fix)

**Found during orchestrator review (post-09C):** `gsap.Context` (gsap@3.13.0) has no runtime `pause()`/`resume()` methods (`ctx.getTweens()` exists; `pause/resume` are Tween/Timeline methods). 09B/09C used `ctx.pause()/ctx.resume()` in:
- `src/components/FloatingElements.tsx` (`updatePlayback`) — would throw on normal-motion mount (homepage).
- `src/components/AnimatedOrb.tsx` (`updatePlayback`) — same runtime TypeError, and `updatePlayback()` was also invoked inside the `gsap.context(...)` callback before `const ctx` was assigned (TDZ `ReferenceError`).

TS/lint did not catch it because GSAP `Context` typing includes an index signature; prior HTTP smoke did not execute page JS.

**Fix (minimal):**
- `FloatingElements.tsx`: replaced `ctx.pause()/resume()` with per-tween control via `ctx.getTweens().forEach(t => t.pause()/resume())`.
- `AnimatedOrb.tsx`: same per-tween control; moved initial `updatePlayback()` to after `const ctx = gsap.context(...)` completed (post-assignment) so it cannot touch `ctx` before initialization.
- `Contact.tsx`: audited — no `ctx.pause()/resume()`; it already pauses/resumes tracked decorative tweens individually. No change.

**Verification (JS executed):**
- `npx tsc --noEmit` exit 0.
- `npm run lint` exit 0 (same 3 pre-existing warnings: FullScreenSection `tiltX`, PostCard effect-deps, TechStack3D unused `context`).
- `npm run build` exit 0 (Next 16.5.0 Turbopack). Public `robots.txt/sitemap.xml/sitemap-0.xml` backup/restore hashes verified (`790690E2...`, `FB5726B8...`, `85CDF585...`).
- Prod server `next start -p 33158` + Lighthouse 13.6.0 mobile audit (JS executed): `errors-in-console` items count = 0 (no console/runtime error captured by Lighthouse). Perf 68 / TBT 3441 ms / LCP 973 ms / CLS 0 (single run, not a median claim).

**Remaining risk:** Lighthouse audit exercises normal mount path; reduced-motion and hidden-tab/offscreen pause branches were not interactively exercised in a real browser. 09F should include manual/trace sanity for visibility/offscreen/reduced-motion.
