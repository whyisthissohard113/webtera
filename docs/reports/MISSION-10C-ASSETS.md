# Mission 10C - Asset, font and CSS-source corrections

Date: 2026-12-14
Branch: `optimization/webtera-performance`
Base commit: `8432693` (Mission 10B)
Status: implemented and verified locally; part of the Mission 10 closeout. **Not merged or deployed.**

## 1. Scope and authorisation

Mission 10C as authorised in the Mission 10 brief: remove dead Google Fonts preconnects, review the
Geist/Geist Mono preload and weights, below-the-fold image loading and fetch priority, responsive
`sizes`, CSS coverage, and the social preview image, while preserving the existing image security
restrictions and visual quality and measuring the actual effect of each change.

Out of scope and not done: no redesign, no font family change, no dependency or lockfile change, no
change to `next.config.ts` image security settings, no deploy.

## 2. Changes

### 2.1 Dead Google Fonts preconnects removed - `src/components/ResourceHints.tsx:4-7`

`next/font` self-hosts Geist/Geist Mono, so the two `preconnect` hints to `fonts.googleapis.com` and
`fonts.gstatic.com` opened connections that were never used. Both were removed; the `dev.to` and
`res.cloudinary.com` `dns-prefetch` hints remain untouched because those origins are real (cover
images).

Measured: document HTML preconnect links 2 -> 0, and no request to either Google Fonts origin exists
in the build output or in the captured network log.

### 2.2 Tailwind content scanning restricted to application source - `src/app/globals.css:1-7`

Tailwind v4 automatic source detection was scanning `docs/`, turning class-like tokens in mission
reports into utilities that the site never uses, and changing the CSS chunk hash every time a report
was written. Added:

```css
@source not "../../docs";
```

The `@import "tailwindcss"` line and all utilities/keyframes are unchanged.

Measured with a controlled A/B build of the same tree (identical source, only this directive
toggled):

| Build | CSS file | Raw bytes | Transferred (gzip) |
|---|---|---|---|
| automatic scan (directive commented out) | `10415irogaenh.css` | 86,399 | 14,741 (captured on the same server) |
| `@source not "../../docs"` | `1qmnofowkp0l3.css` | **85,685** | **14,707** |

Raw delta **-714 B (-0.83 %)**; wire delta **-34 B** measured between the pre-10C build and the final
build on the same server. The raw figure grew from the 305 B first observed during 10A because more
report files (including the 10B report) had been added, which is exactly the instability this
removes: CSS output no longer depends on documentation content.

The final chunk is 85,685 B raw / 14,707 B transferred and `@source` does not leak into the output
(0 matches). The 10B reduced-motion block is still present in the built CSS (1 match), as is
`.gradient-animated-text` (1 match).

### 2.3 Dev.to cover images: no eager/high-priority loading - `src/components/PostCard.tsx:275-278`

The posts section is the last content block before the contact section and footer (page order:
Hero, About, Process, SkillsShowcase, ReadyToStart, Posts, Contact, Footer), so every cover is below
the fold. The previous behaviour loaded the first two covers with `loading="eager"` and
`fetchPriority="high"`, competing with the LCP text. Changed to `loading="lazy"` for every card and
removed the `fetchPriority` override. `sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"`,
`fill`, `quality={75}` and the `next/image` AVIF/WebP pipeline are unchanged, as are the
`dangerouslyAllowSVG: false`, CSP and remote-pattern restrictions in `next.config.ts`.

**Not measurable in this environment:** `DEVTO_USERNAME` is unset, so the dev.to fetch returns no
posts and the audited build contains no cover images. The change is verified by source/build
inspection only and is not claimed as a byte win.

### 2.4 Social preview image recompressed - `public/og-image.jpg`

The 1200x630 JPEG was 245,255 B. It was re-encoded with sharp 0.35.6 at JPEG quality 85, mozjpeg,
progressive, 4:4:4 chroma. Dimensions and format are unchanged (1200x630 JPEG progressive), so the
Open Graph/Twitter metadata in `src/app/layout.tsx` and the immutable cache header in
`next.config.ts` stay valid.

| Measure | Before | After |
|---|---|---|
| Bytes | 245,255 | **52,713** |
| Reduction | - | **192,542 B (78.5 %)** |
| Mean absolute channel difference | - | 0.77 / 255 |
| Max channel difference | - | 53 / 255 |
| PSNR | - | **40.61 dB** |

Served check: `GET /og-image.jpg` -> 200, 52,713 B, `image/jpeg`,
`Cache-Control: public, max-age=31536000, immutable`.

**Limitation:** the OG image is a social-preview asset, not page weight, and the orchestrator model
cannot view images, so fidelity is evidenced by PSNR/mean-difference rather than human review. A
visual glance before release is still worthwhile.

### 2.5 Fonts reviewed, deliberately unchanged - `src/app/layout.tsx:9-24`

- Geist and Geist Mono are variable fonts; next/font already emits one latin file per family
  (29,784 B sans, 23,604 B mono) plus other unicode ranges, and the page requests exactly those two.
  There is no weight duplication to remove.
- Sans preload stays: it is the LCP text face.
- `preload: false` for Geist Mono **was tested and reverted**. With the preload removed, Chrome still
  requested the mono file at VeryHigh priority (offscreen text is laid out), so the bytes and
  priority were unchanged; the only difference was later discovery. Keeping the explicit preload is
  the original, better-timed configuration, and no improvement could be claimed for the variant.

## 3. Verification

| Check | Command | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | exit 0 |
| Lint | `npm run lint` | exit 0, 3 pre-existing warnings |
| Build | `npm run build` | exit 0 (x4: initial, A/B disabled, A/B restored, final) |
| Public artefacts | hash check after each build | `robots.txt` `71864874...`, `sitemap.xml` `FB5726B8...`, `sitemap-0.xml` `85CDF585...` unchanged |
| Runtime | `next start -p 33165`, `GET /` | 200, 111,825 B |
| Console | all six Lighthouse runs + CDP captures | 0 errors |
| A11y / BP / SEO | all six Lighthouse runs | 100 / 100 / 100 |
| CLS | all six Lighthouse runs | 0 (desktop 0.000006) |
| Unused CSS | Lighthouse `unused-css-rules` | 0 items |

### 3.1 Network totals (same server, 412x823, 9 s settle, CDP)

| Measure | Before (10B build) | After (10C build) |
|---|---|---|
| Requests | 29 | 29 |
| Total transfer | 393,301 B | **393,124 B (-177 B, -0.045 %)** |
| Document | 21,568 B | 21,501 B (-67 B) |
| Stylesheet | 14,741 B | 14,707 B (-34 B) |
| Fonts | 53,388 B (2 files) | 53,388 B (2 files) |
| Preconnect links | 2 | 0 |

The page payload is therefore essentially unchanged, which is the honest result: this stage removed
waste and instability, not shipped weight. The large measured win in 10C is the preview image
(-192,542 B), which is fetched by social scrapers, not by page visitors.

### 3.2 Lighthouse regression check (Lighthouse 13.6.0, three runs per form factor)

| Run | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | Bootup | Main-thread | NCA | Req | Bytes | Errors | bench |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| mobile-1 | 67 | 100 | 100 | 100 | 1,493 | 1,493 | 3,997 | 0 | 4,493 | 14,460 | 17 | 29 | 393,124 | 0 | 832 |
| mobile-2 | 66 | 100 | 100 | 100 | 1,246 | 1,246 | 4,071 | 0 | 3,879 | 13,177 | 17 | 29 | 393,124 | 0 | 872.5 |
| mobile-3 | 70 | 100 | 100 | 100 | 1,279 | 1,279 | 2,112 | 0 | 3,843 | 11,061 | 17 | 29 | 393,124 | 0 | 951 |
| desktop-1 | 74 | 100 | 100 | 100 | 448 | 448 | 543 | ~0 | 776 | 2,915 | 19 | 31 | 393,124 | 0 | 887 |
| desktop-2 | 75 | 100 | 100 | 100 | 431 | 431 | 510 | ~0 | 738 | 2,766 | 19 | 31 | 393,124 | 0 | 1,148.5 |
| desktop-3 | 74 | 100 | 100 | 100 | 421 | 421 | 523 | ~0 | 814 | 3,387 | 19 | 31 | 393,124 | 0 | 846 |

Medians (min-max):

| Metric | Mobile | Desktop |
|---|---|---|
| Perf | 67 (66-70) | 74 (74-75) |
| LCP | 1,279 (1,246-1,493) | 431 (421-448) |
| TBT | 3,997 (2,112-4,071) | 523 (510-543) |
| Bootup | 3,879 (3,843-4,493) | 776 (738-814) |
| Main-thread | 13,177 (11,061-14,460) | 2,915 (2,766-3,387) |
| CLS | 0 | ~0 |
| Bytes | 393,124 | 393,124 |

Interpretation limits:

- No JavaScript was added and the stylesheet got smaller, so these runs are a regression check, not a
  benefit claim. Mobile TBT median is higher than the 10A set (3,997 vs 2,472 ms) while desktop is
  lower (523 vs 703 ms); with `benchmarkIndex` 832-951 and a 1,959 ms mobile TBT spread, the host is
  the dominant variable. 10E owns the paired/interleaved measurement that can decide this.
- Non-composited animations stay at 17 mobile / 19 desktop in normal motion. 10B stops those loops
  only for `prefers-reduced-motion`; making the gradient loop composited would be a visual/CSS
  redesign and is not part of this mission.
- Unused JavaScript remains 44 KiB (`06u3fo34cc4ga.js` 22,932 B and `2tz3_0qpib45f.js` 22,288 B) and
  is the explicit target of 10D.

## 4. Residual risks

1. **No human visual review of the recompressed OG image.** PSNR 40.61 dB and a 0.77/255 mean
   difference are strong, but this is not a visual sign-off.
2. **Cover-image loading is unmeasured** because no dev.to posts are fetched without
   `DEVTO_USERNAME`. The markup change is correct by inspection; verify on a deployment with the env
   var set (10E can only validate the contract, not the images).
3. **Lighthouse host variance** is larger than every 10C byte delta; do not read section 3.2 as a
   change.
4. `@source not "../../docs"` assumes documentation is never rendered. If a future page is authored
   under `docs/`, it must be moved under `src/` to get utilities.
5. The CSS A/B compressed delta (-34 B) is measured between the pre-10C build and the final build;
   the two A/B builds themselves recorded raw sizes only, which is why both raw and wire numbers are
   reported above.

## 5. Evidence

Artifacts outside the repository under `%TEMP%\opencode\mission10\`:

| Artifact | SHA-256 (first 16) |
|---|---|
| `10c-mobile-1.json` | `90F1611FB4E1807A` |
| `10c-mobile-2.json` | `72457B0F1659BD77` |
| `10c-mobile-3.json` | `10E8CB81DDF69E00` |
| `10c-desktop-1.json` | `B0F963D604B9ED12` |
| `10c-desktop-2.json` | `1D68619E5D3CF3E9` |
| `10c-desktop-3.json` | `CFA0A1F6F7D5B9F4` |
| `net-before.json` | `8EAB18C6EF2E32B6` |
| `net-final.json` | `DA2CBBA1084A48FD` |
| `og-image-original.jpg` (backup) | `61196BBBB4803E3A` |
| `public/og-image.jpg` (new) | `2C97255E601E0EC8` |

## 6. Verdict and next action

10C is complete on its approved scope: two dead preconnects removed, Tailwind no longer scans
documentation (-714 B raw, stable CSS hash), covers no longer load eagerly at high priority, the OG
image is 78.5 % smaller at high fidelity, and the font setup was reviewed and deliberately left
alone with the negative result recorded. Page payload changed by -177 B (-0.045 %); no performance
improvement is claimed from these changes.

Next action: 10D - capture a main-thread trace, map the root chunk and GSAP/hydration cost to source,
and make small measured rendering/JavaScript changes.
