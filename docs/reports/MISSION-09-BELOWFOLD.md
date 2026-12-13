# Mission 09D — Below-fold hydration / startup work (WT-09 continuation)

**Date:** 2026-12-10 (local session)
**Mode:** Implementation + local measurement. Local only: no deploy, no commit, no push, no dependency/lockfile/package.json changes.
**Branch/HEAD:** `optimization/webtera-performance` @ `9299bed`, on top of the accepted-but-uncommitted 09B/09C working-tree changes. Next.js `16.5.0` (Turbopack build), React `19.2.0`, GSAP `3.13`, Lenis `1.3`.
**Framework/version check:** `package.json` → `next@16.5.0`; `dynamic(..., { ssr: false })` is only allowed inside Client Components, which is where it is used (`Process.tsx` is `"use client"`).

## Scope / guardrails

Reduce hydration/startup main-thread cost of `SkillsShowcase`, `Process`, `ReadyToStart`, `Footer`, `Contact` with only low-risk, evidence-justified changes. Implementation was limited to **deferring purely decorative client work until the section approaches the viewport**; no content, markup, copy, anchor, route, SEO or form change.

Preserved:
- server-rendered content, metadata, routes, anchors `#about #process #services #contact` (plus `#ready`), link targets;
- keyboard accessibility attributes and contact form fields/validation (`Contact.tsx` not edited);
- Mission 05 security, Mission 07 cleanup, Mission 08 hero first-paint fix, accepted 09B/09C animation work;
- all decorative visuals (nothing removed; particle/orb/code-rain setup is deferred, then identical).

Out of scope: redesign, section rewrites, blanket `ssr:false` for content sections, dependency changes, Lighthouse median claims from a single run.

## Investigation findings

Measured/structural bottlenecks reviewed in this slice:

1. **`ReadyToStart`** (`id="ready"`, ~10.6 kpx desktop / ~11.1 kpx mobile below the top) generated at mount: 15 large particles + 30 small particles (45 absolutely-positioned DOM nodes immediately after hydration), two infinite GSAP orb tweens, three infinite glow tweens, three dead word-object tweens (they animate local objects, never the DOM), and `ScrollTrigger`s — plus 600×600 px `blur-[150px]`/`blur-[120px]` orbs that force expensive paint on a section the user cannot see.
2. **`Process`** rendered `CodeRain` eagerly. After mount it renders 5 columns × 4 repeats × 16 snippets = **320 text nodes on mobile, 768 on desktop** (each with `animate-code-rain`, `will-change: transform`, and random negative animation delays). It is pure decoration with no content/SEO value, but it was part of the initial hydration tree and its chunk was preloaded by the server HTML.
3. **`SkillsShowcase`** — ScrollTrigger deferral rejected: the cards' initial opacity/position is derived from scroll progress 0 within an 800 vh sticky layout, so deferring setup changes the first paint of that section (visual-regression risk). `ScrollingBackgroundTextWrapper`'s per-scroll `setState` is scroll-time cost, not startup/TBT.
4. **`Footer`** — light; only modal GSAP. No measured startup cost worth an edit.
5. **`Contact`** — excluded by the mission (form must not regress); not edited.

Initial-DOM confirmation (headless Chrome `--dump-dom`, default 800×600 viewport): before = **755 divs**, 15 particles, 30 small particles, 5 code-rain columns, `npm install universe` present in the hydrated DOM. After = **349 divs**, 0 particles, 0 columns, no code-rain text — i.e. the deferred work accounts for ~406 nodes on first load at that viewport.

## Changes (small, reversible, decoration-only)

1. **`src/hooks/useNearViewport.ts`** (new, 48 lines) — one-shot `IntersectionObserver` gate (`rootMargin: "200px 0px"` by default). Returns `false` during SSR and first client render, flips to `true` on first intersection and disconnects. Falls back to `true` when `IntersectionObserver` is unavailable. No content/DOM is hidden by the hook; callers only use it to schedule decorative setup.
2. **`src/components/Process.tsx`**
   - `:8` imports the hook.
   - `:13–18` `CodeRain` dynamic import gains `ssr: false` (decorative only), so its chunk is no longer preloaded in the server HTML (verified: preload link removed).
   - `:303` `const codeRainActive = useNearViewport(sectionRef)`.
   - `:471–479` `CodeRain` mounts only once the Process section is within 200 px of the viewport; otherwise the same server-rendered placeholder (`absolute inset-0 bg-background -z-10`, `aria-hidden`) is rendered. Server HTML and initial paint are unchanged; the placeholder is `position:absolute`, so no CLS.
3. **`src/components/ReadyToStart.tsx`**
   - `:3` imports the hook; `:67–70` `decorativeActive` gate.
   - `:84`/`:146` particle generation (15 + 30 nodes) only runs once the section is near the viewport.
   - `:233`/`:264` orb ambient tweens gated.
   - `:369–377`/`:456` glow/word ambient tweens gated (starts from the same static values, so no visual jump).
   - The section's content, headings ("CODE. CREATE. CONQUER.") and layout are unchanged and still server-rendered.

No other source file was modified in this slice. `src/components/Contact.tsx`, `AnimatedOrb.tsx`, `FloatingElements.tsx`, `MouseParticles.tsx`, `MouseSpotlight.tsx`, `SmoothScroll.tsx` changes in the working tree are the accepted 09B/09C work, untouched here.

## Rejected / deferred candidates

- **`SkillsShowcase` ScrollTrigger deferral** — visual-regression risk (progress-0 initial state in a sticky 800 vh section). Not changed.
- **`ScrollingBackgroundText` per-scroll `setState`** — scroll-time cost, not startup/TBT; would be a larger refactor. Not changed.
- **`Footer`** — no measured startup cost. Not changed.
- **`Contact`** — explicitly protected. Not changed.
- **`ReadyToStart` dead `wordXAnimObj` tweens** — they animate local objects and never touch the DOM (pure waste), but removing them is a separate small cleanup with no measured user-visible effect; deferred to keep this diff minimal. They are now gated anyway.
- **`CodeRain` markup hardening** (`aria-hidden="true"` on the decorative container, which is currently exposed to the accessibility tree) — recommended follow-up; not implemented to keep this slice minimal.

## Verification (all commands from repository root)

### Static checks

- `npx tsc --noEmit` → **exit 0**.
- `npm run lint` → **exit 0**, only the 3 pre-existing warnings: `FullScreenSection` unused `tiltX`, `PostCard` effect-deps, `TechStack3D` unused `context`.

### Production build and public-file integrity

Public files were backed up to `C:\Users\damia\AppData\Local\Temp\opencode\mission09d\backup\` before any build and restored after each build (verified after every build, final hash check below):

```
public/robots.txt    = 790690E2A16FD9BD7AEC207D37F972332A2DEE299388F7B80C7D4DC992F5A321
public/sitemap.xml   = FB5726B8E117631D03CE309494576F4D92855C947C4F0523538B4276F5840207
public/sitemap-0.xml = 85CDF5850DAB91F41378BC268762C5C87063037EDED83A710F917C1C49885594
```

- `npm run build` (Next.js 16.5.0 / Turbopack, postbuild `next-sitemap`) → **exit 0**, routes `/`, `/_not-found`, `/api/contact`, `/icon.svg`, `/privacy`.
- `git status` shows the expected working-tree files only. `public/robots.txt` appears modified solely because of pre-existing LF/CRLF handling (content hash matches canonical; the diff is line endings only, not introduced by this mission).

### Production-mode smoke (final build, `next start` on a free port)

- `GET /` → **200**, 111,981 bytes (before: 112,077 bytes).
- `GET /privacy` → **200**.
- Initial HTML: hero `<h1>` text and paragraph present; no `style="opacity: 0"` on hero content (the only `opacity:0*` style in the HTML is a decorative `opacity:0.5` layer, checked in context); anchors `#about #process #services #contact #ready` present; contact fields `name`, `email`, `message`, `privacy` present; CodeRain preload **absent**; Process placeholder present.
- DOM/Chrome DevTools Protocol scroll-through of `#about → #process → #services → #ready → #posts → #contact` and page bottom: **exceptions = 0, console errors = 0, Log error/warn entries = 0**.
- Structural a11y parity (before vs after initial DOM): `<label>` 4/4, `<button>` 9/9, `<a>` 37/37, `<input>` 3/3, `<textarea>` 1/1, `<nav>` 1/1, `<main>` 1/1, `<footer>` 1/1, `<section>` 6/6, `<h1>` 1/1, `<h2>` 11/11, `<h3>` 11/11, `role=` 2/2. `href` count 52→51: the only removed href is the `<link rel=preload>` for the CodeRain chunk. `aria-hidden` 34→35 (new placeholder wrapper).
- Contact API behaviour (unchanged): empty POST → `400 {"error":"Invalid contact details"}`; valid body without a provider key → `500 {"error":"Failed to send email"}` (same as Mission 07 baseline; no live send attempted). `/api/status` → 404 by design.

### Deferred work activates only when reached (CDP, final build)

| State | DOM `div`s | Code-rain columns | Large/small particles |
|---|---|---|---|
| Initial load (mobile 412×823) | 349 | 0 | 0 / 0 |
| After scrolling to `#ready` | 409 | 0 | 15 / 30 |
| After scrolling to `#process` | 755 | 5 | 15 / 30 |

Desktop (1350×940) initial: `div`s 359, code-rain columns 0, particles 0; measured section offsets: `#process` top **2,180 px**, `#ready` top **10,590 px** (mobile: 3,246 px / 11,067 px) — both far below the LCP viewport, so the gate does not fire during first paint. The initial state is identical to the pre-change hydration-complete state for content, and the decorations appear when the user actually reaches them.

`#process` deep-link check: code-rain columns mount when the section is targeted (5 columns after navigation).

### Lighthouse 13.6.0 (local loopback, production build)

Method: `npm.cmd exec --yes --package=lighthouse@13.6.0 -- lighthouse http://127.0.0.1:<port>/ --chrome-flags="--headless" --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=<file>` (mobile default / `--preset=desktop`). Before and after builds were served from the same repository checkout (fresh `npm run build` each state), and an **interleaved A/B** set was run with both builds served simultaneously from temp copies to control machine drift. Raw JSON is retained in `C:\Users\damia\AppData\Local\Temp\opencode\mission09d\`.

**Mobile, full set (8 before / 8 after, medians, ranges in parentheses):**

| Metric | Before | After | Delta |
|---|---|---|---|
| Performance | 68.5 (66–71) | **70 (69–71)** | +1.5 |
| FCP / LCP | 1,088.5 ms (928–1,466) | **939 ms (924–1,387)** | −149.5 ms (−13.7%) |
| TBT | 2,869.5 ms (2,001–4,207) | **2,422 ms (1,951–3,212)** | −447.5 ms (−15.6%) |
| Bootup | 4,857.5 ms (3,857–5,645) | **4,100.5 ms (3,643–4,305)** | −757 ms (−15.6%) |
| Main-thread work | 13,913 ms (11,023–16,999) | **12,031 ms (10,827–13,192)** | −1,882 ms (−13.5%) |
| Long tasks | 20 | 20 (19–20) | flat |
| CLS | 0 | 0 | 0 |
| Transfer bytes | 394,640 | **393,049** | −1,591 B |
| Requests | 30 | **29** | −1 |
| Accessibility | 96 (96–100) | **100** | +4 (see note) |
| Best practices / SEO | 100 / 100 | 100 / 100 | flat |
| `errors-in-console` | 0 | 0 | flat |

**Mobile, paired interleaved A/B (2 rounds, before build served on 34167, after build on 34166, alternating):** before 69/66 perf, TBT 2,658/4,207 ms, bootup 4,819/5,645 ms, main thread 13,364/16,999 ms; after 70/70, TBT 2,344/2,478 ms, bootup 4,181/3,805 ms, main thread 12,651/11,533 ms. Every paired after run is better than its before counterpart for TBT, bootup and main-thread work.

**Desktop, full set (4 before / 4 after):** perf 77.5→70.5, TBT 434→742 ms, FCP 431.5→441 ms, bootup 1,007.5→813.5 ms, main thread 3,565→3,085 ms, long tasks 7.5→6.5, transfer −1,590 B, requests 32→31. The TBT/perf shift is a **time-order/machine-load artefact**: the two original after runs were taken later in a loaded session (Chrome processes from earlier audits, ~59% CPU on 4 logical cores), while the two interleaved after runs taken next to a before run show no regression.

**Desktop, paired interleaved A/B (2 rounds, alternating):**

| Round | Version | Perf | TBT | Bootup | Main thread | Long tasks | FCP/LCP |
|---|---|---|---|---|---|---|---|
| 1 | before | 68 | 790 ms | 1,105 ms | 4,362 ms | 8 | 436 ms |
| 1 | after | 69 | 787 ms | 812 ms | 3,256 ms | 6 | 476 ms |
| 2 | before | 77 | 447 ms | 993 ms | 3,464 ms | 7 | 433 ms |
| 2 | after | 78 | 447 ms | 815 ms | 2,832 ms | 6 | 410 ms |

Desktop TBT is unchanged in the controlled comparison; bootup −22%, main-thread work −22%, long tasks 8/7→6/6. The earlier full-set desktop TBT difference should not be read as a regression without a longer interleaved run.

**A11y note:** the before runs' 96 score is a pre-existing `color-contrast` audit finding on 4 `div.transform.rotate-0.mb-4` nodes inside the decorative `CodeRain` text (low effective contrast from column opacity, no `aria-hidden`). Those nodes are no longer in the initial audit viewport once CodeRain is deferred, so all after runs score 100. A proper follow-up is to mark the CodeRain container `aria-hidden="true"` (decorative text should not be in the accessibility tree at all).

**CDP performance probe (supporting evidence, mobile 412×823, 4× CPU throttle, 3 alternating rounds):** DOM nodes 1,955/1,971/1,957 → 1,242/1,225/1,230 (−37%); `LayoutCount` 198/187/191 → 141/158/156; `RecalcStyleCount` 554/587/596 → 435/494/487; `ScriptDuration` median 1,581 → 1,346 ms (−15%); total `TaskDuration` median 5,797 → 5,880 ms (flat; the probe is unthrottled-network and noisy). This is consistent with the Lighthouse mobile result: less startup DOM/style work, not a change to the LCP path.

## Limitations

- Lighthouse is local loopback with simulated mobile throttling on a shared 4-logical-CPU Windows machine; run-to-run variance is high (mobile TBT range spans ~1.2 s, desktop TBT 197–790 ms). Single-run or full-set medians alone are not a controlled comparison; the interleaved A/B subset is the defensible evidence for the delta.
- Desktop full-set medians are confounded by measurement order; only the interleaved 2×2 is used for the desktop conclusion.
- No real mobile device / field data; no visual regression screenshot diffing (manual reasoning + CLS 0 + structural parity only).
- `--dump-dom` with `--virtual-time-budget` does not reliably run IntersectionObserver callbacks; activation was verified with a real CDP scroll session instead.
- No live contact email send (no provider key in this environment; unchanged 500 fallback). No production/Vercel verification.
- The a11y improvement is incidental (decorative CodeRain nodes absent from the initial audit); the underlying contrast/`aria-hidden` issue remains when CodeRain is mounted.

## Risks / blockers

- **Low risk:** the deferral gates are one-shot and fall back to eager behaviour when `IntersectionObserver` is unavailable. Content, anchors, SEO, keyboard access and the contact form are untouched.
- **UX note:** on a slow connection, decorative CodeRain particles may appear a frame or two after the Process section enters the viewport (the placeholder background is visible meanwhile); ReadyToStart's ambient particles/orbs animate in when the section approaches. Both are decorative and below the fold; CLS remained 0.
- **Git blocker (per mission instruction):** changes are **not committed or pushed** (mission said local only). Working tree also contains the accepted but uncommitted 09B/09C edits and the earlier 09A/09B reports; `public/robots.txt` shows as modified only because of line-ending handling.
- No production deployment/merge has been performed.

## Next action

1. Review this report and the interleaved evidence; if accepted, commit the 09D slice (`Process.tsx`, `ReadyToStart.tsx`, `src/hooks/useNearViewport.ts`, this report and project-file updates) separately from the 09B/09C work, then push to `origin/optimization/webtera-performance` when the owner lifts the local-only restriction.
2. Follow-up candidates (small, measured): mark the CodeRain container `aria-hidden="true"`; remove the dead `wordXAnimObj` tweens in `ReadyToStart`; re-measure desktop with a larger interleaved set; investigate the remaining ~2.4 s mobile TBT (root scripts `06u3fo34cc4ga.js` and GSAP `0icdx8t35pcf8.js` dominate bootup) and the 4.1 s style/layout share, which is outside this decoration-only slice.
3. Keep the remaining release gates open: privacy legal review, dependency approval (WT-13), Vercel runtime evidence, and explicit deploy approval.

## Artifacts (local, not committed)

- Raw Lighthouse JSON: `C:\Users\damia\AppData\Local\Temp\opencode\mission09d\` (`before-mobile-1..6`, `after-mobile-1..6`, `before-desktop-1..2`, `after-desktop-1..2`, `ab-mobile-*`, `ab-desktop-*`), summariser scripts `table.js`, `ab-table.js`, `final-table.js`, `tbt.js`.
- DOM snapshots: `dom-before.html`, `dom-after.html`, `dom-frag-process.html`, `dom-frag-ready.html`; CDP scripts `cdp-check.js`, `cdp-errors.js`, `cdp-perf.js`, `cdp-offsets.js`; probe results `ab-perf.txt`.
- Public-file backups + hashes: `...\mission09d\backup\`.
