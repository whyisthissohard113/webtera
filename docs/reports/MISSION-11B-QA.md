# Mission 11B - independent accessibility QA

Date: 2026-12-15
Branch: `optimization/webtera-performance` (verified)
QA role: independent validator / read-only source and config
Verdict: **PASS** (non-blocking observations recorded below)

## 1. Scope and method

Validated the Mission 11B implementation without editing application code. Required context read first: `AGENTS.md`, `docs/reports/MISSION-11B-ACCESSIBILITY.md`, `docs/reports/MISSION-11A-LAYOUT-STABILITY.md`, plus the shared project status/tasks/handover records. Source and diff were reviewed read-only.

Environment:
- Windows/PowerShell, Node v24.20.0.
- Chrome: `C:\Program Files\Google\Chrome\Application\chrome.exe`, headless CDP, reported build `Chrome/158.0.8127.108`.
- Local production server: `npm run start -- -p 34200`, HTTP 200 on `http://127.0.0.1:34200/`.
- Evidence directory: `%TEMP%\opencode\mission11\11b-qa\` (`evidence.json`, logs, 10 PNG screenshots, CDP harness `cdp-qa.cjs`).

Keyboard and pointer interactions used CDP `Input.dispatchKeyEvent` / `Input.dispatchMouseEvent`. The first exploratory Enter dispatch used a key event without a text payload and did not activate the button; this was a harness dispatch artifact, not an application defect. The recorded open/close/link flows use permitted CDP mouse activation of the toggle, with real Tab and Escape key events retained for focus and close semantics.

## 2. Check results

| # | Check | Result | Core evidence |
|---:|---|---|---|
| 1 | `npx tsc --noEmit`, `npm run lint` | **Pass** | Both exit 0; lint has exactly the 3 pre-existing warnings. |
| 2 | Production build/start, crawler hash restore | **Pass** | Build exit 0; server HTTP 200; all three baseline hashes restored. |
| 3 | Mobile toggle keyboard focus and visible indicator | **Pass** | Tab 1 = Home link, Tab 2 = toggle; `:focus-visible` true; cyan 4px ring plus #0D1117 offset in computed `box-shadow`. |
| 4 | Menu open/close semantics and Escape | **Pass** | `aria-expanded` true/false; target `#mobile-menu` exists; overlay flex/opacity 1/`aria-hidden=false`, then display none/`aria-hidden=true`; focus returns to toggle. |
| 5 | Focus restoration on link and Contact mail action | **Pass** | Both close the menu and leave `document.activeElement` as the toggle button. |
| 6 | SkillsShowcase reduced-motion switching both directions | **Pass** | Reduce → no-preference → reduce without reload; tilt absent, applied, then reset. Media-query change events recorded. |
| 7 | Reduced-motion pulse suppression | **Pass** | All 3 `.animate-pulse` nodes: `animation-name: none` under reduce, `pulse` / `2s` in normal mode. |
| 8 | Contrast spot checks | **Pass** | Fixed text nodes are ≥7.27:1 against `#0D1117`; hero settled colors are ≥7.27:1. |
| 9 | Decorative `aria-hidden` | **Pass** | CodeRain root and About/Process duplicate blur spans carry `aria-hidden="true"`. |
| 10 | Console errors across flows | **Pass** | 0 console errors/exceptions, 0 failed or ≥400 network events. Four pre-existing page-load GSAP warnings only. |

### 2.1 Static validation and build

Commands and logs:
- `npx tsc --noEmit` → exit 0 (`%TEMP%\opencode\mission11\11b-qa\tsc.log`, empty output).
- `npm run lint` → exit 0 (`lint.log`), `3 problems (0 errors, 3 warnings)`:
  - `src/components/FullScreenSection.tsx:39` unused `tiltX`.
  - `src/components/PostCard.tsx:53` `react-hooks/exhaustive-deps`.
  - `src/components/TechStack3D.tsx:19` unused `context`.
- `npm run build` → exit 0 (`build.log`), static export and `next-sitemap` completed.

Crawler files were backed up before the build and restored afterwards. Hash evidence (`public-hashes-before-build.txt` and `public-hashes-after-restore.txt`):
- `public/robots.txt` `71864874EFEDCAF0E2439DA459ED8BE1F09C7C9068221F0A4C610E1DE823835F`.
- `public/sitemap.xml` `FB5726B8E117631D03CE309494576F4D92855C947C4F0523538B4276F5840207`.
- `public/sitemap-0.xml` `85CDF5850DAB91F41378BC268762C5C87063037EDED83A710F917C1C49885594`.

Server check: `Invoke-WebRequest http://127.0.0.1:34200/` returned `HTTP_STATUS=200`, content length 111824, with expected Next security headers. The temporary server was stopped after evidence collection.

### 2.2 Mobile menu keyboard/focus (390x844)

Initial state:
- Toggle exists, `aria-label="Toggle mobile menu"`, `aria-expanded="false"`, `aria-controls="mobile-menu"`.
- `#mobile-menu` exists with inline `display:none` and `aria-hidden="true"`.

Real CDP Tab traversal after blurring the body:
1. Tab 1 → `A[aria-label="Home"]`.
2. Tab 2 → `BUTTON[aria-label="Toggle mobile menu"]`.

Focus-visible evidence on the toggle:
- `document.activeElement === button`: true.
- `button.matches(':focus-visible')`: true.
- `outlineStyle: none` (intentional mouse-focus suppression), but computed `boxShadow`:
  `rgba(0,0,0,0) 0 0 0 0, rgba(0,0,0,0) 0 0 0 0, rgb(13,17,23) 0 0 0 2px, rgb(6,182,212) 0 0 0 4px, rgba(0,0,0,0) 0 0 0 0`.
- CSS vars: `--tw-ring-shadow: 0 0 0 calc(2px + 2px)#06b6d4`, `--tw-ring-offset-shadow: 0 0 0 2px#0d1117`, `--tw-ring-color: #06b6d4`, `border-radius: 6px`.

Screenshot: `11b-mobile-01-keyboard-focus-ring.png`.

### 2.3 Menu open/close and Escape

After CDP mouse activation of the toggle:
- `aria-expanded="true"`.
- `aria-controls` target `mobile-menu` exists.
- Overlay: `display: flex`, `visibility: visible`, `opacity: 1`, `clipPath: circle(150% at 100% 0%)`, `aria-hidden="false"`.
- Focus remained on the toggle.

After real CDP Escape:
- `aria-expanded="false"`.
- Overlay `display: none`, `aria-hidden="true"`.
- `document.activeElement` is `BUTTON[aria-label="Toggle mobile menu"]`.

Screenshots: `11b-mobile-02-menu-open.png`, `11b-mobile-03-after-escape.png`.

### 2.4 Link and Contact focus restoration

Menu link "Our Story" (`href="#about"`), clicked with CDP mouse at `(195, 268)`:
- `aria-expanded="false"`, overlay `display:none`, `aria-hidden="true"`.
- Focus returned to toggle: `activeElementIsToggle: true`, tag `BUTTON`, label `Toggle mobile menu`.
- Navigation/scroll: `location.hash="#about"`, `scrollY=782`.

Contact mail action (`#mobile-menu a[href="#contact"]`), clicked with CDP mouse at `(279, 584)`:
- `aria-expanded="false"`, overlay `display:none`, `aria-hidden="true"`.
- Focus returned to toggle: `activeElementIsToggle: true`, tag `BUTTON`, label `Toggle mobile menu`.
- Actual scroll behavior: `scrollY=11386`. `location.hash` remained `#about` because the handler calls `preventDefault()` and `scrollIntoView()` without rewriting the hash; this is not a focus-restoration failure.

Screenshots: `11b-mobile-04-after-link.png`, `11b-mobile-05-after-contact-action.png`.

### 2.5 SkillsShowcase reduced-motion switching (1440x900)

The desktop page was loaded with `prefers-reduced-motion: reduce`, then emulation switched to `no-preference` and back to `reduce` **without reload**. A `window.__qaNavToken` based on `performance.timeOrigin` was unchanged at all three samples (`true`).

- Initial reduce: `matchMedia(...).matches=true`; content `getComputedStyle().transform = none`, inline transform empty. After CDP mouse movement over the visible card: no tilt.
- Switch to no-preference: media-query event `{matches:false}` recorded. After the same CDP mouse movement: inline transform `rotateY(3.53951deg) rotateX(3.47808deg)`; computed transform `matrix3d(0.998092, 0, -0.0617367, 0, 0.00374537, 0.998158, 0.060551, 0, 0.061623, -0.0606667, 0.996254, 0, 0, 0, 0, 1)`.
- Switch back to reduce: media-query event `{matches:true}` recorded (full event log `false@t=3241`, `true@t=4664`). After mouse movement at a different card point: computed transform `matrix(1, 0, 0, 1, 0, 0)`, inline `translate(0px, 0px)` — rotation reset.

No console errors occurred in the motion phase (`consoleErrorsInMotionPhase: []`).

Screenshots: `11b-motion-01-reduce-no-tilt.png`, `11b-motion-02-no-preference-tilt.png`, `11b-motion-03-back-to-reduce-reset.png`.

### 2.6 Reduced-motion pulse

Three `.animate-pulse` elements were found (TechStack3D compiling cursor, TechStack3D online dot, Footer Sparkles):
- Under reduce: computed `animationName` = `none`, `animationDuration = 0s` for all three.
- Under normal: computed `animationName` = `pulse`, `animationDuration = 2s` for all three.

### 2.7 Contrast spot check

Chrome/Tailwind v4 returned computed colors in `lab()` form; actual sRGB was obtained by canvas conversion. Ratios use sRGB relative luminance against `#0D1117` (`rgb(13,17,23)`) and an effective opacity chain.

| Element | Computed CSS color | Canvas RGB | Effective opacity | Ratio vs #0D1117 | Result |
|---|---|---|---:|---:|---|
| Hero paragraph (settled) | `lab(65.9269 -0.832707 -8.17474)` | `rgb(153,161,175)` | 1 | 7.27:1 | Pass AA |
| Hero stat label: Years Experience | same | `rgb(153,161,175)` | 1 | 7.27:1 | Pass AA |
| Hero stat label: Projects Completed | same | `rgb(153,161,175)` | 1 | 7.27:1 | Pass AA |
| Hero stat label: Client Satisfaction | same | `rgb(153,161,175)` | 1 | 7.27:1 | Pass AA |
| About experience icon (default) | same | `rgb(153,161,175)` | 1 | 7.27:1 | Pass AA |
| About experience description (default) | same | `rgb(153,161,175)` | 1 | 7.27:1 | Pass AA |
| Footer modal icon (default) | same | `rgb(153,161,175)` | **0** | N/A (hidden) | Not a visible-text failure |
| Footer modal icon (library hover) | `rgb(6,182,212)` | `rgb(6,182,212)` | 1 | 7.79:1 | Pass AA |
| Footer modal category "Framework" | `lab(65.9269 -0.832707 -8.17474)` | `rgb(153,161,175)` | 1 | 7.27:1 | Pass AA |
| Footer modal description "React framework for production" | `lab(85.1236 -0.612259 -3.7138)` | `rgb(209,213,220)` | 1 | 12.85:1 | Pass AA |

Notes:
- The earlier report's theoretical `gray-400` sRGB value was `rgb(156,163,175)` / 7.45:1; the served Tailwind color resolves slightly differently in Chrome at `rgb(153,161,175)` / 7.27:1. It still clears AA normal text.
- The fixed footer external-link icon is intentionally `opacity:0` at rest and becomes `text-primary` on hover; its changed `text-gray-400` base color is therefore not visible in the default state. No low-contrast visible text was found in the modal.

Screenshots: `11b-contrast-01-built-with-modal.png`, `11b-contrast-02-built-with-modal-icon-hover.png`.

### 2.8 Decorative `aria-hidden`

- CodeRain: animated column found; closest aria-hidden root found with `aria-hidden="true"` and class `absolute inset-0 overflow-hidden pointer-events-none select-none`; 12 animated columns.
- About duplicate blur spans: 2, text `project` and `story.`, both `aria-hidden="true"`.
- Process duplicate blur span: 1, text `Real results.`, `aria-hidden="true"`.
- Bonus ReadyToStart hidden spans: 2 (`CODE.`, `CONQUER.`), also aria-hidden.

### 2.9 Console/network

- Total console events: 4 warnings, 0 errors, 0 exceptions.
- Warnings: `GSAP target .badge-react not found` and `GSAP target .badge-flash not found`, twice each, emitted on page load in `motion-load-reduce`.
- Source of these warnings is pre-existing `src/components/TechStack3D.tsx:37` and `:45`; that file is not part of the Mission 11B diff. They did not occur during motion toggles and are not console errors.
- Network capture: 0 failed requests, 0 HTTP ≥400 responses.

## 3. Defects found

No Mission 11B defect found at the required severity level. Observations, none classified as defects:
- The Contact mail action closes the menu and restores focus but does not rewrite `location.hash` (it scrolls to `#contact` via `preventDefault()` + `scrollIntoView()`).
- The footer library external-link icon is hidden at rest (`opacity:0`) and turns primary on hover; its gray-400 base color is not exposed as visible text in the default state.
- Pre-existing GSAP target-not-found warnings remain on page load; source is outside Mission 11B scope.

## 4. Residual risks and limitations

- No physical mobile device or screen reader (NVDA/VoiceOver) pass; CDP emulation and computed-style evidence were used.
- No production/Vercel domain verification and no Lighthouse rerun in this QA mission.
- Screenshots were captured for comparable evidence but were not visually inspected by this model; pass decisions rely on DOM/computed-style evidence.
- Tailwind v4 serves `lab()`/`oklab()` computed colors; ratios above use canvas-derived sRGB. Other engines may resolve slightly different values, but the sampled values remain comfortably above AA.
- An unrelated untracked `docs/reports/MISSION-11C-SEO-AUDIT.md` appeared in `git status` during this session. It was not read, modified, staged or committed by this QA mission.

## 5. Files modified by this QA mission

- `docs/reports/MISSION-11B-QA.md` only.

No application source, config, dependency, lockfile or public file was edited. Git status still shows the pre-existing 11A/11B working-tree changes and the separately created 11C SEO report; none were touched by QA. No commit, push, deploy or install was performed.

## 6. Next action

Hand back to the responsible worker: Mission 11B browser QA is complete and passes. Release remains gated by the existing production/legal items. Optional separate follow-up: suppress the pre-existing TechStack3D GSAP badge warnings if clean console output is required.