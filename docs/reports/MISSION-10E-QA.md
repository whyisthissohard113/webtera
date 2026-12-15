# Mission 10E - QA verification

Date: 2026-12-15
Branch: `optimization/webtera-performance`
Commit: `22aceea8c7547e0217753f1b0015e2a1f03296eb` (`Mission 10D: replace axios with fetch and remove the dependency`)
Status: **local QA verification complete; conditional pass (no blocker/major defects found). Not a production check. No deploy, no merge, no source/config change.**

## 1. Scope and limits

Verification-only recheck of Mission 10A-10D on the pushed local tree. The only file written by this QA pass is this report. No application source, config, manifest, lockfile, public asset, dependency, or Git history was modified.

Not possible / not claimed:
- Real Resend delivery (`RESEND_API_KEY` unset) - contact success was verified only with a mocked 200 in a real browser.
- Real dev.to image fetch (`DEVTO_USERNAME` unset) - no post cards/images rendered.
- Deployed Vercel/runtime/installer evidence.
- Human visual sign-off (screenshots/DOM geometry only).
- Full screen-reader pass / real-device reduced-motion pass.

## 2. Environment

- Windows 11, PowerShell, Node v24.20.0, npm 11.19.0.
- Next.js 16.5.0, React 19.2.0, Tailwind 4.1.17, Lighthouse 13.6.0 (`npx`), Chrome `C:\Program Files\Google\Chrome\Application\chrome.exe`, sharp 0.35.6 (via Next).
- Evidence dir: `%TEMP%\opencode\mission10\10e\` (Lighthouse JSON + browser probes). Existing baselines reused: `%TEMP%\opencode\mission10\10c-*.json`, `10d-*.json`, `net-*.json`, `10d\contact-mock.mjs`.

## 3. Verification table

| Check | Command / method | Result |
|---|---|---|
| Git state | `git status --short`; `git log -1 --oneline`; `git branch --show-current`; `git rev-parse HEAD origin/optimization/webtera-performance` | Clean worktree before QA; branch `optimization/webtera-performance`; HEAD == origin `22aceea`. |
| Clean install | `npm ci --no-audit --no-fund` | exit 0; 372 packages added (3m). npm warned only about `unrs-resolver@1.11.1` install-script allowlist (known). |
| Dependency surface | `npm ls --depth=0`; `npm ls axios`; package.json check | `axios` absent (empty). `three`/`@react-three/fiber`/`@react-three/drei` absent. Direct deps unchanged except Mission 10D removal of axios. |
| Prod audit | `npm audit --omit=dev --json` | exit-code audit reported 0: `{"info":0,"low":0,"moderate":0,"high":0,"critical":0,"total":0}`. |
| Full audit | `npm audit --json` | 7 findings (2 moderate / 5 high), same names as 10A/10D: `@humanfs/node`, `ajv`, `brace-expansion`, `flatted`, `js-yaml`, `minimatch`, `picomatch` (dev/build chain only). |
| TypeScript | `npx tsc --noEmit` | exit 0. |
| Lint | `npm run lint` | exit 0; 3 pre-existing warnings (`ReadyToStart.tsx` unused `context`, `TechStack3D.tsx` unused `context`, `useNearViewport.ts` react-hooks/refs). |
| Build | `npm run build` (with public-file backup/restore) | exit 0. CSS `1qmnofowkp0l3.css` 85,685 B (only CSS). 25 JS chunks. No `AxiosError`/`isAxiosError` strings in chunks; only footer credit string `https://axios-http.com` remains in `0vsvhg_pr9wmq.js` (content, not runtime). Public files restored and verified: `robots.txt` `71864874EFEDCAF0` (127 B), `sitemap.xml` `FB5726B8E117631D` (187 B), `sitemap-0.xml` `85CDF5850DAB91F4` (840 B). |
| Serve / SSR | `npm run start -- -p 34001`; `Invoke-WebRequest /` | HTTP 200, 111,825 B, 0 preconnect links, 2 font preloads, 3 preloads total, CSS `1qmnofowkp0l3.css` present. Hero/section content present in HTML (about/process/contact ids; hero copy "scalable solutions" / "software & web"). |
| Contact live contract | POST /api/contact (valid / invalid / 40k / GET) | valid JSON -> 500 `{"error":"Failed to send email"}` (no RESEND_API_KEY, expected generic); invalid email -> 400 `{"error":"Invalid contact details"}`; 40,000-byte message -> 413 `{"error":"Request is too large"}`; GET -> 405. |
| Contact browser flows (mocked) | CDP Fetch interception via `10d\contact-mock.mjs` against `:34001` (200/400/500) | 200: payload `{"name":"QA Tester","email":"qa@example.com","message":"Testing the fetch submission path after removing axios.","privacy":true}`, `Content-Type: application/json`, UI shows "Message Sent!" and form replaced, 0 console errors. 400: "Check your contact details and try again.", form intact. 500: "Something went wrong. Please try again.", form intact. No real Resend call. |
| Desktop geometry (1340x940) | CDP DOM probe | `scrollWidth` 1356, `clientWidth` 1314, `innerWidth` 1324, `docHeight` 13062, overflow 32 px. Sections: about 1449px, process 890px, services 6760px, ready 1152px, contact 1673px, footer 411px (ordered, no overlap/gap). H1 present. 0 console errors. |
| Mobile geometry (412x823) | CDP DOM probe | `scrollWidth` 412, `innerWidth` 412, `docHeight` 13312, overflow 0. Sections: about 2464px, process 1237px, services 6584px, ready 508px, contact 1124px, footer 618px. 0 console errors. |
| Keyboard / nav | CDP keyboard + click checks | First Tab -> `a[href="/"]` (Home) with visible outline (`outline: rgb(16, 16, 16) auto 1px`). Next 11 tabs traverse Our Story / How We Work / Expertise / Posts / Let's Talk / Start a Project / How We Work / FRONTEND / BACKEND / WEB3 / AI. Mobile menu button exposes `aria-expanded=false`, `aria-controls=mobile-menu`; open => expanded true, display flex, aria-hidden false, 8 links; close => expanded false, display none, aria-hidden true. |
| Reduced motion | CDP emulation `prefers-reduced-motion: reduce` | `totalAnims=3`, `gradient=0`, `codeRain=0` (only `pulse`). Gradient text still paints (sample: "software & web." / "project" / "project", `background-image` linear-gradient, `background-clip: text`, `animation:none`, non-zero rects). No gradient/code-rain motion. |
| Normal motion (control) | CDP normal load | `totalAnims=21`, `gradient=18`, `codeRain=0`, names `gradient`,`pulse`; confirms reduced-motion check is meaningful. |
| Console errors | Desktop/mobile/reduced/keyboard probes + 3 contact flows | 0 unexpected console errors / 0 exceptions in all captured runs. Server-side "Contact email service configuration is missing." observed only on live 500 contract test (expected; not browser console). |
| Lighthouse (interleaved) | 6 runs: mobile/desktop/mobile/desktop/mobile/desktop, perf+a11y+BP+SEO, headless new | See section 4. All a11y/BP/SEO 100. CLS 0 on all runs. Console errors 0 on all runs. No a11y < 100 and no CLS > 0 reproduced. |
| Preservation / security | source+build+headers checks | `/privacy` 200 (draft/review text present). Contact form keeps privacy checkbox + `/privacy` link. No Iubenda/GA/GTM/Vercel Analytics/Speed Insights strings in source/public/built JS. `next.config.ts` keeps `dangerouslyAllowSVG:false`, image `contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;"`, `maximumRedirects:0`, immutable cache headers. Response headers include `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` (no CSP response header - pre-existing). `og-image.jpg` 52,713 B / 1200x630 served as `image/jpeg`, `public, max-age=31536000, immutable`. |
| 10B/10C/10D regression sweep | `rg`/build artefact checks | 10B: `aria-hidden="true"` present on decorative duplicates (About x2, DevToPostsHeader, ReadyToStart x2, Process x2) and CodeRain container (8 matches); mobile menu `aria-expanded`/`aria-controls` wired; reduced-motion block in `globals.css`; SkillsShowcase reduced-motion guard present. 10C: 0 preconnects, `@source not "../../docs";` in `globals.css`, PostCard `loading="lazy"` (no `fetchPriority`), `og-image.jpg` 52,713 B. 10D: Contact uses `fetch` (`/api/contact`) and contains no axios import; axios package absent. |

## 4. Lighthouse (local, interleaved; not production)

Runs saved under `%TEMP%\opencode\mission10\10e\` (`10e-mobile-1..3.json`, `10e-desktop-1..3.json`).

| Run | Perf | A11y | BP | SEO | FCP ms | LCP ms | TBT ms | CLS | Bootup ms | Main-thread ms | Unused JS B | Req | Bytes | Console errs | benchmarkIndex |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| mobile-1 | 68 | 100 | 100 | 100 | 1406 | 1406 | 3676 | 0 | 4160 | 13725 | 22885 | 29 | 372294 | 0 | 794.0 |
| desktop-1 | 70 | 100 | 100 | 100 | 445 | 445 | 725 | 0 | 746 | 2956 | 23364 | 31 | 372294 | 0 | 903.0 |
| mobile-2 | 69 | 100 | 100 | 100 | 1306 | 1306 | 2304 | 0 | 3937 | 11770 | 22932 | 29 | 372294 | 0 | 798.5 |
| desktop-2 | 68 | 100 | 100 | 100 | 470 | 470 | 867 | 0 | 712 | 3202 | 22946 | 31 | 372294 | 0 | 1072.5 |
| mobile-3 | 71 | 100 | 100 | 100 | 1290 | 1290 | 1939 | 0 | 3512 | 10807 | 22932 | 29 | 372294 | 0 | 932.0 |
| desktop-3 | 67 | 100 | 100 | 100 | 488 | 488 | 1036 | 0 | 669 | 2969 | 23258 | 31 | 372294 | 0 | 803.5 |

Medians (min-max):
- Mobile: Perf **69 (68-71)**, FCP/LCP **1306 ms (1290-1406)**, TBT **2304 ms (1939-3676)**, CLS **0**, bootup **3937 ms (3512-4160)**, main-thread **11770 ms (10807-13725)**, unused JS **22932 B**, req **29**, bytes **372294 B**, benchmarkIndex **798.5 (794-932)**.
- Desktop: Perf **68 (67-70)**, FCP/LCP **470 ms (445-488)**, TBT **867 ms (725-1036)**, CLS **0**, bootup **712 ms (669-746)**, main-thread **2969 ms (2956-3202)**, unused JS **23258 B (22946-23364)**, req **31**, bytes **372294 B**, benchmarkIndex **903 (803.5-1072.5)**.

Comparison (local context only): 10C medians were mobile perf 67 / LCP 1279 / TBT 3997 / bytes 393124 (bench 832-951) and desktop perf 74 / LCP 431 / TBT 523 / bytes 393124. 10D medians were mobile perf 69 / LCP 1221 / TBT 3169 / bytes 372292 and desktop perf 67 / LCP 466 / TBT 852 / bytes 372292. The 10E byte/unused-JS/request values match 10D (the expected effect of the axios removal). TBT/LCP/perf swings remain within host variance; **no performance-score or TBT win is claimed**.

The 10D one-offs did **not** reproduce: no CLS > 0 (desktop CLS 0 in all 3 runs; no `section#process` shift observed) and no accessibility < 100.

## 5. Findings

| Severity | Finding | Evidence |
|---|---|---|
| Minor | Desktop headless layout probe shows 32 px horizontal overflow (`scrollWidth 1356` vs `innerWidth 1324`, 1340x940). Overflowing nodes are decorative/animated absolute elements (hero blur circle, ReadyToStart background, Process marquee `CODE • COFFEE • INNOVATION • CREATIVITY • PASSION •` at 14445 px wide) plus a CTA shimmer layer. Mobile overflow is 0. No broken section/order/overlap observed; impact appears cosmetic/offscreen. | `10e/desktop.json`, `10e/h1-overflow.json`. |
| Minor | The 10D/10C expected section-id naming in handover text (`skills` / `readyToStart` / `posts`) does not match actual DOM ids (`services`, `ready`, no posts rendered without `DEVTO_USERNAME`). This is a documentation expectation mismatch, not a runtime regression; sections render in order and nav anchors work. | `10e/desktop.json`, `10e/mobile.json`, rendered HTML ids. |
| Nit | Footer credit still links to `https://axios-http.com` and built `0vsvhg_pr9wmq.js` contains that URL string. Axios runtime is removed; this is stale marketing copy, not a dependency/runtime issue. | `rg` + chunk string check. |
| Nit | No CSP response header from `next start` (only image `contentSecurityPolicy` in next.config). Pre-existing; unchanged by Mission 10. | response header probe. |

No blocker or major defect found.

## 6. Evidence artifacts

`%TEMP%\opencode\mission10\10e\`:
- `10e-mobile-1.json` SHA256 prefix $(3A6CD7E28727B797) (673929 B)
- `10e-mobile-2.json` `28D43AEB4F94AF23` (666979 B)
- `10e-mobile-3.json` `560C127096B1C6E4` (669684 B)
- `10e-desktop-1.json` `875D8838FEA1212F` (659889 B)
- `10e-desktop-2.json` `4D12688E0F8D636A` (694941 B)
- `10e-desktop-3.json` `3EEA113BA5F1C74C` (674187 B)
- `desktop.json`, `mobile.json`, `reduced.json`, `normal-motion.json`, `keyboard.json`, `tab.json`, `h1-overflow.json`, `probe-desktop.json`
- `audit-prod.json`, `audit-full.json`

Baselines referenced (existing): `%TEMP%\opencode\mission10\10c-mobile-*.json`, `10c-desktop-*.json`, `10d-mobile-*.json`, `10d-desktop-*.json`, `net-final.json`, `net-10d-final2.json`, `10d\contact-mock.mjs`.

## 7. Residual risks / open gates (unchanged)

- Privacy `/privacy` is still a draft; legal review/publication decision required before treating as final.
- Vercel runtime/installer evidence, env cleanup (`NEXT_PUBLIC_IUBENDA_POLICY_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `STATUS_API_SECRET`), status firewall rule retirement, and desktop-tracker retirement confirmation remain owner/operator actions.
- WT-13 release gate remains open: dependency findings (now reduced; only dev-chain audit findings remain), contact rate limiting, patched rollback target, preview smoke, and explicit deploy approval.
- Performance: mobile TBT remains high (~2.3 s median here) with host variance; root causes remain Next/React hydration + GSAP/ScrollTrigger + style/layout cost. No redesign/delay hack applied.
- Mission 01/10D noted unused deps (`@lottiefiles/react-lottie-player`, `react-intersection-observer`, `@floating-ui/react` still in optimizePackageImports) remain pending explicit owner approval.
- Real Resend delivery and dev.to cover-image rendering were not exercised.

## 8. Verdict / next action

**Verdict:** Mission 10E QA verification passes locally with no blocker/major findings. Mission 10A-10D changes are present and behaved as expected: axios removed/fetch contact path works (mocked), reduced-motion disables gradient/code-rain loops while preserving gradient text, menu ARIA wired, no tracker strings, no console errors in sampled flows, a11y/BP/SEO 100 and CLS 0 across six interleaved Lighthouse runs.

**Next action (Mission 10 closeout):** run read-only `01-website-auditor` confirmation if desired, then reconcile `docs/project/PROJECT-STATUS.md`, `TASKS.md`, `HANDOVER.md` for Mission 10 (including 10A-10E evidence and the remaining open gates), commit only the Mission 10 closeout reporting/handover files, push, and report. Do **not** deploy, merge, publish `/privacy`, or change infra.