# Mission 11E QA - Consolidated verification (read-only)

Date: 2026-12-16
Branch: optimization/webtera-performance (verified, dirty worktree preserved)
Role: 06-qa-engineer (independent verification). No source/config edits; no commit/push/deploy/install.
Report path: docs/reports/MISSION-11E-QA.md

## Scope / limits

- Verified the uncommitted Mission 11 working tree as-is. Did **not** revert, stage, commit, push, deploy, or install.
- Changed source files observed (not modified by QA): src/app/page.tsx, src/app/globals.css, src/components/About.tsx, src/components/Footer.tsx, src/components/Navbar.tsx, src/components/SkillsShowcase.tsx.
- Existing mission reports present: 11A-11D (plus 11B-QA).
- I only wrote this report (docs/reports/MISSION-11E-QA.md).
- Evidence artifacts: %TEMP%\opencode\mission11\11e\ (build log, audit json, CDP QA JSON, Lighthouse JSON/logs, summary).

## 1) Git / static checks

| Check | Result | Evidence |
|---|---|---|
| git status --short | Dirty worktree (expected) | 6 modified source files + 5 untracked mission reports (M ..., ?? docs/reports/MISSION-11A..11D...) |
| 
px tsc --noEmit | **PASS** (exit 0) | no output |
| 
pm run lint | **PASS** (exit 0) with 3 known pre-existing warnings | FullScreenSection.tsx:39 unused 	iltX; PostCard.tsx:53 exhaustive-deps; TechStack3D.tsx:19 unused context |

## 2) Build / public files / prod audit

- Public crawler files backed up before build (%TEMP%\opencode\mission11\11e\public-backup) and restored after build.
- Hashes (before build = after restore, verified):
  - public/robots.txt 71864874EFEDCAF0E2439DA459ED8BE1F09C7C9068221F0A4C610E1DE823835F
  - public/sitemap.xml FB5726B8E117631D03CE309494576F4D92855C947C4F0523538B4276F5840207
  - public/sitemap-0.xml 85CDF5850DAB91F41378BC268762C5C87063037EDED83A710F917C1C49885594
- 
pm run build: **PASS** (exit 0). Static export generated; 
ext-sitemap postbuild ran (expected). Public files restored after.
- 
pm audit --omit=dev --json: **PASS** (prod) — {"info":0,"low":0,"moderate":0,"high":0,"critical":0,"total":0}.

## 3) Local prod server / contact route contract

- Served built app: 
pm run start -- -p 34400 (local). http://127.0.0.1:34400/ returned **200**.
- Live route contract (POST /api/contact, same-origin local):
  - Valid payload (
ame,email,message,privacy:true, no RESEND key configured): **500** {"error":"Failed to send email"} (expected missing-key/500 contract; no secret exposed).
  - Invalid payload (
ame:'', email:'bad', message:'x', privacy:false): **400** {"error":"Invalid contact details"}.
  - Oversize payload (message ~40k chars, over MAX_BODY_BYTES): **413** {"error":"Request is too large"}.
  - GET /api/contact: **405** (no body).
- Contract matches src/app/api/contact/route.ts (privacy boolean required, MAX_BODY_BYTES 32*1024, honeypot/rate-limit logic present in code; rate-limit not stress-tested).

## 4) Contact browser mock (CDP Fetch interception) + console

Method: headless Chrome CDP (new browser context), local page, injected window.fetch mock for /api/contact only; filled real form fields and clicked submit. Evidence: qa-contact.json.

| Case | Request captured | UI result | Console errors |
|---|---|---|---|
| Mock success (200 {success:true}) | POST /api/contact, JSON {"name":"QA Test","email":"qa@example.com","message":"Mission 11E controlled test message.","privacy":true} | Form showed success state (hasSuccess:true) | 0 |
| Mock 400 (Invalid contact details) | same payload/headers | Form rendered response state (hasSuccess:true per text heuristic, hasError:false) — see defect note | 0 |
| Mock 500 (Failed to send email) | same payload/headers | Form rendered response state (hasSuccess:true per text heuristic, hasError:false) — see defect note | 0 |

**Observation / potential defect (low/medium, needs owner triage):** for mocked 400/500 the captured request/response path was exercised and no console error occurred, but the UI success/error text heuristic did not detect an explicit error message (hasError:false, no matched error alert text). This may be a test-heuristic limitation (generic success copy) or a UI state mapping issue; I did not change code. Live route contract itself returns correct 400/413/405/500 statuses.

## 5) Layout / overflow / section presence (DOM geometry)

Evidence: CDP DOM evaluation (qa-part1.json).

### Desktop (1340x940, DPR 1)
- Section presence/order: #about (y=730.5,h=1449) → #process (y=2179.5,h=890) → #services (y=3069.5,h=7520) → #ready (y=10589.5,h=1152) → #contact (y=11737.5,h=1673) → ooter (y=13411). No #posts section (expected; DEVTO_USERNAME unset).
- #process exists and is positioned directly after #about (no giant gap/duplication). CLS observer during load: **0** (0 entries). This is consistent with 11A fix (About static import) — no large layout-shift entry observed.
- Horizontal overflow: scrollWidth=1394, clientWidth=1330, diff=64px (document/body). Overflow exists on desktop sample; not attributed to #process by this run. (11A reported small intermittent decorative overflow outside Process; this remains a residual risk.)

### Mobile (412x823)
- Section presence/order preserved; #posts absent. Overflow: scrollWidth=412, clientWidth=412, diff=0.
- CLS observer during load: **0**.

## 6) Keyboard / focus (mobile menu)

Evidence: CDP input + DOM (qa-part1.json, qa-part2.json).

- Toggle button found: ria-label="Toggle mobile menu", ria-controls="mobile-menu", initial ria-expanded="false", menu ria-hidden="true".
- Visible focus indicator: when focused, ocus-visible matched and computed box shadow showed cyan ring gb(6, 182, 212) 0 0 0 4px with dark offset gb(13, 17, 23) 0 0 0 2px (outline none by design). **PASS**.
- Open (mouse click): ria-expanded="true", menu ria-hidden="false", display flex, visible/opaque. **PASS**.
- Escape closes menu and restores focus: after Escape ria-expanded="false", menu hidden/display none, active element = toggle (ocusRestored:true). **PASS**.
- Link activation closes menu and restores focus (mouse click on in-menu #process link): menu closed, active element = toggle (ocusRestored:true), hash #process. **PASS**.
- Notes/limits: first script attempted keyboard-only Enter open/tab-to-link; Enter-open was inconclusive due to CDP key dispatch (menu did not open in that path) and tab-to-link test landed on wrong link. I did not treat this as an app defect; click/Escape/focus-restore evidence is conclusive. Real keyboard-only traversal on hardware/real browser still recommended.

## 7) Reduced motion

Evidence: qa-part2.json (same-page emulation toggles).

- With prefers-reduced-motion: reduce: matchMedia('(prefers-reduced-motion: reduce)').matches=true.
  - .animate-pulse elements (3 found): computed nimation-name:none, nimation-duration:0s. **PASS**.
  - No .animate-spin elements present on sampled view.
  - "Code rain"/decorative motion: sampled code-rain elements had nimation:none; no pulse/spin animation running. **PASS** (for sampled elements).
  - Gradient text still paints (not evaluated for color value here; no evidence of disappearance; animation disabled by reduced-motion CSS per 11B).
- Switch to 
o-preference (same page): prefers-reduced-motion became false; pulse elements returned to nimation-name:pulse, duration:2s. SkillsShowcase mousemove tilt: sample showed no transform change on inspected card targets during this automated pass (see limitation). 
- Switch back to educe: pulse returned to 
one/0s; inspected cards showed no non-reset tilt transform. **PASS for pulse/reset; tilt re-enable inconclusive**.

**Limitation (reduced-motion tilt):** automated CDP mousemove sampling did not capture a non-identity tilt transform after switching to no-preference; this could be selector/timing mismatch in the probe. 11B-QA previously recorded tilt working in normal mode. I cannot claim tilt re-enables from this run alone; real-browser/manual check remains needed.

## 8) Empty DEV feed / #posts link

- src/app/page.tsx passes hasPosts={posts.length > 0} (confirmed in working diff). DEVTO_USERNAME unset in local env.
- Rendered DOM: #posts section absent on desktop and mobile. [href="#posts"] count **0** in Navbar/Footer. **PASS**.

## 9) SEO / metadata quick checks

- HTML head (desktop render): title Webtera | Full Stack Development & Software Architecture; description present; canonical https://webtera.co.za/; OG title/desc/url/image present; Twitter card/title/desc present; robots meta index, follow. **PASS (present)**.
- JSON-LD present (Person, Damian Naidoo, Web Developer, https://webtera.co.za).
- public/robots.txt and sitemap files exist and were hash-restored.
- /privacy page not navigated in browser during this mission, but source/link presence confirmed (/privacy link count 2 on home). Prior 11C notes draft banner/indexability concerns; I did not re-audit page body in browser.
- **No canonical host decision claimed** (11C identifies webtera.co.za vs vercel.app mismatch as owner decision).

## 10) Security / cleanup

- Source/build tracker scan (iubenda|googletagmanager|google-analytics|gtag(|vercel/analytics|@vercel/analytics|speed-insights|@vercel/speed-insights): no matches in src or .next/static. **PASS**.
- 
pm ls axios --all: empty / not installed. **PASS**.
- Contact uses etch (src/app/api/contact/route.ts). **PASS**.

## 11) Console / network errors

- Desktop/mobile/reduced-motion/menu/contact flows: CDP captured **0 console errors/exceptions** and **0 bad same-origin (>=400) requests** during page flows (qa-part1.json, qa-part2.json; contact mock run also 0 console errors).
- Live contract checks intentionally produced 400/413/405/500 responses (expected).

## 12) Lighthouse (3 interleaved mobile+desktop pairs, same server)

Config: Lighthouse 13.x via 
px -y lighthouse, performance+accessibility+best-practices+seo, mobile (--form-factor=mobile --screenEmulation.mobile=true) and desktop (--preset=desktop), headless Chrome. Interleaved order: mobile-1, desktop-1, mobile-2, desktop-2, mobile-3, desktop-3. JSON/logs: %TEMP%\opencode\mission11\11e\lh\.

### Mobile (3 runs)

| Metric | Median | Min | Max |
|---|---:|---:|---:|
| Performance | 0.67 | 0.65 | 0.68 |
| Accessibility | 1.00 | 1.00 | 1.00 |
| Best Practices | 1.00 | 1.00 | 1.00 |
| SEO | 1.00 | 1.00 | 1.00 |
| FCP (ms) | 1288.9 | 1139.9 | 1497.1 |
| LCP (ms) | 1288.9 | 1139.9 | 1497.1 |
| TBT (ms) | 3526 | 3096 | 4856 |
| CLS | 0 | 0 | 0 |
| Speed Index (ms) | 4429.5 | 4216.5 | 5608.2 |
| Transfer (bytes) | 372694 | 372694 | 372694 |
| Requests | 29 | 29 | 29 |
| benchmarkIndex | 792.5 | 699 | 1105 |

### Desktop (3 runs)

| Metric | Median | Min | Max |
|---|---:|---:|---:|
| Performance | 0.62 | 0.62 | 0.66 |
| Accessibility | 1.00 | 1.00 | 1.00 |
| Best Practices | 1.00 | 1.00 | 1.00 |
| SEO | 1.00 | 1.00 | 1.00 |
| FCP (ms) | 542.3 | 534.6 | 631.3 |
| LCP (ms) | 542.3 | 534.6 | 631.3 |
| TBT (ms) | 1444.5 | 909 | 1501 |
| CLS | 0 | 0 | 0.0000059 |
| Speed Index (ms) | 3138.7 | 2458.5 | 3462.5 |
| Transfer (bytes) | 372694 | 372694 | 372694 |
| Requests | 31 | 31 | 31 |
| benchmarkIndex | 1032.5 | 711.5 | 1065.5 |

**Do not claim perf win.** Runs show high variability (mobile TBT 3096-4856, bench 699-1105; desktop TBT 909-1501, bench 711.5-1065.5). These are local headless measurements only; use as evidence, not a performance improvement claim.

## Defects / risks (by severity)

1. **Medium (UX/verification):** Contact mock 400/500 browser cases returned expected HTTP mocks but the automated UI text heuristic did not detect an explicit error state (hasError:false). Could be heuristic gap or actual UI mapping; needs a quick human/real-browser confirmation. Live route status contract is correct.
2. **Low:** Desktop horizontal overflow observed (scrollWidth-clientWidth=64px at 1340x940). Mobile had no overflow. Likely the known decorative overflow noted in 11A; not Process CLS.
3. **Low (test limitation):** Reduced-motion SkillsShowcase tilt re-enable after reduce->no-preference was not conclusively captured by automated CDP mousemove probe. Pulse/animation disable+restore was confirmed.
4. **Low (test limitation):** Keyboard-only Enter activation of mobile toggle / Enter activation of menu link not cleanly proven due to CDP key dispatch artifact; focus ring, Escape close/restore, and click-link close/restore were proven.

## Real-browser / human signoff limits

- No real mobile device, touch gesture, or screen-reader (NVDA/VoiceOver) pass.
- No real-browser keyboard traversal confirmation beyond CDP; Enter-key toggle activation should be sanity-checked manually.
- No visual human review of screenshots/animations; layout conclusions are DOM/geometry based.
- No production/Vercel verification, no canonical-host decision, no legal review of /privacy.
- Lighthouse is local/headless and variable; not production-equivalent.

## Verdict

**PASS WITH OBSERVATIONS (no blocking regression found in verified scope).**

Key passes: typecheck/lint/build/prod audit clean; public files restored; contact live contract statuses correct (400/413/405/500-missing-key); mocked browser contact submission captured correct payload (
ame,email,message,privacy JSON) with no console errors; desktop/mobile section order present with #process in place and no observed load CLS; mobile menu has visible focus ring, Escape closes+restores focus, link click closes+restores focus, aria attributes correct; reduced-motion disables pulse animations and restores on no-preference; #posts absent and no #posts nav/footer links; metadata/JSON-LD present; trackers/axios absent; Lighthouse a11y/best-practices/SEO 1.00 across all 6 runs.

Main follow-up: manually confirm contact error-state UI rendering for 400/500 in a real browser, manually confirm keyboard Enter toggle/menu-link behavior and SkillsShowcase tilt re-enable on motion toggle, and address desktop 64px overflow if desired.