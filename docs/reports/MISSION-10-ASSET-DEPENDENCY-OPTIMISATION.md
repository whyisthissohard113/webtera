# Mission 10F — Asset and dependency optimisation closeout

15 December 2026 · `whyisthissohard113/webtera` · `optimization/webtera-performance` · reviewed candidate `5b026e3`.

**Verdict:** Local implementation and build checks pass. Accessibility and layout verification are conditional. The independent browser probe reproduced the reported desktop layout shift and found remaining mobile keyboard and motion-preference issues. Release remains gated.

## Scope and commit review

| Stage | Commit(s) | Verified scope |
|---|---|---|
| 10A | `aac91f2`, `6a1e2e5` | Unused Three graph removal, targeted source-map-js update and Yarn verification record. [10A](MISSION-10-DEPENDENCIES.md) |
| 10B | `8432693` | Scoped reduced-motion CSS, duplicate decorative text suppression, mobile menu semantics, explicit transition properties, tilt frame cleanup and removal of three dead tweens. [10B](MISSION-10B-ANIMATION-A11Y.md) |
| 10C | `1cfe6cc` | Tailwind documentation exclusion, dead font preconnect removal, lazy DEV covers and recompressed social image. [10C](MISSION-10C-ASSETS.md) |
| 10D | `22aceea` | Contact transport changed to Fetch and Axios removed. [10D](MISSION-10D-PROFILING.md) |
| 10E | `5b026e3` | Local QA report only. [10E](MISSION-10E-QA.md) |

The manifest loses exactly Three.js, Fiber, Drei and Axios. Existing direct ranges are preserved. Compared with `94f5434`, the npm lock has **70 fewer entries**, and the only version change at a shared package path is **source-map-js 1.2.1 → 1.3.0**. Parsing the Yarn v1 lock confirms the same source-map-js version. No matching Three, Fiber, Drei, Axios or fflate package entries remain in either lock. Next.js remains **16.5.0**, Sharp **0.35.6**. Yarn's executable verification is evidence from 10A/10D, while 10F independently parsed its result. No dependency was changed in 10F.

## Independent install, build and audits

Used read-only Git archives of `94f5434` and `5b026e3` in temporary directories on Windows with Node **24.20.0** / npm **11.19.0**. No local environment files were copied. Installs used the committed npm locks and normal peer resolution. Build output and generated crawler files remained in the snapshots.

| Check | Result |
|---|---|
| `npm ci --no-audit --no-fund --fetch-retries=0` | Exit 0 on both. Baseline **442 packages / 218.5 s**, candidate **372 / 208.7 s**. Both logged the existing `unrs-resolver` install-script allowlist warning. Install timings were measured concurrently and serve as execution evidence. |
| `npm run build` | Exit 0 including sitemap generation for baseline **89.9 s** and candidate **49.9 s**. The builds were run under different instantaneous host load, so the difference is not a benchmark. |
| `tsc --noEmit --incremental false` | Candidate exit 0, **51.0 s**. |
| `npm run lint` | Candidate exit 0, **27.5 s**, **3 warnings / 0 errors**. Unused variables in `FullScreenSection.tsx` and `TechStack3D.tsx`, unstable `PostCard.tsx` effect dependency. This is the reproduced list, which differs from the 10E report. |
| `npm audit --json` | Exit 1. **7 transitive development findings**: 2 moderate (`@humanfs/node`, `ajv`), 5 high (`brace-expansion`, `flatted`, `js-yaml`, `minimatch`, `picomatch`). |
| `npm audit --omit=dev --json` | Exit 0, **0 reported production advisories**. |

## Contact, accessibility and assets

- **Fetch review:** `src/components/Contact.tsx` sends same-origin JSON, including the checked privacy field, and explicitly checks `response.ok`. Its 400/413 and generic status/network messages preserve the previous branching. A successful response sets success and resets the form. React Hook Form still provides the pending submit state. The Axios URL in the footer is a stale credit, with no Axios package or runtime import.
- **Mocked delivery:** Twelve independent route cases covered malformed JSON, input and acknowledgement rejection, field/body limits, valid submission, HTML escaping, generic provider failure and network failure. The real handler source called a mocked Resend transport on the success case. In Chrome, blank-form feedback prevented a POST, then five intercepted scenarios (200, 400, 413, 500 and network failure) showed the expected UI. Intercepted requests used JSON and carried true acknowledgement. No real mail was sent.
- **Motion and overlays:** In desktop Chrome, 18 gradient animations dropped to 0 on switching to reduced motion and the gradient text stayed painted. On scrolling to Process, 12 active code-rain animations dropped to 0, and all 12 decorative columns stayed inside `aria-hidden` markup. Accessible headings exposed a single readable About story and Process result. Code inspection confirms frame cancellation, media/listener cleanup and removal of the three unused ReadyToStart tweens. Pointer tilt responded in normal motion and stayed off on an initially reduced page. Switching that same page back to normal did not restore tilt, consistent with the listener being attached conditionally at mount. A reload with normal motion restored tilt in the control.
- **Navigation:** Mobile open/close via Enter and Space, `aria-expanded`, matching `aria-controls` and overlay visibility passed at 412 px. Escape did not close the overlay and the focused toggle reported `outline-style: none`. No unexpected browser console errors or exceptions were recorded during the clean desktop/mobile smoke. The Posts link can still point at an absent section when the local feed is empty. Full real-device and screen-reader acceptance remain open.
- **Assets:** Independently decoded the social JPEG at **1200 × 630** and confirmed **245,255 → 52,713 bytes**, a **192,542-byte (78.5%)** reduction for social previews. The local HTTP response was 200 with `image/jpeg` and the existing one-year immutable cache header. Previously cached previews can retain the old image at this URL. The homepage had zero preconnect links and two self-hosted font preloads. Source confirms Tailwind excludes documentation and DEV covers use lazy loading with no explicit priority. The test build intentionally omitted the external DEV feed, so live cover fetch and lifecycle remain preview checks.
- **Image security:** Seven cover-policy fixtures and config checks confirmed the HTTPS allowlist (`media2.dev.to/dynamic/image/**`, `res.cloudinary.com/practicaldev/image/fetch/**`), omitted unsupported covers, denied remote SVG optimisation, disabled redirects and preserved sandboxed image CSP. A local request with an unapproved fixture host returned HTTP 400. The configured CSP applies to the image optimiser response. The local `/privacy` response was 200 with a visible draft marker.

## Recovering Stage 10E and investigating the outliers

Recovered all six Stage 10E JSONs under `%TEMP%/opencode/mission10/10e`. Requested scores, timings, transfer and console counts agree with the displayed 10E table to its precision. The raw Lighthouse version is **13.8.0** rather than the report's **13.6.0**, and only the first mobile checksum prefix matched the report. The current files have mobile prefixes `3A6CD7E28727B797`, `13C1005A02F3AC88`, `018EA95619ED00F0` and desktop `E8AC2E907421AB7E`, `8CA53D6FD63383DD`, `044E202755586A9A`. The evidence is a final-build series alternating device profiles. It lacks pre/post pairing.

| Recovered 10E metric, median (min–max) | Mobile | Desktop |
|---|---:|---:|
| Performance | 69 (68–71) | 68 (67–70) |
| Accessibility / Best Practices / SEO | 100 / 100 / 100 | 100 / 100 / 100 |
| LCP, ms | 1,306 (1,290–1,406) | 470 (445–488) |
| TBT, ms | 2,304 (1,939–3,676) | 867 (725–1,036) |
| CLS | 0 | 0.0000059 |
| Transfer, B | 372,294 | 372,294 |
| Console errors | 0 | 0 |

- **Layout shift:** 10D desktop JSON confirms **CLS 0.222340** with `section#process` as the affected node and no recorded root cause. A fresh 1350×940 Chrome smoke reproduced the same score and affected node at **2.846 s**. Its document measured 1,372 px wide at a 1,350 px viewport. A four-navigation follow-up on the isolated candidate saw one 0.000006 shift, with fonts still loading, and three runs without shifts. Mobile measured 412 px at 412 px with no observed shift. The overflow varied across desktop captures and its relationship to the Process shift remains unverified.
- **Colour contrast:** Raw 10D desktop run 2 shows **16** failed nodes, including hero copy at **3.32:1** and hero stats at **2.68:1**, against a 4.5:1 threshold. The 10D text reported 17. A settled desktop axe scan returned no definite violations but **62 incomplete nodes**. Styling and entrance opacity warrant investigation, but the archived samples and automated checks cannot prove an animation timing cause or certify final contrast.

## Independent paired Lighthouse comparison

Compared pre-Mission 10 `94f5434` with final application revision `5b026e3` using production-mode `next start` on the same loopback URL. Cached Lighthouse **13.8.0** and headless Chrome **158** ran sequentially, with three before/after pairs per device. Pair 1 and 3 ran mobile baseline/candidate, then desktop candidate/baseline. Pair 2 ran desktop baseline/candidate, then mobile candidate/baseline. Each run used fresh Chrome storage and the same local configuration. No builds or installs ran during the lab series. DEV feed and email were disabled for both builds.

The Lighthouse CLI used simulated throttling. Mobile used 412×823 px at DPR 1.75, 150 ms RTT, 1,638.4 Kbps throughput and 4× CPU slowdown. Desktop used the desktop preset with 1350×940 px at DPR 1, 40 ms RTT, 10,240 Kbps and 1× CPU. The two device profiles are independent comparisons. This evidence describes local production builds and leaves deployed metrics open.

| Metric, median (min–max) | Mobile before | Mobile after | Desktop before | Desktop after |
|---|---:|---:|---:|---:|
| Performance | 68 (66–72) | 71 (68–71) | 76 (61–78) | 75 (68–85) |
| Accessibility / Best Practices / SEO | 100 / 100 / 100 | 100 / 100 / 100 | 100 / 100 / 100 | 100 / 100 / 100 |
| FCP and LCP, ms | 1,537 (1,305–1,539) | 1,339 (1,276–1,516) | 444 (401–609) | 435 (413–586) |
| TBT, ms | 3,412 (1,702–4,247) | 1,938 (1,927–2,755) | 463 (252–1,551) | 320 (274–803) |
| CLS | 0 | 0 | 0 (0–0.222340) | 0.000006 (0.000006–0.222340) |
| Total transfer, B | 393,078 | 372,290 | 393,078 | 372,290 |
| JavaScript transfer, B | 297,261 | 276,476 | 297,261 | 276,476 |
| Long tasks shown by Lighthouse | 20 | 20 | 7 (5–17) | 6 (5–7) |
| Console errors reported | 0 | 0 | 0 | 0 |
| Script evaluation, ms | 4,500 (3,633–4,912) | 3,963 (3,610–4,370) | 911 (782–1,927) | 864 (632–1,000) |
| Style and layout, ms | 4,776 (3,733–5,268) | 4,101 (3,645–4,227) | 1,130 (786–2,436) | 1,023 (661–1,269) |
| CPU benchmark index | 964.5 (811–1,101.5) | 747.5 (737–1,153.5) | 1,033.5 (675.5–1,142) | 810 (677.5–852) |

- **Verified improvement:** Every pair transferred **20,788 B less overall (5.3%)**, including **20,785 B less JavaScript (7.0%)**. Equal values in the table held across all three runs of each group. The social image reduction is separate from homepage transfer.
- **Timing variance:** Candidate median TBT was lower on both devices, and each device improved in two of three pairs. Candidate-minus-baseline TBT deltas were **−2,320, +1,053, −1,474 ms** on mobile and **−143, +23, −748 ms** on desktop. The broad host benchmark range, four slow-CPU warnings on mobile, and reversals in both LCP and TBT leave the size and persistence of any timing gain uncertain. Mobile continued to show 20 long tasks per run.
- **Layout and contrast:** Desktop pair 2 hit **CLS 0.222340** on `section#process` in **both** revisions. This reproduces the issue on the pre-Mission 10 baseline. All fresh runs passed Lighthouse's automated contrast audit. The 10D failures and settled-state incomplete results still require manual follow-up.
- **Remaining bottlenecks:** On the candidate, mobile script evaluation and style/layout each take about four seconds at the median. Candidate mobile pair 1 attributed about **2.68 s of scripting** to the React/App Router chunk `06u3fo34cc4ga.js` and **0.82 s** to GSAP chunk `0icdx8t35pcf8.js`, with a longest task of **616 ms** in the former. Profile hydration and ScrollTrigger alongside repeated layout work in the main-thread trace.

The 12 local raw JSONs remain in the temporary 10F `paired` directory as `<device>-<pair>-<revision-label>.json`. SHA-256 prefixes identify the exact files used here.

| Pair | Mobile baseline / candidate | Desktop baseline / candidate |
|---|---|---|
| 1 | `db9c43bdd60a370e` / `38fee647b89bf0d8` | `ed0ff75ecd107276` / `8b2dddf009817a79` |
| 2 | `8bbd5576db06b2a0` / `1f972f7e530d468b` | `5a538ee967e0aa87` / `12efe8b8ef97166b` |
| 3 | `6a9f7d69f2c783f4` / `fffeadc204a84691` | `5a8760736cca71cf` / `96a240e1b79e211c` |

## Closeout and next mission

- **Mission 11 recommendation:** Profile the reproduced Process shift and the dominant mobile main-thread work. Run targeted visual, keyboard, contrast and dynamic-motion checks. Review small fixes for mobile-menu focus and Escape, reduced-to-normal tilt reattachment and the empty-feed anchor. Profile React/App Router hydration, GSAP/ScrollTrigger and style/layout before making performance changes.
- **Release gates:** Owner/legal review and publication approval for the draft privacy notice, Vercel build/runtime provenance and preview QA, contact abuse controls, an approved patched rollback target, and owner/operator retirement of old tracker configuration. Triage developer-tool audit findings separately. This mission did not deploy, merge into `master` or publish the draft.
- **Files modified by 10F:** This report and `docs/project/PROJECT-STATUS.md`, `TASKS.md`, `HANDOVER.md` and `DECISIONS.md`. Application, both lockfiles, public assets and the original Lighthouse HTML remain unchanged. The archived `lighthouse-report.html` SHA-256 is `31718cbc508c4b888d0204cf52c16420a0c09306d0b61bdf329d88ba0bbb5e26`. Temporary scripts and evidence are outside the checkout.
