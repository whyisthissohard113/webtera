# Mission 11B - Accessibility corrections

Date: 2026-12-15
Branch: `optimization/webtera-performance` (verified)
HEAD at mission start: `5b026e3` (per mission prompt) / local workspace contained uncommitted 11A changes which were NOT reverted.
Status: **Code changes applied and build-validated locally. Browser/device QA still required by 06-qa-engineer. Not deployed/merged/committed/pushed.**

## 1. Scope

In scope (Mission 11B only):
1. `src/components/Navbar.tsx` mobile menu toggle keyboard focus visibility, Escape-to-close handling, and focus restoration; preserve ARIA/GSAP behavior.
2. `src/components/SkillsShowcase.tsx` reduced-motion switching in both directions (reduce -> no-preference restores tilt/mousemove on desktop; no-preference -> reduce disables). Ensure no leaked rAF/listeners/duplicates.
3. Review remaining continuous pulse animations under reduced motion (`animate-pulse` usage) and `globals.css` reduced-motion coverage.
4. Contrast investigation/correction using actual source color values (Hero, stats/labels, and 10D/10F reported failures). Fix confirmed failures only; do not degrade design.
5. Verify decorative content remains hidden from assistive technology (only touch if a real miss found).

Hard limits respected: did not touch `src/app/page.tsx` (11A change present/uncommitted), contact logic, deps/lockfiles, SEO metadata, footer credits, PostCard/DevToPosts. No package installs. No deploy/merge/commit/push.

## 2. Files changed

- `src/components/Navbar.tsx` - keyboard focus style on mobile toggle, Escape close handler, focus restoration on Escape/link activation, toggle ref.
- `src/components/SkillsShowcase.tsx` - motion-preference change handler now restores/removes mousemove tilt listener in both directions; cleanup/duplicate-listener guard.
- `src/components/About.tsx` - fixed confirmed low-contrast icon/description text (`text-gray-500` -> `text-gray-400`) in experience cards.
- `src/components/Footer.tsx` - fixed confirmed low-contrast small labels in "Built With" modal (`text-gray-500` -> `text-gray-400`, description to `text-gray-300`) for readable default state.
- `src/app/globals.css` - extended reduced-motion block to also disable `animate-pulse` and `animate-spin`.
- `docs/reports/MISSION-11B-ACCESSIBILITY.md` - this report.

No other source/config/dependency/public/lockfile files changed by 11B.

## 3. Before / after behavior

### 3.1 Navbar mobile menu (issue 1)

**Before:**
- Mobile toggle button used `focus:outline-none` with no visible replacement focus style (keyboard focus indicator removed).
- No Escape key handling to close the open mobile menu.
- No explicit focus restoration to the toggle when menu closed via menu link activation.

**After:**
- Toggle keeps `focus:outline-none` only for mouse focus and adds visible keyboard focus via `focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1117]` plus `rounded-md`. This is on-brand (primary cyan) and visible against the dark nav.
- Added `toggleButtonRef` and an Escape handler (`window` keydown, active only while `mobileMenuOpen` is true) that prevents default, closes the menu (`setMobileMenuOpen(false)`), and restores focus to the toggle button.
- Menu link activation and the mobile Contact action now close the menu and restore focus to the toggle button (`toggleButtonRef.current?.focus()`).
- ARIA states preserved: `aria-label="Toggle mobile menu"`, `aria-expanded={mobileMenuOpen}`, `aria-controls="mobile-menu"`, overlay `id="mobile-menu"`, overlay `aria-hidden={!mobileMenuOpen}`.
- Existing GSAP hamburger/menu animations unchanged.

**Evidence (code):** `src/components/Navbar.tsx` button class/handlers and Escape effect.

### 3.2 SkillsShowcase reduced-motion switching (issue 2)

**Before (bug):**
- On mount: mousemove listener attached only when not mobile and not reduced motion.
- On media query change to reduced (`reduceMotion = true`): listener was not explicitly removed via the same attach/detach path; tilt was reset and rAF cancelled.
- On media query change back to normal (`reduceMotion = false`): handler only set state/flags in effect state but **did not re-attach** mousemove listener and did not re-enable tilt. Result: tilt stayed broken after reduce -> no-preference.

**After:**
- Added `mouseListenerAttached` guard and explicit `attachMouseListener()` / `detachMouseListener()` helpers.
- Mount attaches listener only when desktop + not reduced (`attachMouseListener()`), matching previous intent.
- Change handler (reduce -> no-preference, `event.matches === false`): sets `reduceMotion = false` and calls `attachMouseListener()` to restore tilt interaction on desktop.
- Change handler (no-preference -> reduce): sets reduced state, resets target/current rotation, detaches mousemove listener, cancels pending rAF, resets `rotateX/rotateY` to 0.
- Cleanup on effect teardown: detaches listener (if attached), cancels rAF, removes media-query listener. No duplicate listeners because attach is guarded by `mouseListenerAttached`.

**Evidence (code):** `src/components/SkillsShowcase.tsx` effect around mousemove/media query handling.

### 3.3 Continuous pulse / reduced-motion CSS (issue 3)

**Observed `animate-*` usage in source:**
- `src/components/TechStack3D.tsx:167` - `animate-pulse` on small "Compiling..." cursor bar (decorative/status).
- `src/components/TechStack3D.tsx:187` - `animate-pulse` on green "Online" status dot (status indicator, opacity/shadow pulse).
- `src/components/Footer.tsx:360` - `animate-pulse` on Sparkles icon near "Built with" button (decorative accent).
- `src/app/globals.css` - `animate-code-rain` and gradient animations are defined/used.
- `src/components/Button.tsx` - `animate-spin` for loading spinner (functional loading state).

**Decision:** Did **not** remove pulse/spin usages. They are small, opacity/transform/compositor-friendly or functional (spinner). Removing them would change intended UI/status feedback without a confirmed reduced-motion violation. Instead, extended the existing reduced-motion media block to disable them when the user requests reduced motion.

**Change:** `globals.css` `@media (prefers-reduced-motion: reduce)` now includes `.animate-code-rain, .animate-pulse, .animate-spin` (in addition to existing gradient animation classes). This covers the remaining continuous pulse/spin animations under reduced motion.

## 4. Contrast investigation / correction (issue 4)

### 4.1 Method / evidence

- Used source inspection of reported areas (Hero, About, Footer modal, Process/ReadyToStart/Contact) and actual Tailwind color values.
- Calculated WCAG contrast ratios against page background `#0D1117` (`rgb(13,17,23)`) using sRGB-relative luminance.
- Cross-checked Mission 10F note: raw 10D desktop run had 16 contrast failures including hero copy 3.32:1 and hero stats 2.68:1; fresh 10F Lighthouse contrast audit passed; settled axe incomplete.

### 4.2 Calculated contrast values (background #0D1117)

| Token / color | RGB | Contrast vs #0D1117 | WCAG AA normal text (4.5:1) |
|---|---:|---:|---|
| white | 255,255,255 | 18.92 | Pass |
| gray-300 | 209,213,219 | 12.84 | Pass |
| gray-400 | 156,163,175 | 7.45 | Pass |
| gray-500 | 107,114,128 | 3.91 | **Fail** |
| gray-600 | 75,85,99 | 2.50 | **Fail** |
| primary | 6,182,212 | 7.79 | Pass |
| primary-light | 34,211,238 | 10.47 | Pass |
| secondary | 129,140,248 | 6.34 | Pass |
| green-500 | 34,197,94 | 8.31 | Pass |
| pink-500 | 236,72,153 | 5.37 | Pass |

Useful mapping for the 10D numbers: ~3.30:1 corresponds to a gray around rgb(102,102,102); ~2.66-2.70:1 corresponds to ~rgb(88-89,88-89,88-89). These are much darker than Tailwind gray-500 (3.91:1) and gray-400 (7.45:1).

### 4.3 Findings

**Confirmed source-level failures (fixed):**
- `src/components/About.tsx` experience card icon default: `text-gray-500` on dark card/background context = **3.91:1** (fails AA). Fixed to `text-gray-400` (**7.45:1**).
- `src/components/About.tsx` experience card description default: `text-gray-500` = **3.91:1** (fails AA). Fixed to `text-gray-400` (**7.45:1**). Hover-only color lift was not sufficient as the default/rest state.
- `src/components/Footer.tsx` "Built With" modal: external-link icon and category/footnote labels used `text-gray-500` = **3.91:1** (fails AA) in default state. Fixed labels/icons to `text-gray-400` (**7.45:1**) and description text to `text-gray-300` (**12.84:1**) for clear readability.

**Hero/stat contrast (reported by 10D, not reproduced as settled source failure):**
- `src/components/Hero.tsx` hero paragraph uses `text-gray-400` on `#0D1117` = **7.45:1** (passes AA).
- Hero stat labels use `text-gray-400` = **7.45:1** (passes AA).
- Hero stat values use white-to-gray gradient text; white is 18.92:1 and gray-400 endpoint is 7.45:1.
- The 10D raw failures (3.32:1 / 2.68:1) are consistent with text being sampled at very low opacity during animation/transient paint (e.g. ~40-60% effective gray on dark bg gives ~2.7-3.4:1), not with the settled source colors. This also matches 10F: fresh Lighthouse contrast audit passed, axe was incomplete/settled scan inconclusive.
- I did **not** change Hero copy colors/opacity design. The settled/default source state is already compliant; changing it would risk degrading the intended visual hierarchy without evidence of a settled-state failure.

**Other low-contrast notes (not changed):**
- No other `text-gray-500/600` found in Hero/Contact/ReadyToStart/Process source.
- Some decorative/background layers use low-opacity whites by design (glows, noise, background text) and are not readable body text.

## 5. Decorative content / assistive technology (issue 5)

Spot check (source):
- `src/components/CodeRain.tsx` root decorative container remains `aria-hidden="true"` with `pointer-events-none select-none` (confirmed).
- Process/ReadyToStart/About duplicate/blur decorative text layers inspected in prior missions remain aria-hidden where present (no new decorative text added by 11B).
- No real AT-hidden-content miss found in touched files; no code changes needed for issue 5.

## 6. Checks run

| Check | Result |
|---|---|
| `npx tsc --noEmit` | Pass (exit 0). |
| `npm run lint` | Pass (exit 0), 3 pre-existing warnings unchanged: `FullScreenSection.tsx` unused `tiltX`, `PostCard.tsx` effect deps, `TechStack3D.tsx` unused `context`. |
| `npm run build` | Pass (exit 0, static export build completed; sitemap postbuild ran). |
| Public sitemap/robots hash backup/restore around build | Backed up and restored. Hashes verified equal to baseline: `robots.txt` `71864874EFEDCAF0...`, `sitemap.xml` `FB5726B8E117631D...`, `sitemap-0.xml` `85CDF5850DAB91F4...`. |

## 7. Checks not run / limitations

- No browser/manual keyboard traversal was executed in this environment (no interactive browser session used). Escape/focus restoration/visible focus ring need real browser QA.
- No screen-reader pass (NVDA/VoiceOver) was run.
- No mobile device/emulator QA run.
- No Lighthouse/axe rerun in this mission (contrast evidence is source-value based; 10F already recorded fresh Lighthouse contrast audit pass but settle/animation ambiguity remains).
- Did not run production/dev server for visual QA.

## 8. Residual risks / next action

- **Browser QA needed (06-qa-engineer):** verify mobile menu toggle has visible keyboard focus on Tab; verify Escape closes menu and returns focus to toggle; verify activating a menu link closes menu and restores focus to toggle; verify ARIA states (`aria-expanded`, overlay visibility/`aria-hidden`) during open/close.
- **Motion QA needed:** on desktop, toggle OS/browser reduced-motion reduce -> no-preference and confirm SkillsShowcase card tilt re-attaches; toggle back to reduce and confirm tilt stops and transform resets. Confirm no duplicate mousemove handling/rAF leak after repeated toggles.
- **Contrast follow-up:** Hero 10D contrast failures look transient/animation-sample related, but only a real browser settled-state audit can conclusively rule them out. If QA still sees transient low-contrast text during animation, prefer ensuring initial/settled paint is readable without flattening design (not a blanket opacity change).
- **Remaining gray-500 usages outside touched scope:** none found in Hero/Contact/ReadyToStart/Process; About/Footer confirmed cases fixed. Any future component should avoid gray-500 body text on #0D1117.
- **Next action:** Mission 11C/QA pass for keyboard/mobile/reduced-motion browser verification; then commit only approved mission files on `optimization/webtera-performance` per AGENTS workflow.

## 9. Files changed by this mission

- `src/components/Navbar.tsx`
- `src/components/SkillsShowcase.tsx`
- `src/components/About.tsx`
- `src/components/Footer.tsx`
- `src/app/globals.css`
- `docs/reports/MISSION-11B-ACCESSIBILITY.md`

No `src/app/page.tsx` changes. No deps/lockfiles/public assets changed.