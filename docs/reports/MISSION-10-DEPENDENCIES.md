# Mission 10A - Dependency removal and source-map-js update

Date: 2026-12-14
Branch: `optimization/webtera-performance`
Base commit: `94f5434` (Mission 09 closeout)
Status: implemented and verified locally; staged for the Mission 10 closeout commit. **Not merged or deployed.**

## 1. Authorisation and scope

The project owner explicitly authorised this stage in the Mission 10 brief and the approval is
recorded in `docs/project/DECISIONS.md` (2026-12-13 row). No further approval was requested.

Approved scope:

1. Remove the unused direct dependencies `three`, `@react-three/fiber` and `@react-three/drei`.
2. Apply a targeted, verified `source-map-js` security update.
3. Keep `package-lock.json` and `yarn.lock` in sync.

Out of scope and not done: unrelated upgrades, blanket `npm audit fix`, any `postcss`,
`tailwindcss`, `next` or `react` version change, source changes, deployment.

## 2. Unused-package evidence

- `rg -n "@react-three|from .three.|drei" src next.config.ts` returns no matches (exit 1), both
  before and after the change.
- `TechStack3D.tsx` is a CSS/GSAP component; it never imported three.js.
- `npm ls three @react-three/fiber @react-three/drei` now prints `(empty)`.

## 3. Delegation outcome

Stage 10A was delegated to `02-cleanup-engineer`. The worker completed the package removal and the
`npm install` that applied the override, then the provider cut the session off
("Free usage limit reached") before any verification, report or lockfile review.

Per the Mission 09F precedent recorded in `DECISIONS.md`, the orchestrator completed and verified
every remaining step itself. Nothing the worker produced was accepted without re-running it:
the clean install, audits, type check, lint, production build, layout comparison and all six
Lighthouse runs below were executed by the orchestrator in this session.

## 4. Changes

### package.json

- Removed `three` (`^0.181.2`), `@react-three/fiber` (`^9.4.2`) and `@react-three/drei` (`^10.7.7`).
- Added `"overrides": { "source-map-js": "^1.2.2" }`.
- No other entry changed.

### package-lock.json

Comparing `git show HEAD:package-lock.json` with the working copy:

- 60 package entries removed, all inside the three.js/drei/fiber tree (`three`, `@types/three`,
  `@mediapipe/tasks-vision`, `camera-controls`, `troika-*`, `three-stdlib`, `stats-gl`,
  `zustand`, `hls.js`, `detect-gpu`, `draco3d`, `fflate@0.8.2`, `three-stdlib/node_modules/fflate@0.6.10`, ...).
- 0 entries added.
- 1 version change: `source-map-js` 1.2.1 -> 1.3.0 (integrity
  `sha512-pdUVfIWcK0kCgK831ibqkZDcL7I9zljjOu0TQFnA+fiQ6y1CYqYB7RkTOHHO45FGMg5P/Mvk/+4ToQ7gAYAL5Q==`).

`npm ci` accepted the lockfile, so it is consistent with `package.json` including the override.

### yarn.lock

No Yarn binary is installed on this machine (`yarn --version` -> not recognised), so the lockfile
was derived from the `package-lock.json` delta: the same 60-entry tree removed and
`source-map-js` set to 1.3.0 with the integrity hash from `package-lock.json`.

Two independent checks were run:

1. **Static consistency.** Parsing all 380 blocks / 502 keys and resolving every
   `dependencies`/`optionalDependencies` spec reported only the expected optional
   platform-binding gaps (`@next/swc-*`, `sharp`/`@img/*`, `lightningcss-*`,
   `@tailwindcss/oxide-*`, `unrs-resolver` bindings). There are no duplicate keys, and no
   `three`, `drei` or `fflate` keys remain.
2. **Real Yarn v1 resolve.** A temporary copy of only `package.json` + `yarn.lock` (outside the
   repository, no source and no reuse of the npm `node_modules`) was installed with
   `npx --yes yarn@1.22.22 install --frozen-lockfile --ignore-scripts`: exit 0 in 347 s, no
   "lockfile needs to be updated" error, and the temporary `yarn.lock` hash stayed byte-identical
   to the committed file. The temporary `node_modules` was deleted afterwards.

Observation worth recording: npm 11.19 **rewrites `yarn.lock` itself** on `npm ci`. A manual
attempt to add a `source-map-js@^1.2.1` key was deterministically reverted to npm's own form
(`source-map-js@^1.2.2` -> 1.3.0) by the next `npm ci`. Because npm regenerates the file and
Yarn's frozen install accepts that exact file unchanged, the npm-generated form is committed
rather than a hand-forced variant npm would overwrite on the next install.

### fflate

Both paths disappeared with the removed tree:

- `fflate@0.8.2` (via `@types/three`, pulled in by drei)
- `fflate@0.6.10` (via `three-stdlib`)

`npm ls fflate` returns empty and the `fflate` advisory is gone from the audit.

## 5. Install and dependency checks

`npm ci` (npm 11.19.0):

```
added 382 packages, and audited 383 packages in 3m
7 vulnerabilities (2 moderate, 5 high)
EXIT=0
```

`npm audit` before/after:

| Severity | Before | After |
|---|---|---|
| moderate | 3 | 2 |
| high | 6 | 5 |
| critical | 0 | 0 |
| **total** | **9** | **7** |

Fixed: `fflate` (moderate) and `source-map-js` (high).

Remaining, all transitive dev/build-chain advisories, deliberately not touched:

| Package | Severity | Range | Notes |
|---|---|---|---|
| `@humanfs/node` | moderate | `<0.16.8` | eslint/tooling chain |
| `ajv` | moderate | `<6.14.0` | eslint/tooling chain |
| `brace-expansion` | high | `<=1.1.20` | eslint/tooling chain |
| `flatted` | high | `<=3.4.1` | eslint/tooling chain |
| `js-yaml` | high | `4.0.0 - 4.3.1` | eslint/tooling chain |
| `minimatch` | high | `<=3.1.3` | eslint/tooling chain |
| `picomatch` | high | `<=2.3.1 \|\| 4.0.0 - 4.0.3` | eslint/tooling chain |

`npm audit --omit=dev` reports **0 vulnerabilities** of every severity, so the shipped runtime has
no open advisory. The seven remaining findings require unrelated major-range bumps and are left
for a dedicated, separately approved dependency mission.

## 6. Type check, lint and production build

| Check | Command | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | exit 0, no output |
| Lint | `npm run lint` | exit 0, 3 warnings, 0 errors |
| Build | `npm run build` | exit 0 (includes `next-sitemap` postbuild) |

Lint warnings are the three pre-existing ones: `FullScreenSection` unused `tiltX`,
`PostCard` effect dependency, `TechStack3D` unused `context`.

`public/robots.txt`, `public/sitemap.xml` and `public/sitemap-0.xml` were backed up before every
build and restored byte-for-byte afterwards. Hashes after restore:

- `robots.txt` `71864874EFEDCAF0...`
- `sitemap.xml` `FB5726B8E117631D...`
- `sitemap-0.xml` `85CDF5850DAB91F4...`

`git status` shows no `public/` change.

## 7. Runtime and visual regression

Production build served on `127.0.0.1:33162` (`GET /` -> 200, 111,954 B, `x-nextjs-cache: HIT`).
The same capture script used for the pre-change baseline was run at 1350x940 and 412x823 with a
7 s settle, recording section geometry, element counts and console errors, plus full-page PNGs.

| Measure | Before | After | Delta |
|---|---|---|---|
| Desktop scrollHeight | 13,822 | 13,822 | 0 |
| Desktop elements | 887 | 887 | 0 |
| Desktop `#about` top/height | 731 / 1,449 | 731 / 1,449 | 0 |
| Desktop `#process` top/height | 2,180 / 890 | 2,180 / 890 | 0 |
| Desktop `#services` top/height | 3,070 / 7,520 | 3,070 / 7,520 | 0 |
| Desktop `#ready` top/height | 10,590 / 1,152 | 10,590 / 1,152 | 0 |
| Desktop `#contact` top/height | 11,738 / 1,673 | 11,738 / 1,673 | 0 |
| Mobile scrollHeight / elements | 13,312 / 877 | 13,312 / 877 | 0 |
| Mobile section rects | identical | identical | 0 |
| H1 text / computed opacity | present / 1 | present / 1 | unchanged |
| `<canvas>` / `<svg>` / `<img>` | 0 / 39 / 0 | 0 / 39 / 0 | unchanged |
| Console errors | 0 | 0 | unchanged |

Pixel comparison of the full-page captures (24-level threshold, 4 px sampling): 1.77 % of sampled
pixels differ on desktop and 0.63 % on mobile. The differing rows are confined to 300-600,
900-1,000, 10,800-11,500 and 13,100-13,300 px - the `gradient-animated*` headings/CTAs and the
deferred decorative systems, i.e. animation phase differences between captures, not layout.
Per-100 px luminance and bright-pixel statistics differ by at most 5.3 mean-luma points and
3.1 percentage points, both inside those animated bands.

**Limitation:** the orchestrator model cannot view images, so this is documented as geometry,
DOM-count and pixel-statistics evidence, not a human visual sign-off. A vision-capable reviewer
or the owner should glance at
`%TEMP%\opencode\mission10\after-desktop-full.png` and `after-mobile-full.png` (and the
`cmp-*-before/after.png` crops) before release.

## 8. Lighthouse measurement (regression check, not a benefit claim)

3 mobile + 3 desktop runs, Lighthouse 13.6.0, simulated throttling, loopback, same host,
same flags as Mission 09F. Desktop preset uses `cpuSlowdownMultiplier: 1`.

| Run | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | Bootup | Main-thread | LT n/Σ | Bytes | Req | Console | NCA | bench |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| mobile-1 | 70 | 100 | 100 | 100 | 1,224 | 1,224 | 2,177 | 0 | 4,229 | 12,408 | 19/3,621 | 393,084 | 29 | 0 | 17 | 1,301 |
| mobile-2 | 70 | 100 | 100 | 100 | 946 | 946 | 2,472 | 0 | 4,386 | 12,333 | 20/3,721 | 393,084 | 29 | 0 | 17 | 826 |
| mobile-3 | 68 | 100 | 100 | 100 | 1,013 | 1,013 | 3,548 | 0 | 4,326 | 13,826 | 20/4,916 | 393,084 | 29 | 0 | 17 | 838 |
| desktop-1 | 77 | 100 | 100 | 100 | 404 | 404 | 454 | 0 | 881 | 3,475 | 7/850 | 393,084 | 31 | 0 | 20 | 868 |
| desktop-2 | 71 | 100 | 100 | 100 | 444 | 444 | 703 | 0 | 761 | 2,927 | 6/1,121 | 393,084 | 31 | 0 | 20 | 991 |
| desktop-3 | 69 | 100 | 100 | 100 | 474 | 474 | 784 | 0 | 772 | 3,157 | 5/1,194 | 393,084 | 31 | 0 | 20 | 1,075 |

Medians (min-max):

| Metric | Mobile | Desktop | 09F median mobile | 09F median desktop |
|---|---|---|---|---|
| Perf | 70 (68-70) | 71 (69-77) | 70 | 80 |
| LCP | 1,013 (946-1,224) | 444 (404-474) | 971 | 430 |
| TBT | 2,472 (2,177-3,548) | 703 (454-784) | 2,319 | 386 |
| Bootup | 4,326 (4,229-4,386) | 772 (761-881) | 4,108.5 | 764 |
| Main-thread | 12,408 (12,333-13,826) | 3,157 (2,927-3,475) | 12,135 | 2,995 |
| CLS | 0 | 0 | 0 | 0 |
| Bytes | 393,084 | 393,084 | 393,056 | 393,056 |
| Requests | 29 | 31 | 29 | 31 |

Interpretation limits:

- This stage changes no application code, so Lighthouse here is a no-regression check, not
  evidence of a performance improvement.
- Mobile runs 2 and 3 carried Lighthouse's "tested device appears to have a slower CPU than
  Lighthouse expects" warning and `benchmarkIndex` ranged 826-1,301 on mobile and 868-1,075 on
  desktop. Mobile TBT spread is 1,371 ms, so no delta in the hundreds of ms can be attributed to
  this change.
- Desktop medians are lower than 09F (71 vs 80 Perf, 703 vs 386 ms TBT). Desktop runs use no CPU
  throttling, so absolute desktop values track host load; the earlier desktop set also contained a
  73/623 outlier. The evidence does not support calling this a regression, but it also does not
  support a desktop improvement claim. 10E will use paired/interleaved runs.
- CLS is 0 and accessibility/best-practices/SEO are 100 in all six runs; 17 mobile / 20 desktop
  non-composited animations are unchanged (still the `.gradient-animated*` loop, addressed in 10B).

## 9. Client transfer: no reduction, and why

Client transfer is **393,084 B** (29 mobile / 31 desktop requests) versus **393,056 B** before:
+28 bytes (+0.007 %). Removing the packages did not shrink the shipped JavaScript at all, because
none of them was ever imported, so webpack/Turbopack had already excluded them.

Per-URL comparison of mobile-1 before/after shows where the 28 bytes come from:

| Request | Before | After | Delta |
|---|---|---|---|
| document `/` | 21,493 | 21,496 | +3 |
| `/?_rsc=...` prefetch | 3,174 | 3,175 | +1 |
| hashed CSS chunk | 14,631 | 14,655 | +24 |

The CSS chunk hash changed because Tailwind v4 auto content detection scans non-ignored files
including `docs/reports/*.md`. A controlled rebuild with `docs/reports` moved aside produced an
85,219 B stylesheet; the same build with the reports present produced 85,524 B, i.e. **305
uncompressed bytes (24 B transferred) of Tailwind utilities generated from class-like tokens in
mission reports**. The dependency removal itself left every JS chunk byte-identical (the root
chunk keeps the same content hash `06u3fo34cc4ga.js`).

> Superseded by 10C: by the time the fix was applied the reports themselves had grown, and the same
> mechanism measured **714 raw / 34 transferred bytes**. The mechanism and the fix are recorded in
> `MISSION-10C-ASSETS.md`; the point of this note is that the number grows with documentation, which
> is why the source scan was excluded rather than tolerated.

Consequences:

- 10A's benefit is supply-chain and install footprint (60 fewer packages, 2 advisories closed),
  not runtime bytes. That is the honest result and is recorded as such.
- Tailwind scanning `docs/` is a real, small asset defect. It belongs to 10C (scoped `@source`
  or `@source not "docs"`) and should be measured there, not bundled into this stage.

## 10. Residual risks

1. **Yarn was validated through `npx`, not a project toolchain.** `yarn@1.22.22` ran against a
   temporary copy of the two files, so the repository still has no Yarn binary. Yarn v1
   `--frozen-lockfile` passed; Yarn Berry (v2+) was not tested and would not read this v1
   lockfile anyway. npm is the canonical manager here.
2. **Seven dev-only advisories remain** in the eslint/build chain (table in section 5). Runtime
   audit is clean.
3. **No human visual sign-off** was possible for the screenshots (section 7).
4. **Desktop Lighthouse variance** is large; do not read the desktop medians as a change.
5. `npm ci` prints an `allowScripts` warning for `unrs-resolver` (pre-existing, unrelated).

## 11. Evidence

Artifacts are outside the repository, under `%TEMP%\opencode\`:

| Artifact | SHA-256 (first 16) |
|---|---|
| `mission10\audit-before.json` | copied from `mission09e` |
| `mission10\audit-after.json` | see session log |
| `mission10\after-layout.json` | `FE19AF5701DD532C` |
| `mission10\after-mobile-1.json` | `1C582E5DB8AA03D5` |
| `mission10\after-mobile-2.json` | `AFB896D04D010C35` |
| `mission10\after-mobile-3.json` | `BF861CDB99AF278D` |
| `mission10\after-desktop-1.json` | `8FA7D8C9F5AADD30` |
| `mission10\after-desktop-2.json` | `E548C47C8FE22683` |
| `mission10\after-desktop-3.json` | `1B146A1625A9070C` |
| `mission09e\before-layout.json`, `before-*-full.png` | pre-change baseline |
| `mission10\after-*-full.png`, `cmp-*.png` | post-change captures |
| `mission10\yarn-check\` | temporary `package.json` + `yarn.lock` used for the frozen Yarn resolve |

## 12. Verdict and next action

10A is complete on its approved scope: the three unused packages are gone from `package.json`,
`package-lock.json` and `yarn.lock`; the `source-map-js` advisory is closed with the targeted
override; both lockfiles are synchronised; clean install, type check, lint, build and a
no-regression runtime/visual check pass; runtime audit is clean; client transfer is measurably
unchanged and that is stated rather than spun.

Next action: proceed to 10B (reduced-motion CSS, `aria-hidden` overlays, About overlay text,
`transition-all` narrowing, mobile-menu `aria-expanded`/`aria-controls`, SkillsShowcase rAF
cleanup) and carry the Tailwind `docs/` content-scan finding into 10C.
