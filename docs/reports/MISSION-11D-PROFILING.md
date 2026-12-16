# Mission 11D - Main-thread profiling

Date: 2026-12-16
Branch: `optimization/webtera-performance`
Status: **Profiled locally; no additional source change applied.** (Uncommitted 11A-11C source/report changes already present in worktree; this mission changed no code.)

## 1. Scope / limits

Mission 11D requested main-thread traces/profiling (hydration boundaries, repeated geometry reads, ScrollTrigger refreshes, CSS rendering cost, animation initialisation), with small code changes only where profiling supports them, and paired/interleaved A/B measurements.

Not done: no dependency/lockfile change, no deploy/merge/commit/push, no package install, no artificial delay. Mission 05/07/08-10 and 11A-11C changes preserved untouched.

## 2. Method

- Build: `npm run build` (exit 0). Public files backed up/restored around build; hashes restored to baseline (`robots.txt 71864874EFEDCAF0`, `sitemap.xml FB5726B8E117631D`, `sitemap-0.xml 85CDF5850DAB91F4`).
- Server: `next start` local production (`:34300`/`:34301`/`:34302` during runs).
- Lighthouse 13.6.0, `--only-categories=performance`, headless new Chrome, interleaved mobile/desktop runs. Evidence: `%TEMP%\opencode\mission11\11d\base-mobile-1..3.json`, `base-desktop-1..3.json` (desktop-2 run 2 and desktop-3 run 1 failed with DevTools protocol timeout / NO_FCP on transient server runs; rerun captured as `base-desktop-2.json` and `base-desktop-3.json`).
- CDP trace (mobile 412x823, 4x CPU throttling, 8s window): `%TEMP%\opencode\mission11\11d\trace-summary.json` (44,616 trace events).

## 3. Baseline (current working tree, includes 11A-11C)

| Run | Perf | FCP/LCP ms | TBT ms | CLS | Bootup ms | Main-thread ms | Unused JS B | Bytes | Req | benchIndex |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| mobile-1 | 62 | 1887 | 5351 | 0 | 5872 | 20123 | 22714 | 372687 | 29 | 627.0 |
| mobile-2 | 66 | 1236 | 4686 | 0 | 4519 | 15499 | 22201 | 372687 | 29 | 759.5 |
| mobile-3 | 59 | 2353 | 3021 | 0 | 4512 | 17031 | 23170 | 372687 | 29 | 750.5 |
| desktop-1 | 63 | 556 | 1452 | 0 | 1031 | 4690 | 22303 | 372687 | 31 | 693.5 |
| desktop-2 | 34 | 1198 | 1244 | 0.5451 | 2264 | 10396 | 22920 | 372687 | 31 | 464.0 |
| desktop-3 | 46 | 1880 | 1590 | 0 | 782 | 6456 | 23317 | 367347 | 31 | 374.0 |

Medians (min-max): mobile perf **62 (59-66)**, LCP **1887 ms (1236-2353)**, TBT **4686 ms (3021-5351)**, bootup **4519 ms (4512-5872)**, main-thread **17031 ms (15499-20123)**, bench **750.5 (627-759.5)**. Desktop perf **46 (34-63)**, LCP **1198 ms (556-1880)**, TBT **1452 ms (1244-1590)**, bootup **1031 ms (782-2264)**, main-thread **6456 ms (4690-10396)**, bench **464 (374-693.5)**.

**Variance note:** desktop runs show large host/benchmark variance (`benchmarkIndex` 374-693.5) and one run recorded CLS 0.5451 (desktop-2) while others recorded 0; this makes before/after perf claims unreliable without a controlled same-host pair. Bytes/requests are stable (372687 B / 29 mobile, 31 desktop).

## 4. Main-thread findings (evidence)

### Lighthouse main-thread breakdown (median-category ms)
- Mobile: style/layout **5984 ms**, script evaluation **4461 ms**, other **4865 ms**, paint/composite **1384 ms**, parse/compile **227 ms**. Total main-thread median 17031 ms.
- Desktop: style/layout **2727 ms**, script evaluation **1059 ms**, other **2137 ms**, paint/composite **671 ms**.

### Bootup (attributed script totals, median-of-3 runs)
- Mobile top: `(inline)` 5546 ms (script 53), `06u3fo34cc4ga.js` 4944 ms (script 3356, parse 62), `0icdx8t35pcf8.js` (GSAP) 3885 ms (script 1080, parse 12), Unattributable 2518 ms, `2xroc19hs7aqp.js` 141 ms, `1ye59_sy_cgqy.js` (ScrollTrigger) 116 ms.
- Desktop top: `(inline)` 2745 ms, `0icdx8t35pcf8.js` 1667 ms, Unattributable 1279 ms, `06u3fo34cc4ga.js` 1248 ms.

Interpretation: dominant cost is React/Next hydration + GSAP runtime/script plus large style/layout work (blur/gradient/transform-heavy sections). Inline task cost is high but unattributable to a single source file from Lighthouse bootup alone.

### CDP trace (mobile, 4x CPU, 8s)
Top categories: `devtools.timeline` 11745 ms, `devtools.timeline` (disabled-by-default) 7426 ms, `cc` 2609 ms, `v8` 2202 ms. Top events: RunTask 11076 ms, RasterTask 2609 ms, FunctionCall 2067 ms, Paint 1751 ms, UpdateLayoutTree 1646 ms, FireAnimationFrame 1018 ms, Layerize 942 ms. Long tasks (>50ms) observed (455/418/342/205/191 ms). Top evaluated/called scripts sampled: `0icdx8t35pcf8.js` (GSAP, 279/71 ms), `06u3fo34cc4ga.js` (React/Next, 204/174/152 ms), `1oyrxi90x4jw8.js` (191 ms), inline 94 ms.

### Code inspection (targeted)
- `SmoothScroll.tsx` already pauses rAF when hidden and respects `prefers-reduced-motion: reduce`; no continuous loop leak found.
- `SkillsShowcase.tsx` uses `getBoundingClientRect()` inside mousemove handler (event-driven, not a continuous layout-read loop); ScrollTrigger is registered but used for reveal/timeline patterns.
- `Process.tsx` reads bounding rect on pointer interaction (event-driven). No obvious repeated forced-layout loop found in these hotspots.
- `page.tsx` still dynamically imports several below-fold components (`Process`, `SkillsShowcase`, `ReadyToStart`, `Contact`, `Footer`) while `About` was intentionally made static for 11A CLS; changing this balance risks reintroducing CLS or shifting hydration cost without clear measured win.

## 5. Change decision

**No source code change applied.**

Reason (evidence-supported): the measured dominant costs are framework hydration/React runtime, GSAP/ScrollTrigger execution, and style/layout/raster work spread across the animated visual design. The small candidates inspected (smooth-scroll loop, mousemove geometry reads) are already gated/event-driven and not continuous forced-layout loops. A safe micro-optimisation with a measurable win could not be isolated from the high run-to-run variance observed in this environment; any speculative change (deferring/hydrating differently, altering animation structure) would risk CLS/visual regressions or produce unprovable perf claims.

## 6. Residual risks / next actions

- Mobile main-thread remains high (median 17031 ms, TBT 4686 ms) — dominated by React/GSAP/style-layout; meaningful reduction likely needs a design-level animation/rendering strategy (deferred hydration boundaries or reduced animated DOM/paint complexity) validated with controlled A/B.
- Desktop CLS 0.5451 appeared in one Lighthouse run but 0 in two others; 11A fixed the confirmed `#process` insertion shift, but this outlier should be rechecked in 11E with layout-shift attribution.
- Run-to-run variance was large (desktop bench 374-693.5). 11E must use paired/interleaved runs and report medians/min/max/benchmarkIndex; do not claim perf win/loss from single runs.

## 7. Artifacts

- `%TEMP%\opencode\mission11\11d\base-mobile-1.json..3.json`
- `%TEMP%\opencode\mission11\11d\base-desktop-1.json..3.json`
- `%TEMP%\opencode\mission11\11d\trace-summary.json`
- `%TEMP%\opencode\mission11\11d\summ.py`
- `%TEMP%\opencode\mission11\11d\server*.out|err` (local only)