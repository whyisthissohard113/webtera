# Mission 09 - Stage 09F QA

Date: 2026-12-13
Branch: `optimization/webtera-performance`
Base commit: `9299bed` (Mission 08 closeout) plus uncommitted Mission 09 changes
Environment: Windows (win32), Node v24.20.0, npm 11.19.0, Next.js 16.5.0, Lighthouse 13.6.0 via `npx`, Chrome headless
Server under test: `next start -p 33160` serving the production build of the working tree

## 1. Scope and delegation

09F was scoped to verify build, type and lint health, functional smoke, the contact
contract, anchors, keyboard access, animation cleanup and reduced-motion behaviour,
then to capture equivalent Lighthouse runs.

Delegation result:

- `06-qa-engineer` was launched for the QA pass but the provider free-usage limit was
  reached before it produced a report or handover (`ses_da0e0f9c8ffeDg53CFIRhCtKT9`).
  It produced no files.
- QA was therefore executed directly by the orchestrator with the evidence below. No
  result in this report is copied from the failed worker.
- A read-only measurement audit by `01-website-auditor`
  (`ses_d91b2ba92ffejPhxwJ0patOGXc`) independently reproduced the stored per-run values and
  medians, confirmed the desktop-3 outlier and added the source-level findings in section 9.
  The worker changed no files and re-ran no Lighthouse.

## 2. Build, types and lint

| Check | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | exit 0, no output |
| Lint | `npm run lint` | exit 0, 3 warnings, 0 errors |
| Production build | `npm run build` | exit 0, all routes compiled, `next-sitemap` postbuild ran |
| Whitespace | `git diff --check` | clean (only Git LF/CRLF notices) |

Lint warnings (pre-existing, untouched by Mission 09):

1. `src/components/FullScreenSection.tsx` - unused `tiltX`.
2. `src/components/PostCard.tsx` - `rotation` conditional in `useEffect` dependency list.
3. `src/components/TechStack3D.tsx` - unused `context`.

Build guardrail: `next-sitemap` regenerates `public/sitemap.xml` and
`public/sitemap-0.xml` during `postbuild`. All three public files were backed up before
the build and restored byte-for-byte afterwards:

| File | SHA-256 before and after |
| --- | --- |
| `public/robots.txt` | `71864874EFEDCAF0E2439DA459ED8BE1F09C7C9068221F0A4C610E1DE823835F` |
| `public/sitemap.xml` | `FB5726B8E117631D03CE309494576F4D92855C947C4F0523538B4276F5840207` |
| `public/sitemap-0.xml` | `85CDF5850DAB91F41378BC268762C5C87063037EDED83A710F917C1C49885594` |

No dependency or lockfile change is present in `git status`.

## 3. Functional smoke

| Check | Evidence | Result |
| --- | --- | --- |
| `GET /` | 200, 111,954 bytes | pass |
| `GET /privacy` | 200, 23,529 bytes, contains "Privacy", "contact", "draft" | pass |
| `GET /api/status` | 404 (endpoint not present) | expected |
| Hero SSR | `<h1>` "Crafting efficient, scalable solutions in software & web." and hero copy present in server HTML | pass |
| Hero reveal gate | no `style="...opacity: 0..."` on the hero section; computed hero opacity `1` in CDP | pass (Mission 08 fix preserved) |
| Anchors | `id="about"`, `id="process"`, `id="services"`, `id="contact"`, `id="ready"` present in SSR HTML | pass |
| Contact fields | `name`, `email`, `message`, `privacy` controls present in SSR HTML | pass |
| Below-fold content | "How We Work" and "Ready to" section copy and CTA still server-rendered | pass (09D kept content SSR) |
| SEO | Lighthouse SEO 100 in all six runs; title/robots/sitemap unchanged | pass |
| Security header baseline | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, no `X-Powered-By` | pass |
| CSP | no `Content-Security-Policy` header on `next start` | pre-existing, out of scope |
| Trackers | no `googletagmanager`, `google-analytics`, `iubenda`, `vercel/analytics` or `speed-insights` strings in production HTML or `.next/static` chunks | pass (Mission 07 kept) |

## 4. Contact contract

`POST /api/contact` against the production build:

| Case | Status | Body |
| --- | --- | --- |
| `GET` | 405 | framework default |
| Empty object | 400 | `{"error":"Invalid contact details"}` |
| Valid fields, no consent | 400 | `{"error":"Invalid contact details"}` |
| `privacy: false` | 400 | `{"error":"Invalid contact details"}` |
| Invalid email | 400 | `{"error":"Invalid contact details"}` |
| Non-string name | 400 | `{"error":"Invalid contact details"}` |
| Message 5,001 chars | 400 | `{"error":"Invalid contact details"}` |
| Body > 32 KiB | 413 | `{"error":"Request is too large"}` |
| Valid payload, no `RESEND_API_KEY` | 500 | `{"error":"Failed to send email"}` (generic) |

The 500 is the designed generic delivery error; no `.env`/`.env.local` exists in the
checkout, so no email was sent and no provider key was exercised. The success path and
the mocked Resend harness were covered by Mission 08 QA
(`docs/reports/MISSION-08-QA.md`); the route and validation code are unchanged in
Mission 09.

## 5. Keyboard, focus and mobile layout (headless CDP)

Headless Chrome (390x844 mobile emulation) navigated to `/`, waited 6 s, then 12 `Tab`
key presses:

`Home -> Toggle mobile menu -> Start a Project (#contact) -> How We Work (#process) ->
FRONTEND -> BACKEND -> WEB3 -> AI -> DEVOPS -> Start Project (#contact) x3`

- Focus follows the visual navigation order; no trap encountered in the first 12 stops.
- `document.activeElement` starts at `BODY`; no focus is stolen on load.
- Clicking "Toggle mobile menu" reveals the "Our Story" link (menu opens).
- `innerWidth` 390, `document.documentElement.scrollWidth` 390: no page-level
  horizontal scrollbar. The `h1` measures 358 px inside 16 px margins. Elements wider
  than the viewport belong to the clipped tech-card carousel and the decorative
  background marquee and do not extend the document.
- Console errors/exceptions during load and tabbing: 0.

Not verified in a real browser: visible focus ring styling, screen-reader reading order,
contrast of animated gradient text, iOS/Android touch behaviour.

## 6. Reduced motion

Two checks were run.

Lighthouse with `--chrome-flags="--headless --force-prefers-reduced-motion"`
(performance, accessibility, best-practices; single run, n=1, directional only):

`Perf 74, Accessibility 100, Best Practices 100, LCP 1130 ms, TBT 1348 ms, CLS 0,
errors-in-console 0`

(An earlier reduced-motion run was captured with only performance+accessibility, so its
console audit and TBT are not comparable and are not used.)

CDP comparison, same production build, 6 s after navigation:

| Signal | `no-preference` | `reduce` |
| --- | --- | --- |
| `matchMedia('(prefers-reduced-motion: reduce)').matches` | false | true |
| `document.getAnimations().length` | 20 | 20 |
| running animations | 20 | 20 |
| distinct gradient-animated targets | 17 | 17 |
| `h1` visible (opacity, size) | 1, 358x119 | 1, 358x119 |
| console errors | 0 | 0 |

JS-driven motion is gated in code (`SmoothScroll` skips Lenis, `FloatingElements` and
`AnimatedOrb` stay static, `Contact` skips decorative tweens). However, the infinite CSS
animations in `src/app/globals.css` (`.gradient-animated`,
`.gradient-animated-text`, `.gradient-animated-glow`, `animate-code-rain`) ignore the
preference: 20 animations keep running under `reduce`. That is a residual accessibility
and paint-cost gap, recorded in section 9. It is not a regression introduced by Mission
09 (the rules predate it), but the mission did not fix it.

## 7. Animation cleanup verification (static)

| Item | Evidence | Result |
| --- | --- | --- |
| Lenis pauses when tab hidden | `SmoothScroll.tsx` `visibilitychange` handler starts/stops the rAF loop and Lenis | pass |
| Lenis skipped under reduced motion | `matchMedia('(prefers-reduced-motion: reduce)')` early return | pass |
| Pointer effects device-gated | `MouseSpotlight`, `MouseParticles`, `AnimatedOrb` use `(pointer: fine) and (hover: hover)` | pass |
| Floating elements pause offscreen/hidden | IntersectionObserver + `visibilitychange`, per-tween `pause()`/`resume()` | pass |
| Animated orb pause offscreen/hidden | per-tween pause/resume, `IntersectionObserver`, visibility listener, cleanup | pass |
| Contact refresh coalescing | one `ScrollTrigger.refresh()` call site behind a `requestAnimationFrame` guard; image-load refresh listeners removed | pass |
| Decorative Contact tweens | skipped under reduced motion, paused when hidden/offscreen | pass |
| Below-fold decorative work | `useNearViewport` one-shot gate (200 px) for `CodeRain`, ReadyToStart particles/orbs/glows; content remains SSR | pass |
| SkillsShowcase pointer tilt | self-terminating lerp loop; starts on `mousemove` only, desktop only | pass, with two notes in section 9 |
| Console errors | 0 in all six Lighthouse runs and in both CDP sessions | pass |

## 8. Lighthouse smoke summary

Six runs (3 mobile + 3 desktop, Lighthouse 13.6.0, local production build) were captured
for post-change measurement. Per-run values, medians, variance and before/after
comparison are in `docs/reports/MISSION-09-ANIMATION-MAINTHREAD.md`. Headline medians:

- Mobile: Performance 70, Accessibility 100, Best Practices 100, SEO 100, LCP 971 ms,
  TBT 2319 ms, CLS 0, 20 long tasks.
- Desktop: Performance 80, Accessibility 100, Best Practices 100, SEO 100, LCP 430 ms,
  TBT 386 ms, CLS 0, 6 long tasks.

Desktop run 3 scored 73 with TBT 623 ms against 80/386 ms for runs 1-2; the spread is
reported rather than hidden, and the median is the headline. No 60 FPS claim is made:
Lighthouse uses simulated throttling, n=3, loopback, headless.

## 9. Findings and follow-ups

| # | Severity | Finding | Status |
| --- | --- | --- | --- |
| 1 | Medium | 17 mobile / 20 desktop non-composited animations (17/18 from `.gradient-animated*` `background-position-x`, 2 desktop `border-*-color` transitions) still run under `prefers-reduced-motion: reduce`; no CSS reduced-motion override exists | open, pre-existing; recommended next mission |
| 2 | Medium | Decorative blurred overlays duplicate six headings for assistive technology and the About overlay says "developer" where the visible word is "project"; none has `aria-hidden` | open, pre-existing; add `aria-hidden` and fix the text in the next slice |
| 3 | Low | `transition-all` on the navbar and About radio dot animates `border-*-color` (2 non-composited desktop animations) | open, pre-existing |
| 4 | Low | `Navbar` mobile toggle has `aria-label` but no `aria-expanded`/`aria-controls`; Lighthouse axe score does not flag it | open, pre-existing |
| 5 | Low | `SkillsShowcase` tilt loop does not test `prefers-reduced-motion` and sets `rafId = null` after scheduling the next frame, so the effect cleanup can miss one pending frame (it self-terminates) | open, pre-existing; 09D correctly deferred larger changes here |
| 6 | Low | Dead `preconnect` hints to `fonts.googleapis.com`/`fonts.gstatic.com` while fonts are self-hosted via `next/font` | open, pre-existing |
| 7 | Informational | No CSP header from `next start` | open, deployment/Vercel concern |
| 8 | Informational | Desktop variance (73-80 Perf) and mobile `benchmarkIndex` 755-1,479 with a slower-CPU warning mean small deltas are not conclusive | measurement caveat |

## 10. Verdict

Build, types, lint, SSR content, anchors, contact contract, security headers, tracker
absence, keyboard order, mobile menu, layout width and console-error checks pass.
Mission 05/07/08 protections are intact and the hero reveal fix still holds. No
functional regression was found.

QA is a conditional pass: findings 1-3 are pre-existing and outside the approved
Mission 09 file scope, but finding 1 should be scheduled before the animation workstream
is declared complete. No deployment or merge is performed.
