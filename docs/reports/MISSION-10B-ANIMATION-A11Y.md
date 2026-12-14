# Mission 10B - Animation/A11y Residual Fixes

- Date: 2026-12-14 (local)
- Branch: `optimization/webtera-performance`
- HEAD (start): `6a1e2e5`
- Scope: close Mission 09 animation/accessibility residuals listed by orchestrator. No redesign, no dependency/lockfile/public/docs-project edits, no commit/push/deploy, no Lighthouse/build-browser measurement by subagent.

## AGENTS.md rule relied on

> "Work one stage at a time, with small changes and verification. ... Preserve branding, layout, navigation, SEO, accessibility and contact functionality. Do not redesign. ... Never claim a metric or test passed without evidence."

Also followed mission constraints: preserve existing reduced-motion JS behavior; no new dependencies; keep client/server boundaries unchanged.

## Changes (file:line)

### 1) Scoped reduced-motion CSS (`src/app/globals.css:209-216`)

Added exactly one scoped media query after the existing `.gradient-animated-glow` rule. `@keyframes` and utility class definitions were not changed.

Exact rule added:

```css
@media (prefers-reduced-motion: reduce) {
  .gradient-animated,
  .gradient-animated-text,
  .gradient-animated-glow,
  .animate-code-rain {
    animation: none;
  }
}
```

Why this is safe/visible: `.gradient-animated-text` still keeps its gradient/background-clip/text-fill/color declarations (`globals.css:181-195`); only `animation` is removed, so the gradient text remains visible as a static gradient when reduced motion is active. `.gradient-animated`/`.gradient-animated-glow` likewise keep their background declarations. `.animate-code-rain` keeps layout/positioning; only motion stops.

### 2) SkillsShowcase pointer-tilt reduced-motion + rAF id fix (`src/components/SkillsShowcase.tsx:197-235,255-268,393-417`)

- Added `reduceMotion` and `mediaQuery` state in the effect and initialized from `window.matchMedia("(prefers-reduced-motion: reduce)")` (`:393-397`).
- Added `handleMotionPreferenceChange` (`:255-268`): on reduce-motion match, clears targets, cancels pending frame (`cancelAnimationFrame` when `rafId !== null`), nulls `rafId`, and resets content rotation to `0,0`.
- Skips tilt math/DOM updates when reduced motion is active (`:201`, `:220`, `:231`).
- Fixed rAF id loss: scheduled frame now sets `rafId = null` at frame start before calling `updateMouseRotation()` (`:234-236`). Previous code called `updateMouseRotation()` first and then set `rafId = null`, which could erase a newly scheduled frame id and make cleanup miss it.
- Mouse listener is only attached when not mobile and not reduced motion (`:399-403`); listener/raf/media-query cleanup is explicit (`:405-416`), using `rafId !== null` check.
- No visual change when motion is allowed (same target math/lerp/limits). Existing scroll-driven animation logic remains unchanged.

### 3) Decorative duplicated overlays hidden from AT (`aria-hidden="true"`)

Added `aria-hidden="true"` to blurred duplicate spans only (visible text nodes unchanged):

- `src/components/ReadyToStart.tsx:486-493` (`CODE.` glow duplicate)
- `src/components/ReadyToStart.tsx:517-524` (`CONQUER.` glow duplicate)
- `src/components/Process.tsx:512-519` (`Real results.` glow duplicate)
- `src/components/About.tsx:544-551` (`project` glow duplicate; text corrected)
- `src/components/About.tsx:555-562` (`story.` glow duplicate)
- `src/components/DevToPostsHeader.tsx:88-95` (`My Posts` glow duplicate)

About overlay text fix: changed blurred duplicate from `developer` to `project` to match the visible word (`About.tsx:550`).

### 4) CodeRain decorative container hidden from AT (`src/components/CodeRain.tsx:62-66`)

Added `aria-hidden="true"` to the outer decorative container div. Visual classes, mask, column generation, and near-viewport deferral logic were not changed.

### 5) Dead ReadyToStart tweens removed (`src/components/ReadyToStart.tsx:381-452`)

Removed three plain JS objects and three infinite `gsap.to(...)` tweens (`word1AnimObj`, `word2AnimObj`, `word3AnimObj`) that animated rotate/translateZ values on local objects never written to refs/DOM/style. Evidence of dead work: grep after edit finds no `word1AnimObj|word2AnimObj|word3AnimObj` in `src/components/ReadyToStart.tsx`. The remaining effect still owns glow opacity tweens and CTA ScrollTrigger reveals (`:382-451`), so visible glows/CTA behavior is preserved.

### 6) Narrowed `transition-all` (`border-*-color` no longer animated by these rules)

- `src/components/Navbar.tsx:153` fixed nav: `transition-all` -> `transition-[height,background-color,box-shadow,backdrop-filter] duration-500` (keeps existing height/background/shadow/blur transitions; avoids border-color/all-property animation).
- `src/components/Navbar.tsx:186` nav underline: `transition-all` -> `transition-[width] duration-300` (width animation preserved).
- `src/components/Navbar.tsx:243` mobile menu link: `transition-all` -> `transition-colors` (color hover transition preserved; no layout/border-all animation).
- `src/components/About.tsx:230` radio dot: `transition-all` -> `transition-colors` (border/text color hover transition preserved).

### 7) Navbar mobile menu a11y state (`src/components/Navbar.tsx:200-206,226-233`)

- Toggle button now has `aria-expanded={mobileMenuOpen}` and `aria-controls="mobile-menu"` (kept existing `aria-label`).
- Overlay div now has `id="mobile-menu"` and `aria-hidden={!mobileMenuOpen}`.
- Overlay remains `display:none` when closed (`style={{ display: mobileMenuOpen ? "flex" : "none" }}`) and menu open/close handlers/animation unchanged.

## Verification

Commands run (after edits):

- `npx tsc --noEmit` -> exit code `0`.
- `npm run lint` -> exit code `0` with 3 pre-existing warnings only:
  - `src/components/FullScreenSection.tsx:39:21` `tiltX` unused
  - `src/components/PostCard.tsx:53:9` `react-hooks/exhaustive-deps` (rotation memoization note)
  - `src/components/TechStack3D.tsx:19:8` `context` unused

Static evidence (grep/read):

- Reduced-motion rule present only at `src/app/globals.css:209-216`; selectors include `.gradient-animated`, `.gradient-animated-text`, `.gradient-animated-glow`, `.animate-code-rain` with `animation: none`.
- No `word1AnimObj|word2AnimObj|word3AnimObj` remains in `ReadyToStart.tsx`.
- `aria-hidden="true"` present on all requested decorative overlays and CodeRain container.
- Navbar has `aria-expanded`, `aria-controls="mobile-menu"`, overlay `id="mobile-menu"`, overlay `aria-hidden={!mobileMenuOpen}`.
- `git diff --name-only` shows only the 8 source files changed by this mission (no public/, no docs/project, no lockfile/deps).

## Could not verify / not run

- No visual browser check (desktop/mobile), no screenshot comparison, no Lighthouse/DevTools runtime measurement, no reduced-motion runtime emulation in browser. The orchestrator will measure.
- Did not run production build (`next build`) because not requested; tsc+lint were requested and passed.
- Did not verify screen-reader announcement behavior in a real AT product; only static markup/ARIA attributes were checked.

## Risks / notes

- SkillsShowcase tilt now attaches mousemove listener only when motion is allowed at mount; if preference changes from reduce->no-preference, the effect's change handler resets state but does not reattach the listener (listener attach is in effect setup). This avoids running tilt under reduced motion (required) but means a live preference toggle to allow motion may require remount/navigation to re-enable tilt. No change in default/no-preference behavior.
- Existing JS reduced-motion handling in Lenis/spotlight/particles/floating/orb/Contact was not modified.

## Blockers / next action

- Blocker: none for this mission's code/static checks.
- Next action: orchestrator runs Mission 10B visual/Lighthouse verification (especially reduced-motion behavior and TBT/CLS sanity) and then decides whether to commit/push per standing workflow approval.

## Orchestrator verification (browser measurements, CDP over `next start -p 33163`)

The worker did not run a browser. The orchestrator ran the production build (`npm run build`, exit 0,
`public/` restored to `71864874...`, `FB5726B8...`, `85CDF585...`) and drove headless Chrome over the
DevTools Protocol at 1350x940 and 412x823 with and without `Emulation.setEmulatedMedia`
`prefers-reduced-motion: reduce`.

| Check | Normal motion | Reduced motion |
|---|---|---|
| `matchMedia('(prefers-reduced-motion: reduce)')` | false | true |
| Running `gradient` animations (desktop / mobile) | 18 / 17 | **0 / 0** |
| Animation names present | `gradient`, `pulse` | `pulse` only (3) |
| `code-rain` animations with `#process` in view (desktop / mobile) | 12 / 5 | **0 / 0** |
| About gradient span `animationName` | `gradient` | `none` |
| About gradient span background | `linear-gradient(...)` + `background-clip: text`, 148x60 px | identical (static gradient still visible) |
| SkillsShowcase tilt after 6 synthetic `mousemove` events | `rotateY(0.659deg) rotateX(0.759deg)` inline transform | no transform attribute, computed `none` |
| Navbar computed `transition-property` | `height, background-color, box-shadow, backdrop-filter` | same |
| CodeRain container | 12 desktop / 5 mobile columns, all inside `[aria-hidden="true"]` | same, animations 0 |
| Console errors | 0 | 0 |

Mobile menu state, measured in both motion modes (412x823):

| State | `aria-expanded` | `aria-hidden` | `display` |
|---|---|---|---|
| closed (initial) | `false` | `true` | `none` |
| after toggle click | `true` | `false` | `flex` (8 links, opacity 1) |
| after second click | `false` | `true` | `none` |

Notes and limits:

- The three remaining reduced-motion animations are Tailwind `animate-pulse` (TechStack3D status dot
  and terminal caret, Footer sparkle). They animate opacity only, are compositor-only, and two of
  them read as status/near-status indicators, so they were deliberately left. This is a judgement
  call, not an oversight.
- No human visual review was possible (the orchestrator model cannot open images). The reduced-motion
  capture is at `%TEMP%\opencode\mission10\10b-mobile-reduce.png` and the normal-mode captures at
  `10b-normal.png` / `10b-mobile-normal.png`.
- Lighthouse non-composited animation count and TBT are re-measured in 10E, not claimed here.
- Known minor limitation (worker-reported, accepted): toggling the OS preference from reduce back to
  allow-motion mid-session does not reattach the SkillsShowcase mousemove listener until remount.
  The failure mode is "tilt stays off", never "motion runs when it should not".