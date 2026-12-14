# Mission 10D - root JavaScript and rendering profile

Date: 2026-12-14
Branch: `optimization/webtera-performance`
Base commit: `1cfe6cc` (Mission 10C)
Status: implemented and verified locally; part of the Mission 10 closeout. **Not merged or deployed.**

## 1. Scope and authorisation

Mission 10D as authorised in the Mission 10 brief: capture a main-thread profile, map the root
chunks to source, inspect GSAP bootup, hydration, script evaluation and Style & Layout, and make
small, measurable changes while preserving server rendering, anchors, contact functionality,
progressive enhancement and the existing visual design. No arbitrary delays or content-visibility
hacks were used.

Result in one line: the only clearly removable startup cost was the Axios library, which the contact
form did not need. The form now uses `fetch`, the unused package is gone, and the initial page load
is 20.8 kB (-5.3 %) smaller. The remaining script cost is the Next.js/React runtime and the
GSAP/ScrollTrigger animation stack that the page actively uses; reducing those is a redesign task,
not a 10D change.

## 2. Method and evidence

| Tool | Use |
|---|---|
| `npx next analyze -o` (Turbopack) | Chunk-to-module map, re-run on the final tree after the Axios removal (0 Axios source paths remain). The data file is `.next/diagnostics/analyze/data/analyze.data`: length-prefixed JSON records, decoded with Node, covering 1,138 sources, 1,041 chunk parts and 196 output files. |
| CDP `Profiler` + `Performance` | Main-thread CPU profile of the 10C build, 412x823, 4x CPU throttling, 12 s window. |
| Lighthouse 13.6.0 | Three mobile and six desktop runs after the change, same local server. |
| `capture-net2.mjs` (CDP) | Initial-load transfer before/after, 412x823, 9 s settle, identical protocol. |
| CDP `Fetch` interception | Contact form success, 400 and 500 paths in a real browser, with the endpoint mocked. |
| `npm ci`, `tsc`, `lint`, `build`, `npm audit` | Clean-install and build verification. |
| `npx yarn@1.22.22 install --frozen-lockfile` | Real validation of `yarn.lock` in a temporary copy. |

The profile and chunk map describe the 10C build; the dependency bookkeeping in section 5.2 was
added afterwards and rebuilt. The client bundle was byte-identical before and after that rebuild
(25 JS chunks, same names and sizes), which is what allows the 10C profile and the 10D Lighthouse
runs to describe the same application code.

## 3. Where the initial JavaScript goes

Wire bytes are from the captured initial load. Raw bytes and composition are from `next analyze`.
The contact chunk changed identity in 10D, so its 10C name is shown for the map and its 10D name in
section 6.

| Chunk (wire) | Raw | Main modules | Verdict |
|---|---|---|---|
| `06u3fo34cc4ga.js` 72,833 | 229,321 | `react-dom-client.production.js` 204,288; `app-router.js` 5,570; `app-index.js` 3,488; `scheduler.production.js` 3,448; router state/announcer/polyfills | Next.js + React client runtime. Necessary for hydration. |
| `2xroc19hs7aqp.js` 46,777 | 165,913 | RSC client 24,053; route cache 20,182; scheduler 14,191; render tree 10,053; constants 6,644 | App Router client runtime. Necessary. |
| `0icdx8t35pcf8.js` 27,662 | 69,658 | `gsap-core.js` 51,142; `CSSPlugin.js` 18,444 | Actively used for the hero and reveal animations. |
| `0vsvhg_pr9wmq.js` 21,521 | 81,843 | `Footer.tsx` 18,335; `SkillsShowcase.tsx` 11,325; `About.tsx` 11,233; `Process.tsx` 8,516; `TechStack3D.tsx` 7,684 | Application code. |
| `1ye59_sy_cgqy.js` 18,030 | 42,952 | `ScrollTrigger.js` 33,951; `Observer.js` 9,001 | Actively used for scroll effects. |
| `1qmnofowkp0l3.css` 14,707 | 85,685 | Tailwind output incl. the 10B reduced-motion block | Stylesheet. |
| `44yv1qblm9r06.js` 13,452 | 36,538 | `react-hook-form/index.esm.mjs` 22,434; `Contact.tsx` 13,239; `contactFields.ts` 307; three icons | Contact form. No Axios module remains. |
| `1rybnbb9rsgkh.js` - | 32,892 | `lenis.mjs` 16,384; `layout-router.js` 4,803; `SmoothScroll.tsx` 911 | Smooth scroll. |
| `3h9nsp14y5ana.js` 9,613 | 27,619 | `tailwind-merge` `bundle-mjs.mjs` 24,927; `Button.tsx` 2,205 | `cn()` helper behind one button component. |
| `1aiggghhkvz54.js` - | 27,625 | `Logo.tsx` 10,958; `StunningLoader.tsx` 6,783; `next/link` | Application code. |
| `01or748ltm8f9.js` 9,674 | 33,723 | Next compiled React/React DOM; navigation, error/redirect boundaries | Runtime. Necessary. |
| `0cz1d0mv5g_q7.js` not fetched | 112,594 | `polyfill-nomodule.js` | Referenced as a `nomodule` script; modern Chrome never requests it, so it costs no page bytes. |

The 29 initial requests break down as: one document, two fonts, one stylesheet, 21 scripts, one web
manifest (774 B), one same-origin `icon.svg` (1,468 B) and two App Router RSC fetches (3,980 B
combined). There are no raster images and no third-party origins on the initial load. The chunk
directory contains 25 script files because chunks for other routes and the `nomodule` polyfill are
built but not requested by `/`.

## 4. Main-thread profile before the change

4x CPU throttling, 412x823, 12 s window, 6,786 samples:

| Metric | Value |
|---|---|
| Task duration | 10,460 ms |
| Script evaluation | 2,171 ms |
| Style recalc | 3,001 ms |
| Layout | 759 ms |
| JS heap used | 8.9 MB |

Top sampled functions by chunk:

| Samples | Chunk | Function |
|---|---|---|
| 209 | `0icdx8t35pcf8.js` (GSAP core) | `e.render` |
| 193 | `0icdx8t35pcf8.js` | `a` |
| 170 | `0icdx8t35pcf8.js` | `dC` |
| 154 | `turbopack-*.js` | `F` (module/runtime plumbing) |
| 66 | `1ye59_sy_cgqy.js` (ScrollTrigger) | anonymous |
| 49 / 33 | `0icdx8t35pcf8.js` | `b9` / `render` |
| 33 / 22 / 19 | `06u3fo34cc4ga.js` (React DOM) | `render` / `hw` / `fz` |

Lighthouse's own 10C bootup attribution on mobile, for the same code (attributed per-script time; the items can overlap, so their sum exceeds the audit's 4,493 ms numeric value):

| Script | Total | Scripting | Parse/compile |
|---|---|---|---|
| `06u3fo34cc4ga.js` | 5,000 ms | 3,043 ms | 45 ms |
| `0icdx8t35pcf8.js` | 2,963 ms | 1,026 ms | 12 ms |
| `2tz3_0qpib45f.js` (contact chunk, axios + react-hook-form) | **105 ms** | **57 ms** | 18 ms |

The removable startup cost is the 105 ms / 57 ms contact chunk, not the React runtime or GSAP:
the GSAP ticker, ScrollTrigger and React commits are the animations and hydration the page
deliberately ships. Style & Layout (4.9 s under 4x throttling) is driven by the page's many blurred,
gradient and transformed elements; changing that means changing the visual design, which this
mission forbids.

## 5. Changes

### 5.1 Contact form: `fetch` replaces Axios - `src/components/Contact.tsx:497-539`

The endpoint is a JSON POST with a status check. Axios' interceptors, transforms and upload
progress were unused. The new code:

```ts
const response = await fetch("/api/contact", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});
if (!response.ok) { /* 400/413 specific, otherwise generic */ }
```

Behaviour is unchanged and was verified against the route (`src/app/api/contact/route.ts` parses a
JSON body through `readJsonBody`, enforces 32 kB and validates `privacy === true`):

- Success: `setStatus("success")` + `reset()`, so the existing success panel and GSAP reveal run.
- 400 and 413: the existing "Check your contact details and try again." message.
- Any other status, and a network rejection: the existing generic message.

Axios sent the same `Content-Type: application/json` body for a plain object, so the wire contract
is identical (captured request in section 7).

### 5.2 Dependency removal: `axios`

Once no source file imported it, keeping the package would have been dead supply-chain weight.
`package.json` lost `"axios": "^1.13.2"`; `npm install` regenerated `package-lock.json` and
`yarn.lock` consistently:

| Measure | Before | After |
|---|---|---|
| Lock entries | 476 | 466 (-10) |
| Removed packages | - | `axios`, `follow-redirects`, `form-data`, `asynckit`, `combined-stream`, `delayed-stream`, `mime-types`, `mime-db`, `https-proxy-agent`, `agent-base` |
| Added packages | - | 0 |
| Reclassified dev-only | - | 16 transitive helpers (for example `hasown`, `debug`, `ms`) that were only production-reachable through Axios |
| `npm ls axios` | `axios@1.22.0` | empty |
| `npm ci` | - | exit 0, 372 packages in 3 min |

The packages are not a runtime change: the rebuilt client chunks are byte-identical. The benefit is
install footprint, audit surface and one fewer maintained dependency.

## 6. Measured effect

| Measure | 10C | 10D | Delta |
|---|---|---|---|
| Initial transfer, same server (CDP) | 393,124 B | 372,292-372,297 B | **-20,827 to -20,832 B (-5.30 %)** |
| Initial requests | 29 | 29 | 0 |
| Contact chunk on the wire | `2tz3_0qpib45f.js` 34,281 B | `44yv1qblm9r06.js` 13,452 B | **-20,829 B** |
| Document | 21,501 B | 21,501 B (one earlier capture 21,499) | 0 to -2 B |
| Unused JavaScript (Lighthouse mobile) | 45,453 B | 23,212 B | **-22,241 B (-48.9 %)** |
| JavaScript measured by that audit | 105,961 B | 72,257 B | -33,704 B |
| CSS | 85,685 B raw / 14,707 B wire | unchanged | 0 |

Interpretation:

- The 20.8 kB win is one chunk swap: the old contact chunk (Axios + react-hook-form + Contact) was
  replaced by a smaller chunk with the same form behaviour.
- All remaining unused JavaScript (23,212 B) is inside `06u3fo34cc4ga.js`, the Next.js/React client
  runtime. It cannot be removed without changing the framework's rendering model.
- Captures of the same final tree report 372,292-372,297 B. The variation is in the compressed
  document only (21,499-21,502 B) and is smaller than one font subset; the chunk delta is exact.

## 7. Verification

| Check | Command / method | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | exit 0 (before and after the final comment edit) |
| Lint | `npm run lint` | exit 0, 3 pre-existing warnings |
| Build | `npm run build` | exit 0 (contact change, dependency removal, final comment edit) |
| Clean install | `npm ci` | exit 0, 372 packages |
| Production audit | `npm audit --omit=dev` | 0 findings (unchanged) |
| Full audit | `npm audit` | 7 findings (2 moderate / 5 high), same dev/build-chain advisories as 10A |
| Yarn lock | `yarn@1.22.22 install --frozen-lockfile --ignore-scripts` in a temp copy | exit 0, 382.74 s; temp `node_modules/axios` absent |
| Chunk graph | before/after dependency rebuild | 25 JS chunks, identical names and sizes; CSS 85,685 B |
| Public artefacts | hash check after every build | `robots.txt` `71864874...`, `sitemap.xml` `FB5726B8...`, `sitemap-0.xml` `85CDF585...` |
| Contact success | CDP Fetch mock, real browser | POST JSON payload, 200 -> "Message Sent!", form replaced, 0 console errors |
| Contact 400 | CDP Fetch mock | "Check your contact details and try again.", form intact |
| Contact 500 | CDP Fetch mock | "Something went wrong. Please try again.", form intact |
| Live contract | `POST /api/contact` without `RESEND_API_KEY` | 500 `{"error":"Failed to send email"}` (expected generic) |
| Live validation | invalid email | 400 `{"error":"Invalid contact details"}` |
| Live size guard | 40,000-byte message | 413 `{"error":"Request is too large"}` |
| Method guard | `GET /api/contact` | 405 |
| Console | all six Lighthouse runs + three CDP form runs | 0 errors |

The mocked request captured from the browser:

```
POST /api/contact
Content-Type: application/json
{"name":"QA Tester","email":"qa@example.com","message":"Testing the fetch submission path after removing axios.","privacy":true}
```

## 8. Lighthouse regression check (Lighthouse 13.6.0)

These runs were taken after the contact code change and before the dependency-only rebuild, whose
client output is byte-identical. They are a regression check, not a benefit claim.

| Form factor | Runs | Perf | LCP | TBT | Bootup | Main-thread | Unused JS | Bytes | `benchmarkIndex` |
|---|---|---|---|---|---|---|---|---|---|
| Mobile median (min-max) | 3 | 69 (65-72) | 1,221 (962-1,233) | 3,169 (1,777-5,861) | 3,661 (3,497-4,001) | 11,918 (9,909-15,735) | 23,212 | 372,292 | 893 (238.5-927) |
| Desktop median (min-max) | 6 | 69.5 (63-74) | 428 (408-499) | 631.5 (543-860) | 832.5 (730-895) | 2,975.5 (2,866-3,624) | 23,273 (22,675-23,364) | 372,292 | 994.25 (758.5-1,279.5) |

Accessibility / best practices / SEO were 100 / 100 / 100 in every run except one desktop run (see
below); CLS was 0 in every run except one desktop run; `errors-in-console` was 0 everywhere.

Two one-off desktop anomalies are recorded rather than explained away:

1. **CLS 0.2223 in desktop run 1**, attributed to `section#process` (rect top 2,180 px, at the time
   of the shift). It did not reproduce in the other five desktop runs or the three mobile runs.
   10D changed no layout, animation or CSS, so it is not attributable to this stage.
2. **Accessibility 96 in desktop run 2**, 17 `color-contrast` findings with foreground colours such
   as `#616772` and `#0c2a33` on `#0d1117` plus `transform`/`rotate` inline styles on the flagged
   nodes. The colours are consistent with elements sampled mid-reveal while GSAP held their opacity
   below 1; the same nodes pass in the other runs. It is an audit-timing artifact of the entrance
   animation, not a new contrast regression, but 10E should confirm with settled-state checks.

Host variance is larger than every byte delta in this stage: the slowest mobile run had a
`benchmarkIndex` of 238.5 and a TBT of 5,861 ms, while the fastest had 927 and 1,777 ms. No
performance-score or TBT improvement is claimed from 10D. The byte, request, unused-JS and
installed-package figures are deterministic and are the ones to rely on.

## 9. Deliberately not changed

- **React DOM / App Router runtime** (`06u3...`, `2xroc...`): required for hydration and routing.
- **GSAP + ScrollTrigger** (69,658 + 42,952 raw): drives the hero reveal and scroll effects that are
  part of the design. Replacing them with CSS would be a redesign and would risk the reduced-motion
  behaviour verified in 10B.
- **Lenis** (32,892 raw): smooth scrolling is a product decision, and 10B already verified the
  reduced-motion path.
- **`tailwind-merge`** (24,927 raw / 9,613 B): imported by the shared `cn()` helper behind `Button`.
  Dropping it for `clsx` alone would change class-conflict resolution across components; not a
  small, verifiable change.
- **`polyfill-nomodule.js`** (112,594 raw): not fetched by modern browsers, so it costs no page
  bytes.
- **Style & Layout cost**: driven by the blurred/gradient composition. Reducing it is a visual
  redesign.
- **Unused dependencies found during the mapping**: `@lottiefiles/react-lottie-player`,
  `react-intersection-observer` and `@floating-ui/react` have no source imports (the page uses the
  native `IntersectionObserver` API). `@floating-ui/react` also remains in
  `experimental.optimizePackageImports`. These were already unused before Mission 10 (Mission 01
  recorded the finding); they were **not** removed because 10A's approval named a specific package
  set. Removing them is a candidate for explicit owner approval in the closeout.
- **README/footer credit**: both still list Axios in the "built with" content. That list already
  includes packages the app does not declare (React Turnstile, Nodemailer), so it is marketing
  copy, not a manifest; it was left untouched to avoid a visible content change.

## 10. Residual risks

1. The contact success path is verified with a mocked 200 response in a real browser, not a real
   Resend delivery. `RESEND_API_KEY` is not available locally, so the provider round-trip remains
   10E's mocked-harness item.
2. The Lighthouse runs predate the dependency-only rebuild. The chunk graph is byte-identical, but a
   fresh 10E run is the definitive post-removal measurement.
3. The intermittent CLS and contrast results above are unexplained; they are recorded for 10E's
   paired runs and must not be silently dropped.
4. Capture totals vary by up to 5 B in the compressed document; do not quote a single byte figure
   as exact without the range.
5. The axios removal assumes the contact endpoint keeps its JSON contract. If it is ever changed to
   accept multipart form data, the client must change with it.

## 11. Evidence

Outside the repository under `%TEMP%\opencode\mission10\`:

| Artifact | SHA-256 (first 16) |
|---|---|
| `10d-mobile-1.json` | `1F0E036EF96BD9CC` |
| `10d-mobile-2.json` | `B6712DD107068603` |
| `10d-mobile-3.json` | `C0C79E0C52975F1D` |
| `10d-desktop-1.json` | `C9593504922D1009` |
| `10d-desktop-2.json` | `CE2B44DCA6D0A411` |
| `10d-desktop-3.json` | `80702FAA918C6B02` |
| `10d-desktop-4.json` | `177DE5143A3B6C68` |
| `10d-desktop-5.json` | `9AE121C413C514F9` |
| `10d-desktop-6.json` | `529B5C648104C26B` |
| `net-final.json` (10C baseline) | `DA2CBBA1084A48FD` |
| `net-after10d.json` (code change) | `B5C2C1099211AD77` |
| `net-10d-final2.json` (final tree) | see `10d\capture-10d-final2.log` |
| `10d/contact-mock.mjs` | CDP success/400/500 harness |
| `10d/package.json.before`, `10d/package-lock.json.before`, `10d/yarn.lock.before` | pre-removal backups |
| `10d/chunks-before-build.txt`, `10d/chunks-after-build.txt` | byte-identity check |

## 12. Verdict and next action

10D is complete on its approved scope. The profile and chunk map show that the removable startup
weight was the Axios library: the contact form now uses `fetch`, the package and its ten transitive
dependencies are gone, the initial load is 20,827-20,832 B smaller (-5.30 %), and the unused
JavaScript Lighthouse reports fell from 45,453 to 23,212 B (-48.9 %), while success, 400, 500, 413
and 405 paths were verified in a browser and against the live route. The remaining script cost is
the Next.js/React runtime and the GSAP/ScrollTrigger stack that the design uses; no TBT or
performance-score improvement is claimed.

Next action: 10E - QA (`06-qa-engineer`) followed by the read-only auditor (`01-website-auditor`),
with paired/interleaved Lighthouse runs, a clean install and build, keyboard/mobile/reduced-motion
checks, the contact mocked harness, and reconciliation of the deferred unused dependencies.
