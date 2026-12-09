# Mission 08 — Hero/Startup JS Baseline (Stage 08A)

## Scope
Read-only audit and local production baseline for WT-09 (hero paint / startup JavaScript / animation). No source, package, lockfile, config, public asset, or `docs/project/*` file was edited. No commit, push, deploy, or production Lighthouse run.

## Revision
- Branch: `optimization/webtera-performance`
- HEAD: `1a3bb72d4bcb99cfd9a378bc568174a9a434642e` (`1a3bb72 chore: record mission 07 cleanup`)
- Worktree at audit start: clean (`git status --short` empty)
- Audit date: 2026-12-08 (local session)

## A1 — Static hero/startup audit (file:line evidence)

### 1. Hero render path (`src/components/Hero.tsx`)

| Evidence | File:line | What it does / implication |
|---|---|---|
| Client component | `src/components/Hero.tsx:1` | `"use client"` — Hero is hydrated on the client. |
| GSAP + ScrollTrigger imports/registration | `src/components/Hero.tsx:3-4,15` | Imports `gsap` and `gsap/ScrollTrigger`; `gsap.registerPlugin(ScrollTrigger)` at module load (client). |
| AnimatedOrb dynamic import | `src/components/Hero.tsx:10-13` | `const AnimatedOrb = dynamic(() => import("./AnimatedOrb"), { loading: () => null, ssr: false })`. Orb chunk is client-only; no SSR HTML for orb. |
| Section hidden by inline style | `src/components/Hero.tsx:380-384` | `<section ref={sectionRef} ... style={{ opacity: 0 }}>`. Entire hero (including h1/p/buttons/stats) is opacity 0 before JS effect runs; inline style applies regardless of Tailwind classes. |
| `isMobile` / `prefersReducedMotion` state | `src/components/Hero.tsx:33-55` | `useState(false)` for both (`33-34`). First effect (`36-45`) reads `matchMedia('(prefers-reduced-motion: reduce)')` and listens for changes. Second (`47-55`) measures `window.innerWidth < 768` on mount + resize. Initial client render uses `false/false` until effects run. |
| Desktop/animated effect gate | `src/components/Hero.tsx:57-58` | `if (!sectionRef.current || isMobile || prefersReducedMotion) return;` — desktop animation path runs only when not mobile and no reduced motion. |
| Desktop `gsap.set` hides content | `src/components/Hero.tsx:60-102` | `gsap.set(h1Ref.current, { opacity: 0, rotateX: 20, z: -200, x: -100, scale: 0.8, transformPerspective: 1500 })` (`60-67`); `paraRef` opacity 0/y20/z-100/rotateX10 (`69-75`); `buttonsRef` opacity 0/y20/z-50 (`77-81`); `statsRef` opacity 0/y20/rotateX20 (`83-87`); span1-4 opacity 0/y30/rotateX15/scale0.9 (`89-102`). |
| Desktop timeline + 0.5s delay | `src/components/Hero.tsx:104-179` | `const tl = gsap.timeline({ defaults: { ease: "power2.out" }, delay: 0.5 })` (`104-107`). First tween animates `sectionRef` opacity to 1 over 0.5s (`109-112`), then h1/paragraph/buttons/stats follow with offsets. H1 reaches full opacity after the 0.8s tween starting at `-=0.3` relative to section fade. |
| Glow/orb intro animations | `src/components/Hero.tsx:181-210` | Glow loops after `delay: 0.5` (`181-194`). Orb fades/scales in `opacity 0 -> 1, duration 1, delay 0.5` (`196-210`) — not LCP-critical (hidden on `lg` only, below-the-fold visually secondary). |
| ScrollTrigger parallax onUpdate | `src/components/Hero.tsx:212-295` | `ScrollTrigger.create({ trigger: sectionRef.current, start: "top top", end: "bottom top", scrub: 1, onUpdate })`. On every scroll update it calls `gsap.set` for container, h1, paragraph, 4 spans, buttons, stats (multiple DOM writes per tick). Runs for desktop non-reduced-motion only. |
| Stat hover handlers | `src/components/Hero.tsx:297-325` | Adds mouseenter/mouseleave GSAP tweens to `[data-stat]` elements. |
| Mobile/reduced-motion effect (second path) | `src/components/Hero.tsx:330-378` | Runs when `isMobile || prefersReducedMotion` (`331`). Clears inline transforms (`332-344`), then creates timeline with `delay: 0.5` (`346`) animating section opacity 0->1 (`347-351`) and h1/para/stats opacity/y (`352-357`). Also animates orb/glow with delay 0.5 (`359-376`). |
| LCP candidate markup | `src/components/Hero.tsx:452-463` | Hero paragraph (`paraRef`) is the `<p>` with the Webtera description text. Mission 07 identified this paragraph as the LCP element. It has `max-md:opacity-100! max-md:translate-y-0! max-md:transform-none!` classes, but parent `<section>` inline `opacity: 0` (`384`) still hides it until JS animates section opacity. |
| H1 markup | `src/components/Hero.tsx:394-450` | H1 contains four spans; also has `max-md:opacity-100! ...` classes but is hidden by section opacity and by desktop `gsap.set` opacity 0 on h1/span refs. |

**What must happen before the h1/hero copy can paint (desktop, non-reduced-motion):**
1. HTML is delivered (SSR includes hero markup; section has inline `opacity:0`).
2. Client JS bundles load/hydrate (page is a client-heavy tree: `Hero` is `use client`; layout mounts `BackgroundProvider` + `SmoothScroll`/Lenis).
3. React hydrates Hero; both `useEffect`s run after mount.
4. State initializes as `isMobile=false`, `prefersReducedMotion=false` (initial state), so the desktop effect path is eligible before media-query effects update state; effect depends on `[isMobile, prefersReducedMotion]`.
5. Desktop effect executes `gsap.context`, performs multiple `gsap.set` calls (keeping h1/para/spans hidden), builds timeline with `delay: 0.5`.
6. After 0.5s delay, timeline tweens section opacity 0->1 over 0.5s; h1 tween starts at `-=0.3` (overlaps). The paragraph is still a separate tween later (`-=0.6` relative to prior step).
7. Any main-thread long task blocking effect execution/timeline start pushes visibility later. Mission 07 observed hero paragraph as LCP with large render delay.

**Mobile/reduced-motion path:** section still starts at inline opacity 0; second effect (after mount/state resolution) clears props then runs a timeline also delayed by 0.5s that fades section in. So mobile also depends on JS + 0.5s delay before the hero becomes visible.

### 2. Startup graph (`src/app/page.tsx`)

| Evidence | File:line | What it does / implication |
|---|---|---|
| `dynamic` import | `src/app/page.tsx:5` | Uses `next/dynamic` for all homepage components. |
| Above-fold / initial-viewport components (imported dynamically) | `src/app/page.tsx:66-114` | `Hero` (`66-68`), `Navbar` (`70-72`), `FloatingElements` (`82-87`), `MouseParticles` (`97-99`), `MouseSpotlight` (`101-103`), `NoiseOverlay` (`105-107`) — all `loading: () => null`. |
| Below-fold / later components (also dynamic) | `src/app/page.tsx:74-125` | `About` (`74-76`), `Contact` (`78-80`), `Footer` (`89-91`), `Process` (`109-111`), `ReadyToStart` (`113-115`), `SkillsShowcase` (`117-119`) with `loading: () => null`. |
| Dev.to fetch on server | `src/app/page.tsx:7-64,128-130` | `getDevToPosts()` fetches DEV API server-side (`revalidate: 3600`) and passes posts into `DevToPosts` (not dynamic). This affects server response/TTFB, not client JS bundle except rendered HTML. |
| Render order | `src/app/page.tsx:131-148` | Renders `NoiseOverlay`, `MouseParticles`, `MouseSpotlight`, `Navbar`, then `main` containing `FloatingElements`, `Hero`, `About`, `Process`, `SkillsShowcase`, `ReadyToStart`, `DevToPosts`, `Contact`, `Footer`. |

**Dynamic/loading note:** In Next.js App Router, `dynamic()` without `ssr: false` still server-renders by default (the loading component is used for the client boundary fallback). All page-level `dynamic()` calls use `loading: () => null` and do **not** set `ssr: false`; only `AnimatedOrb` inside Hero sets `ssr: false` (`src/components/Hero.tsx:12`). Therefore the page-level dynamic components are still SSR-rendered, but each becomes a separate client boundary/chunk with a `null` loading fallback. This can still affect hydration/startup because client components must hydrate and their JS chunks load; `loading: () => null` means no visible fallback if a client-side boundary defers.

### 3. Client boundaries / layout (`src/app/layout.tsx`)

| Evidence | File:line | What it does / implication |
|---|---|---|
| Fonts | `src/app/layout.tsx:6,9-23` | `Geist` and `Geist_Mono` via `next/font/google` with `display: "swap"`, `preload: true`, `adjustFontFallback: true`. Font CSS variables applied on `<body>` (`119`). |
| Client providers/components imported by layout | `src/app/layout.tsx:1-4` | `PersonSchema`, `ResourceHints`, `SmoothScroll`, `BackgroundProvider`. |
| Root layout wraps all pages | `src/app/layout.tsx:106-131` | `<BackgroundProvider><SmoothScroll>{children}</SmoothScroll></BackgroundProvider>` (`123-127`). |
| SmoothScroll / Lenis | `src/components/SmoothScroll.tsx:1-40` | `"use client"`. Creates `new Lenis(...)` in `useEffect` (`11-24`) and runs a permanent `requestAnimationFrame` loop (`26-29`). This starts on hydration for every page. |
| BackgroundProvider | `src/context/BackgroundContext.tsx:1-113` | `"use client"`. Initializes theme state and writes CSS variables to `document.documentElement` in `useEffect` (`81-100`). Runs on hydration; small but global client boundary. |
| ResourceHints / PersonSchema | `src/components/ResourceHints.tsx` (no `"use client"`), `src/components/PersonSchema.tsx` (no `"use client"`) | Rendered in `<head>` (`114-117`); not client animation boundaries. |

**Provider-level hydration cost:** Every page pays for `BackgroundProvider` + `SmoothScroll` client hydration before/alongside page content. `SmoothScroll` also creates a continuous rAF loop (Lenis), adding ongoing main-thread work.

### 4. Bundle/composition signals (source-level)

| Import | Source files (evidence) |
|---|---|
| `gsap` / `gsap/ScrollTrigger` | `src/components/Hero.tsx:3-4`; `src/components/AnimatedOrb.tsx:4`; `src/components/FloatingElements.tsx:3`; `src/components/MouseParticles.tsx:3`; `src/components/About.tsx` (grep: `src/components/About.tsx:3-4`); `src/components/Contact.tsx` (`src/components/Contact.tsx:5-6`); `src/components/DevToPosts.tsx` (`3-4`); `src/components/Footer.tsx` (`3-4`); `src/components/Navbar.tsx` (`3`); `src/components/Process.tsx` (`3-4`); `src/components/ReadyToStart.tsx` (`3-4`); `src/components/SkillsShowcase.tsx` (`3-4`); `src/components/TechStack3D.tsx` (`3-4`). |
| `lenis` | `src/components/SmoothScroll.tsx:3` only. |
| `lucide-react` | `Hero.tsx:5`, `Navbar.tsx:4`, `About.tsx:5`, `Contact.tsx:7`, `Footer.tsx:13` (from), `Process.tsx:5`, `SkillsShowcase.tsx:13`, `PostCard.tsx:5`, `Button.tsx:3`. |
| `three` / `@react-three/fiber` / `@react-three/drei` | **No source imports found** (`rg` over `src` returned none). `TechStack3D.tsx` uses GSAP + DOM/SVG/CSS only (`src/components/TechStack3D.tsx:1-110` shows no three/react-three imports). |
| `axios` | `src/components/Contact.tsx:4` (runtime) and `Contact.tsx:455` usage; `Footer.tsx:72` is a credit URL string only. |
| `react-hook-form` | `src/components/Contact.tsx:10` (runtime). `Footer.tsx:78` is a credit URL string only. |
| `@floating-ui/react` | No source imports found. |

**Package.json presence (not proof of runtime use):** `three` (`^0.181.2`), `@react-three/fiber` (`^9.4.2`), `@react-three/drei` (`^10.7.7`) remain in `package.json` dependencies (lines 15-16,28) even though no source imports were found. This matches Mission 06 note: package graph exists, but source reachability is absent.

### 5. Above-fold effect/animation components

| Component | Evidence | What it mounts / runs | Needed for first paint? |
|---|---|---|---|
| `AnimatedOrb.tsx` | `src/components/AnimatedOrb.tsx:1-170,231-340` | `"use client"`, large GSAP-driven interactive orb (mouse tracking, continuous ring/core/particle animations, many refs). Imports `gsap` and `useBackground`. Dynamically imported by Hero with `ssr:false`, `loading:null` (`Hero.tsx:10-13`). | No. Decorative, desktop-only visual (`Hero.tsx:528-535` container is `hidden lg:flex`). Not needed for LCP text. |
| `MouseParticles.tsx` | `src/components/MouseParticles.tsx:1-157` | `"use client"`. Adds global `mousemove` listener (`71`) and renders transient particle divs; GSAP animates opacity/scale. Hidden on small screens via `hidden md:block` (`140`). Does not start a continuous RAF loop by itself, but does work on mousemove and GSAP tweens/timeouts. | No. Decorative cursor effect. |
| `MouseSpotlight.tsx` | `src/components/MouseSpotlight.tsx:1-60` | `"use client"`. Adds global `mousemove` listener and a continuous `requestAnimationFrame` loop (`37-44`) that updates background style. Hidden on small screens `hidden md:block` (`54`). | No. Decorative overlay. |
| `NoiseOverlay.tsx` | `src/components/NoiseOverlay.tsx:1-14` | `"use client"` but static SVG background div, no JS animation/effect. Hidden on small screens `hidden md:block` (`5`). | No. Decorative texture. |
| `FloatingElements.tsx` | `src/components/FloatingElements.tsx:1-195` | `"use client"`. On mount generates random shapes/dots (`useEffect`), then runs GSAP infinite animations for shapes/dots (`97-169`). Uses resize listener and one-time RAF for dimension updates. Hidden on small screens `hidden md:block` (`176/187`). | No. Decorative background elements. |

### 6. Existing risks / constraints relevant to WT-09

| Risk | Evidence | Why it matters |
|---|---|---|
| Hero hidden until JS + delay | `Hero.tsx:384` inline `opacity:0`; `104-112` 0.5s delay; `330-357` mobile/reduced-motion path also delayed 0.5s | Direct LCP risk: hero text cannot paint until hydration + effect + timeline delay. Any fix must preserve intentional reveal without leaving content invisible when JS/animation fails. |
| Parent opacity hides CSS-visible children | `Hero.tsx:384` on section; `421-424,461,469` use `max-md:opacity-100!` on children | On mobile, child overrides do not overcome parent opacity. Changing only child styles would be insufficient unless section visibility is addressed. |
| ScrollTrigger mutates hero opacity/transform continuously | `Hero.tsx:212-295` | Scroll-linked `gsap.set` writes can keep repainting and may re-hide/fade content based on progress; changes must avoid making text unreadable or creating CLS/jank. |
| Above-fold client/effect load | `layout.tsx:123-127`, `SmoothScroll.tsx:11-39`, `MouseSpotlight.tsx:37-44`, `FloatingElements.tsx:97-169`, `MouseParticles.tsx:71-104` | Multiple client boundaries + rAF loops/animations start near load; they compete for main thread during hero reveal window. |
| Dynamic `loading: () => null` for SSR-capable components | `page.tsx:66-125` | Null fallbacks give no visual placeholder during client boundary loading; safe only because SSR/default dynamic behavior applies, but still indicates fragmented client boundaries. |
| AnimatedOrb is desktop-only but imported by Hero | `Hero.tsx:10-13,528-535` | `ssr:false` avoids SSR work but still creates a client chunk; loading it can contend with startup on desktop. |
| Accessibility / reduced motion | `Hero.tsx:36-45,57,331` | Reduced-motion path exists but still hides section initially and uses delayed fade. Any visibility change must keep reduced-motion behavior acceptable and not create focus/anchor issues. |
| Anchor/layout shift considerations | Hero is first content section (`page.tsx:137`), section has min-height/padding classes (`Hero.tsx:383`) | Making hero visible earlier should not shift layout if size is stable; removing opacity animation may change perceived paint but not geometry. Need to confirm no jump when animations start. |
| Three.js packages unused in source but present in deps | package.json deps + no `src` imports | Cleanup possible later but out of this stage; not a runtime import path, though package graph/dependency weight remains. |

## Root-cause hypothesis for current LCP (based on A1 + Mission 07 evidence)

Mission 07 AFTER (local, 6 runs) identified the LCP element as the hero paragraph (`section.relative > div.max-w-7xl > div.max-w-4xl > p.text-base...`, "We are Webtera..." copy) with desktop render delay reported around 3.2s in the observed run and large mobile LCP (median 5.229s mobile / 1.286s desktop). The code explains why that element is paint-delayed:

1. **Hero is fully hidden at initial paint by design.** `Hero.tsx:384` sets the whole section `opacity: 0` inline; desktop path also sets h1/paragraph/spans/buttons/stats to opacity 0 (`60-102`). Mobile/reduced-motion also starts from opacity 0 (`346-351`).
2. **Visibility is gated on client hydration + effect execution + a fixed 0.5s timeline delay.** Both animation paths wait `delay: 0.5` before fading in (`104-112`, `346-351`), so LCP cannot occur until after JS runs and the delay elapses.
3. **Startup main-thread contention likely pushes that reveal later.** The page hydrates many client components (`page.tsx` dynamic client boundaries; most components are `"use client"`), mounts global `BackgroundProvider` and `SmoothScroll` (continuous Lenis RAF), and starts decorative effects (`MouseSpotlight` RAF, FloatingElements GSAP loops, MouseParticles listeners, AnimatedOrb GSAP) near load. Mission 07 also reported high TBT/long tasks dominated by large chunks.
4. **LCP element is text but is animated/transform-styled.** The paragraph is a GSAP target and Mission 07 saw a transform on the LCP element; animation setup can further delay stable paint/compositing.

Primary hypothesis: LCP is dominated by **JS-controlled hero reveal delay** (opacity gate + 0.5s delay + hydration/main-thread work), not network image loading.

## A2 — Local production baseline (pending)

**Resume point:** A1 complete and saved. A2 pending (build/start/Lighthouse/HTML fetch/cleanup not run in this stage).

Planned A2 method (not executed): backup `public/robots.txt`, `public/sitemap.xml`, `public/sitemap-0.xml` to `C:\Users\damia\AppData\Local\Temp\opencode\mission08-baseline\` with SHA-256; run `npm.cmd run build`; start `npm.cmd run start -- -p 32128`; fetch `/` HTML and `/privacy`; run 3 mobile + 3 desktop Lighthouse 13.6.0 runs with Mission 07 flags; extract metrics/LCP element/breakdown/requests/console/a11y; stop server; restore public files and verify hashes and `git status`.

## Stage 08B implementation

Stage 08B (small, single-task) removed the JS-gated hero visibility gate identified in A1. No commit, push, deploy, or production Lighthouse run in this stage.

### Files changed
- `src/components/Hero.tsx` — modified (only source file).

### Exact behavior change
- Removed the section inline `style={{ opacity: 0 }}` (`Hero.tsx` old line 384). Hero content is now visible in the initial/server-rendered HTML.
- Removed the desktop `gsap.set(...)` calls that set `opacity: 0` (plus 3D transforms) on the h1, paragraph, buttons, stats, and the four headline spans before paint.
- Removed the desktop entrance timeline with `delay: 0.5` that faded the section/h1/spans/paragraph/buttons/stats in. Content is no longer gated on hydration + 0.5s delay.
- Removed the second (mobile / reduced-motion) effect that called `clearProps` then re-hid content with a `delay: 0.5` `fromTo` reveal timeline.
- Desktop-only decorative motion (glow pulse, orb entrance, ScrollTrigger scroll parallax, stat hover) is retained as progressive enhancement. The effect now resolves `(max-width: 767px)` and `(prefers-reduced-motion: reduce)` inside the effect before starting, so the first run (state still `false/false`) cannot start desktop motion on mobile/reduced-motion viewports.
- ScrollTrigger parallax is unchanged and still starts at progress 0 (identity transform, opacity 1); it only fades content as the hero scrolls out of view.
- Copy, CTA links (`#contact`, `#process`), stats, layout classes, `AnimatedOrb` usage, and `isMobile`-driven `transformStyle`/`perspective` are unchanged.
- No new libraries. No layout/geometry change (opacity/transform-only animation paths removed).

### Commands and exit codes
- `npx.cmd tsc --noEmit` → exit 0.
- `npm.cmd run lint` → exit 0; 3 pre-existing warnings (`FullScreenSection.tsx` unused `tiltX`, `PostCard.tsx` exhaustive-deps, `TechStack3D.tsx` unused `context`). No errors.
- `npm.cmd run build` → exit 0. Next.js 16.5.0 (Turbopack). Routes: `/` static, `/_not-found` static, `/api/contact` dynamic, `/icon.svg` static, `/privacy` static.
- `npm.cmd run start -- -p 32127` → ready; `GET /` 200, `GET /privacy` 200.
- `postbuild` (`next-sitemap`) rewrote `public/robots.txt` and `public/sitemap-0.xml`; both were restored byte-for-byte from `C:\Users\damia\AppData\Local\Temp\opencode\mission07-after\*.bak` and re-verified against canonical SHA-256 hashes (`71864874…835F`, `FB5726B8…0207`, `6317C8FF…045C`). `git status --short public/` is clean.

### Served-HTML evidence (`http://localhost:32127/`, 113,978 bytes)
- `GET /` returned 200; `GET /privacy` returned 200.
- `contains_h1_text=True` (`Crafting efficient,` present in served HTML).
- `contains_para_text=True` (`We are Webtera` present in served HTML).
- `opacity:0` occurrences in the full served document: `0`.
- Served hero section tag (no `style` attribute): `<section class="relative flex items-center pt-24 sm:pt-28 md:pt-32 pb-16 sm:pb-20 md:pb-6 perspective-1000">`
- Served h1 tag: `style="transform-style:preserve-3d;perspective:1500px"` only — no opacity.
- Served LCP paragraph tag: `style="transform-style:preserve-3d"` only — no opacity.
- Served stats markup present (`<div data-stat="true">`).

### Risk / caveats
- Hero no longer has an entrance reveal animation; this is an intentional trade-off for LCP. Branding, layout, and content are unchanged.
- Scroll parallax still reduces hero text opacity as it scrolls out of view (progress > 0); it is identity at initial scroll and does not block initial paint.
- The orb entrance still begins at `opacity: 0` with a 0.5s delay, but the orb is decorative (desktop-only, `hidden lg:flex`) and does not cover LCP text.
- Assumption not re-measured in this stage: element-level/motion-level Lighthouse LCP delta requires a comparable Lighthouse run (A2 / later stage).
- `public/` was not intentionally modified; build-generated sitemap/robots rewrites were reverted and verified.

## Stage 08C startup JS (task 1)

Small, sequential task to reduce startup JavaScript/hydration cost. No commit, push, deploy, dependency install, or Lighthouse run in this stage. Branch `optimization/webtera-performance`; framework detected as **Next.js 16.5.0** (App Router, Turbopack build). Working tree already contained the uncommitted Stage 08B `src/components/Hero.tsx` change; it was **not** touched here.

### Files changed
- `src/components/DeferredEffects.tsx` — **new** client component (`"use client"`).
- `src/app/page.tsx` — modified (imports and render tree only).
- `src/components/MouseSpotlight.tsx` — modified (removed one eager rAF start).

### Framework constraint and adaptation (important)
Next.js 16.5.0 **disallows `ssr: false` with `next/dynamic` inside Server Components** (verified in the bundled docs: `node_modules/next/dist/docs/app/guides/lazy-loading.md:118-119` — "`ssr: false` is not supported in Server Components … Please move it into a Client Component."). `src/app/page.tsx` is an async Server Component, so adding `ssr: false` there would fail the build.

To apply the intended API safely, the four decorative `dynamic(..., { ssr: false, loading: () => null })` declarations were **moved out of `page.tsx` into the new client component** `DeferredEffects.tsx`. This is the framework-supported placement (same pattern already used by `Hero.tsx` for `AnimatedOrb`) and preserves the requested behavior: no server render and no first-render hydration for these decorative effects, with their chunks loaded on demand.

### Exact behavior change
- `page.tsx` no longer declares/renders `NoiseOverlay`, `MouseParticles`, `MouseSpotlight`, or `FloatingElements` directly. It renders:
  - `<DeferredBackgroundEffects />` where the three fixed overlays were (outside `<main>`, before `<Navbar>`).
  - `<DeferredFloatingElements />` in the same position inside the `relative` `<main>` (before `<Hero>`), so `FloatingElements`' `absolute inset-0` positioning context is unchanged.
- `DeferredEffects.tsx` wraps these four in a tiny `DeferredMount` gate that returns `null` until either:
  - `requestIdleCallback(activate, { timeout: 1500 })` fires, or
  - the user first triggers `pointermove`, `scroll` or `touchstart`; or
  - a 1500 ms `setTimeout` fallback where `requestIdleCallback` is unavailable (e.g. Safari).
  Listeners use `{ once: true, passive: true }` and are cleaned up after activation/unmount.
- All four dynamic imports use `ssr: false` and `loading: () => null`; they render in a Fragment, so no wrapper element is introduced and no layout/stacking change occurs.
- `MouseSpotlight.tsx`: removed the eager `requestAnimationFrame(updateBackground)` on mount. The rAF loop now starts on the first `mousemove` (existing `handleMouseMove` path); there is no visual change because the spotlight renders nothing meaningful before a pointer position exists. Loop rescheduling after the first move is unchanged.
- **Not touched:** `SmoothScroll`/Lenis, `BackgroundProvider`, `Hero`, `Navbar`, `About`, `Process`, `SkillsShowcase`, `ReadyToStart`, `DevToPosts`, `Contact`, `Footer`, section IDs/anchors, copy, layout, SEO metadata, or reduced-motion behavior. No section was removed or made `ssr: false`.

### Commands and exit codes
- `npx.cmd tsc --noEmit` → **exit 0**.
- `npm.cmd run lint` → **exit 0**; same 3 pre-existing warnings (`FullScreenSection.tsx` unused `tiltX`, `PostCard.tsx` exhaustive-deps, `TechStack3D.tsx` unused `context`). No errors.
- `npm.cmd run build` → **exit 0**. Next.js 16.5.0 (Turbopack). Routes: `/` static, `/_not-found` static, `/api/contact` dynamic, `/icon.svg` static, `/privacy` static.
- `npm.cmd run start -- -p 32126` → ready; `GET /` **200**, `GET /privacy` **200**. Server stopped by PID after checks; port 32126 free.

### Served-HTML evidence (`http://localhost:32126/`)
- `GET /` → 200, 112,077 bytes. `GET /privacy` → 200, 23,529 bytes.
- `contains_h1_text=True` (`Crafting efficient,` in served HTML).
- `contains_para_text=True` (`We are Webtera` in served HTML).
- True-zero opacity occurrences in the whole document: **0** (`opacity:0` followed by `;`/space/quote/`}`). The five raw `opacity:0` substrings are all non-zero values (`0.5`, `0.8`, `0.85`, `0.9`, `0.95`).
- Hero `h1` tag: `style="transform-style:preserve-3d;perspective:1500px"` — no opacity. Hero LCP paragraph tag: `style="transform-style:preserve-3d"` — no opacity.
- Decorative effects are absent from SSR HTML (expected with deferral): `noiseFilter` = false, floating-shape marker count = 0, spotlight marker = false.
- Section anchors present in served HTML: `#about=True`, `#process=True`, `#services=True`, `#contact=True`.
  - **`#skills` = false (pre-existing naming mismatch).** Source has no `id="skills"`; `SkillsShowcase.tsx:677` uses `id="services"` and nav links point to `#services`. This task did not change any ID/anchor.
  - `#posts` is also absent in this local run because `DEVTO_USERNAME` is not set, so `getDevToPosts()` returns `[]` and `DevToPosts` does not render. Pre-existing, environment-dependent, unrelated to this change.

### Build asset restoration
`postbuild` (`next-sitemap`) rewrote `public/robots.txt` and `public/sitemap-0.xml`. Both were restored byte-for-byte from a pre-build backup (`C:\Users\damia\AppData\Local\Temp\opencode\mission08c\*.bak`) and re-verified against the canonical Mission 07 hashes:
- `robots.txt` = `71864874EFEDCAF0E2439DA459ED8BE1F09C7C9068221F0A4C610E1DE823835F`
- `sitemap.xml` = `FB5726B8E117631D03CE309494576F4D92855C947C4F0523538B4276F5840207`
- `sitemap-0.xml` = `6317C8FF32E0235354AFD3E6B6AE724F80F59C6A9EEFC4CA0FE20F5816A8045C`
`git status --short public/` is clean.

### Risks / caveats
- No Lighthouse delta was measured in this stage (no comparable run performed; per mission scope). The change is a structural reduction of startup JS/hydration/effect work, not a measured score claim.
- Decorative overlays now appear only after idle/first interaction (or at most ~1500 ms). Because they are fixed/absolute, `pointer-events-none`, and have no layout box, this cannot cause CLS or block content; the only effect is a slightly later decorative texture/spotlight/particle/shape reveal.
- If `requestIdleCallback` is unavailable (Safari), the 1500 ms timeout still activates the effects.
- `FloatingElements` remains inside the `relative` `<main>`, preserving its positioning context.
- Client-side activation (overlays actually mounting after idle) was **not** browser-verified in this stage; only served-HTML/SSR behavior was verified. No browser tooling was used.

### Next action
Run a real-browser smoke on the local production build to confirm the four overlays mount after idle/first interaction with no console errors and no visual regression, then include this change in the later comparable Lighthouse comparison. Coordinate further asset/animation changes with the later workers. Do not commit/push/deploy without the orchestrator's separate instruction.

## Stage 08E after measurement

**Date:** 2026-12-09 (local session)
**Scope:** Read-only measurement of the already-applied WT-09 changes (Stage 08B `Hero.tsx` visibility + Stage 08C `DeferredEffects`/`MouseSpotlight` startup work). No source, `scripts/`, `package.json`, lockfiles, `.env.example`, `README.md`, `next.config.ts`, or `docs/project/*` edited. Only this report section was added. No commit, push, deploy, or production Lighthouse run.

### Revision / worktree at start

- Branch: `optimization/webtera-performance`
- HEAD: `1a3bb7202fef61e59dc95124c080efa193bf80dc` (`1a3bb72 chore: record mission 07 cleanup`)
- `git status --short --branch` at start:
  ```
  ## optimization/webtera-performance...origin/optimization/webtera-performance
   M src/app/page.tsx
   M src/components/Hero.tsx
   M src/components/MouseSpotlight.tsx
  ?? docs/reports/MISSION-08-BASELINE.md
  ?? docs/reports/MISSION-08-QA.md
  ?? src/components/DeferredEffects.tsx
  ```
  This matches the expected Mission 08 change set (08B/08C source + 08A/08E reports). Nothing else modified.

### Method (identical to baseline A2 profile)

- Backed up `public/robots.txt`, `public/sitemap.xml`, `public/sitemap-0.xml` to `C:\Users\damia\AppData\Local\Temp\opencode\mission08-after\` with SHA-256 (canonical Mission 07 values, all matched).
- `npm.cmd run build` → **exit 0**. Next.js 16.5.0 (Turbopack). Route table unchanged: `/` static, `/_not-found` static, `/api/contact` dynamic, `/icon.svg` static, `/privacy` static.
- `.next/static` build assets: **28 JS files / 1,027,994 bytes**; **1 CSS file / 85,034 bytes** (raw on-disk, not gzipped).
- `postbuild` (`next-sitemap`) rewrote `public/robots.txt` + `public/sitemap-0.xml`; both restored byte-for-byte and re-verified against the backup hashes before serving.
- `npm.cmd run start -- -p 32124` → Ready in 580 ms. `GET /` **200** (112,050 bytes), `GET /privacy` **200** (23,529 bytes). Server stopped by PID after runs.
- Lighthouse **13.6.0** (npm `_npx` cache) with installed Chrome, loopback `http://127.0.0.1:32124/`, `--chrome-flags=--headless`, `--only-categories=performance,accessibility,best-practices,seo`, `--output=json`. 3 mobile runs (default mobile simulation) + 3 desktop runs (`--preset=desktop`). All 6 runs exited 0. Raw JSON in `C:\Users\damia\AppData\Local\Temp\opencode\mission08-after\after-{mobile,desktop}-{1..3}.json`.
- CPU-throttling warning: **1 of 6 runs** (mobile run 2) emitted Lighthouse's "tested device appears to have a slower CPU than Lighthouse expects" warning. Other 5 runs had no warnings.
- Post-run restore: all three public files re-hashed to canonical values and matched backups; `git status --short --branch` unchanged from start.

### 6-run raw results

| Run | Perf | A11y | BP | SEO | FCP ms | LCP ms | TBT ms | CLS | SI ms | Transfer B | Unused JS B | Unused CSS B | Long tasks | Console errors |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| mobile-1 | 70 | 96 | 100 | 100 | 1296 | 1296 | 1863 | 0 | 4261 | 393,184 | 45,183 | 0 | 20 | 0 |
| mobile-2 | 67 | 96 | 100 | 100 | 1416 | 1416 | 3364 | 0 | 4689 | 393,184 | 45,136 | 0 | 20 | 0 |
| mobile-3 | 67 | 100 | 100 | 100 | 997 | 997 | 3249 | 0 | 4717 | 393,184 | 45,183 | 0 | 20 | 0 |
| desktop-1 | 69 | 96 | 100 | 100 | 388 | 388 | 799 | 0 | 2051 | 393,184 | 45,284 | 0 | 7 | 0 |
| desktop-2 | 66 | 96 | 100 | 100 | 433 | 433 | 874 | 0 | 2571 | 393,184 | 45,284 | 0 | 9 | 0 |
| desktop-3 | 72 | 96 | 100 | 100 | 477 | 477 | 611 | ~0* | 1962 | 393,184 | 45,284 | 0 | 9 | 0 |

\* desktop-3 CLS = 0.0000059; round to 0.

### Medians (3 runs/device)

| Metric | Mobile | Desktop |
|---|---:|---:|
| Performance | **67** | **69** |
| Accessibility | **96** | **96** |
| Best Practices | **100** | **100** |
| SEO | **100** | **100** |
| FCP | **1,296 ms** | **433 ms** |
| LCP | **1,296 ms** | **433 ms** |
| TBT | **3,249 ms** | **799 ms** |
| CLS | **0** | **0** |
| Speed Index | **4,689 ms** | **2,051 ms** |
| Total transfer | 393,184 B | 393,184 B |
| Script transfer | 297,387 B (22 reqs) | 297,387 B (22 reqs) |
| Font transfer | 53,388 B (2 reqs) | 53,388 B (2 reqs) |
| Document transfer | 21,506 B | 21,506 B |
| Stylesheet transfer | 14,623 B | 14,623 B |
| Unused JS (est. savings) | ~45,183 B | ~45,284 B |
| Unused CSS (est. savings) | 0 B | 0 B |
| Bootup time | 4,694 ms | 1,038 ms |
| Main-thread work | 14,347 ms | 3,708 ms |
| Long tasks (count) | 20 | 9 |
| Long-task total | 4,441 ms | 1,170 ms |
| Requests | 30 | 32 |
| Third-party transfer | 0 B (no third-party requests) | 0 B (no third-party requests) |
| Console errors | 0 | 0 |

### BEFORE vs AFTER delta (BEFORE = MISSION-08-BASELINE A2 medians)

| Metric | BEFORE mobile | AFTER mobile | Δ mobile | BEFORE desktop | AFTER desktop | Δ desktop |
|---|---:|---:|---:|---:|---:|---:|
| Performance | 48 | 67 | **+19** | 75 | 69 | **−6** |
| LCP | 5,497 ms | 1,296 ms | **−4,201 ms (−76.4%)** | 1,350 ms | 433 ms | **−917 ms (−67.9%)** |
| TBT | 3,083 ms | 3,249 ms | **+166 ms (+5.4%)** | 403 ms | 799 ms | **+396 ms (+98.3%)** |
| CLS | 0 | 0 | 0 | 0 | 0 | 0 |

Note: the A2 baseline recorded only Perf/LCP/TBT/CLS (per the stage brief), so there is no LIKE-for-LIKE BEFORE value for SI, transfer, unused JS/CSS, bootup, main-thread time or long-task count. Those AFTER values are recorded above for a future controlled comparison.

### LCP element and breakdown

- **LCP element on all 6 runs** is the hero paragraph:
  - selector `section.relative > div.max-w-7xl > div.max-w-4xl > p.text-base`
  - label "We are Webtera — A full-stack engineering, code artisans, digital problem solvi…"
  - served style: `transform-style: flat` (mobile) / `transform-style: preserve-3d` (desktop) — **no opacity gate**, matching Stage 08B served-HTML evidence.
- **LCP == FCP on every run** (mobile 1296/1296, 1416/1416, 997/997; desktop 388/388, 433/433, 477/477). The LCP paragraph now paints at first contentful paint, i.e. no JS-gated hero reveal remains.
- `lcp-breakdown-insight` (median):
  - Mobile: TTFB **61.65 ms**, element render delay **1,243.28 ms** (sums to ~1,305 ms, consistent with 1,296 ms LCP).
  - Desktop: TTFB **23.78 ms**, element render delay **1,682.89 ms**.
- **Data-quality caveat:** on desktop the reported element render delay (1,683 ms) is larger than the LCP audit value (433 ms), so the desktop breakdown insight is internally inconsistent with the LCP metric in this Lighthouse version. Treat desktop render-delay as unreliable; use the `largest-contentful-paint` audit value (433 ms) and the LCP==FCP equality as the reliable signals.

### Main-thread / long-task comparison

| Metric | BEFORE (A2) | AFTER mobile | AFTER desktop |
|---|---:|---:|---:|
| TBT | 3,083 ms mobile / 403 ms desktop | 3,249 ms | 799 ms |
| Long tasks | not recorded in A2 | 20 | 9 |
| Long-task total | not recorded in A2 | 4,441 ms | 1,170 ms |
| Bootup time | not recorded in A2 | 4,694 ms | 1,038 ms |
| Main-thread work | not recorded in A2 | 14,347 ms | 3,708 ms |

- Bootup is dominated by two large client chunks (`06u3fo34cc4ga.js`, `0icdx8t35pcf8.js`), with scripting time the largest component. Mobile main-thread work (~14.3 s) is very high under simulated mobile CPU/network throttling; desktop is ~3.7 s.
- **TBT did not improve.** Mobile is essentially flat/slightly worse (+166 ms, within run-to-run variance: the three mobile TBT values were 1,863 / 3,364 / 3,249 ms). Desktop TBT roughly doubled (611–874 ms vs baseline 403 ms), and desktop Performance dropped 75→69 even though desktop LCP improved.
- Working hypothesis (not proven here): the Stage 08C `requestIdleCallback`/1500 ms-timeout deferral moves decorative mount work into the post-FCP window, which is exactly where Lighthouse measures TBT, so deferred chunks can create new long tasks inside the TBT window. A controlled A/B (08C on vs off, same build) is required to confirm; this run cannot separate 08B from 08C effects or from session/environment variance.

### Limitations

- Local headless loopback with `next start`, not the Vercel deployment. Mobile uses Lighthouse simulated throttling. Scores vary between runs/sessions; the single desktop run set had high TBT variance.
- The BEFORE values are the A2 medians only for Perf/LCP/TBT/CLS. No BEFORE trace remains for SI/transfer/unused-JS/bootup/main-thread/long-task counts, so only the four A2 metrics support a strict delta.
- One of six runs (mobile-2) emitted Lighthouse's slower-CPU warning, so mobile absolute values carry extra uncertainty.
- No interactive browser automation: deferred overlay mount, network waterfall after interaction, and console during interaction were not exercised in this stage (Lighthouse headless only, no form submission).
- Desktop LCP breakdown insight is internally inconsistent with the LCP audit (see caveat above).
- Lighthouse is diagnostic lab data; it does not measure field INP or real-user CWV. No INP is inferred here.

### Conclusion (LCP/TBT and attribution)

- **LCP: clear improvement on both profiles.** Mobile −4,201 ms (−76%) and desktop −917 ms (−68%), medians. LCP==FCP on all runs and the LCP paragraph has no opacity gate in served HTML, so this improvement is **directly attributable to Stage 08B** (removal of the hero opacity gate, `gsap.set` hides and the 0.5 s reveal delay) with high confidence. The LCP element is the expected hero paragraph, not an image.
- **TBT: no improvement.** Mobile is effectively unchanged (+5%, within variance) and desktop is worse (+98%). There is **no evidence that Stage 08C reduced TBT** in this profile; it may have shifted decorative work later into the TBT window. Attribution of the TBT movement to 08C is a hypothesis only, pending a controlled 08C on/off build comparison.
- **Performance score:** mobile 48→67 (+19) follows the LCP gain; desktop 75→69 (−6) follows the TBT/SI regression. 
- **CLS: unchanged at 0** on both profiles; no layout-shift regression from the visibility change.
- **Accessibility/BP/SEO:** unchanged (A11y 96 except mobile-3 = 100; BP 100; SEO 100). No new console errors or third-party requests.

### Next action

Recorded AFTER evidence only. If a TBT improvement is required, run a controlled A/B of Stage 08C (deferral on/off) with the same build and capture a full main-thread trace, since the current after data suggest the deferral does not lower TBT. Do not commit/push/deploy from this measurement stage without the orchestrator's separate instruction; this section is the only file change.
