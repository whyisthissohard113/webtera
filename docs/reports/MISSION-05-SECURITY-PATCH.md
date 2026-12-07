# Mission 05 — Security patching and build stability

Scope covers WT-06, WT-07 and the build issues in WT-02. Work started on a clean `optimization/webtera-performance` checkout at `92682ff`. Framework and API changes are listed separately below. All tests are local or use mocked delivery. This mission has no production deployment.

## 05A — Framework and dependency changes

Next.js 16.x is Active LTS. GHSA-2464-fhr4-w9xw first received a 16.x fix in 16.4.1 and identifies Sharp 0.35.5 as the minimum fixed version. The maintainer's latest stable release and the npm registry both listed **16.5.0**. Its npm metadata requests Sharp **^0.35.6**. The user approved pinning Next.js and `eslint-config-next` to 16.5.0, removing the unused conflicting Lottie package, restoring dependencies and synchronising both lockfiles. [Advisory](https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw) · [Support policy](https://nextjs.org/support-policy) · [Release](https://github.com/vercel/next.js/releases/tag/v16.5.0) · [Registry metadata](https://registry.npmjs.org/next/latest)

Public Vercel evidence was limited to a successful HTTPS HEAD response with a Vercel request header and no framework version header. Public GitHub deployment metadata returned 403. The deployed Next.js and Sharp versions, glibc image runtime, Vercel installer, and production lockfile remain unverified. npm is the confirmed local installer. Both tracked lockfiles were retained and updated with approval so the patch does not depend on assuming Vercel's choice.

`@dotlottie/react-player` 1.6.19 declares React peer support through 18, while Webtera uses React 19.2.0. No application or tracker imports referenced it. The other Lottie package and unrelated dependencies remain. The targeted change covers `package.json`, `package-lock.json` and `yarn.lock`. npm resolved Next.js and ESLint config 16.5.0 and Sharp 0.35.6 in both lockfiles.

`next.config.ts`, `src/lib/devToCover.ts` and `src/app/page.tsx` disable SVG optimisation and remote redirects, allow only standard HTTPS image URLs under `media2.dev.to/dynamic/image/` and the documented legacy `res.cloudinary.com/practicaldev/image/fetch/`, and omit unsupported covers without omitting their posts. Ten locally checked URL cases and both configuration flags passed against the validator and Next.js 16.5.0. A public DEV sample returned the current path with no query, and three cover HEAD requests returned WebP with HTTP 200 and redirects disabled. The site's own DEV covers could not be confirmed from production evidence. [DEV cover example](https://dev.to/cdvillard/bringing-dev-to-to-your-blog-27nb) · [Next.js image config](https://nextjs.org/docs/app/api-reference/components/image)

The network-enabled build with image restrictions and pre-upgrade Next.js completed in **62.689 s** before the dependency restore.

The first standard npm clean install completed with 444 packages. The upgraded framework build passed in **52.740 s**, including Next.js type checking. Next.js 16.5.0 warned about existing custom cache headers on `/_next/static` and `/_next/image`. The framework patch now lets Next.js manage those headers. Site-specific asset cache headers remain.

A first audit identified a critical Windows advisory in transitive `cross-spawn` 7.0.6 and high findings in Axios 1.13.2, used by contact and presence. With separate approval, `npm update axios cross-spawn --package-lock-only --ignore-scripts --no-audit --no-fund --fetch-retries=0` updated the affected resolutions within their existing ranges. The final `npm ci --no-audit --no-fund --fetch-retries=0` installed **445 packages in 5 minutes**, exited 0 and used normal peer checks. npm warned that `unrs-resolver` has an install script outside its allowlist. npm dropped the failed optional native tracker entry from the Yarn lock. Its original locked entry was restored. The tracker module remains an optional dependency and was unavailable on this host. The final lockfile and installed metadata checks verified Next.js and ESLint config **16.5.0**, Sharp **0.35.6**, Axios **1.22.0**, cross-spawn **7.1.2** and a resolution for every direct dependency in the Yarn lock. Native Sharp loaded with libvips **8.18.8**. A Yarn install was not run. [Windows advisory](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) · [Follow-up advisory](https://github.com/advisories/GHSA-w3gc-668g-rf8f)

## 05B — API hardening

- **Contact route and UI:** `src/app/api/contact/route.ts`, `src/components/Contact.tsx`, `src/lib/contactFields.ts` and `src/lib/readJsonBody.ts` enforce a 32 KiB JSON request limit, string fields with maxima of 120/254/5,000, nonblank name/message, email format and a literal `true` privacy acknowledgement. User fields are escaped in HTML email and preserved in plain text. Provider requests have a timeout and reject redirects. Provider response content and exceptions are excluded from user errors and logs. The UI retains its existing form, Resend submission and Iubenda policy link.
- **Status and tracker:** `src/app/api/status/route.ts`, `src/lib/statusStore.ts`, `src/lib/readJsonBody.ts` and `scripts/tracker.js` fail closed when the configured secret is absent, require a string credential and compare fixed-length digests, enforce a 2 KiB request limit and accept only the existing statuses. The tracker requires explicit authentication configuration, disables redirects, applies a timeout and logs static outcomes or a numeric HTTP status. The public status read remains available with `Cache-Control: no-store`. Presence remains process-local and can reset or diverge on Vercel.
- **Abuse prevention:** Body limits and bounded provider calls limit per-request work. They leave aggregate request volume open. Review existing Vercel Firewall controls and with approval configure rate limiting scoped to contact POST requests, using initial observation to select a threshold. A process-local rate counter would be inconsistent across instances. No rate-limit vendor or deployment setting was changed. [Vercel rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)

## 05C — Quality assurance

| Check | Evidence |
|---|---|
| Final production-mode local build | `npm run build` exit 0 in **62.068 s**, including compile, type checks and sitemap generation. No build warnings printed. The chunk directory contained 21 JS files (**1,041,713 B**) and 1 CSS file (**88,723 B**) uncompressed. The CLI did not print per-route sizes. |
| TypeScript | Local `tsc --noEmit --incremental false` exited 0 in **12.713 s**. |
| ESLint | `npm run lint` exited 0 in **53.600 s**, with four unrelated warnings in `FullScreenSection.tsx`, `PostCard.tsx`, `StatusBadge.tsx` and `TechStack3D.tsx`. The tracker and all other changed source files had zero diagnostic errors or warnings. |
| Contact, status and tracker | **40 scripted cases passed**. A temporary Node harness used the actual handler sources with a standard-response shim and mocked network. Cases covered malformed/oversized/missing/wrong-type inputs, email and consent rejection, HTML escaping and plain text, successful mock delivery, generic provider errors, status writes with configured/missing/invalid authentication, status GET caching, and redacted tracker outcomes. The Windows native idle reader was mocked. |
| Local desktop and mobile Chrome smoke | 1440 px and 390 px showed the hero, contact form, section targets, Iubenda policy link and expected field limits. Enter opened the mobile menu, the reduced-motion query matched and required messages appeared. No contact POST or runtime exception was observed. Local status GET returned 200 with `no-store`. Desktop recorded no browser log errors. Mobile recorded two resource 404s and two browser security entries, the same categories observed in the Mission 04 loopback retest. No hydration pattern was recorded in those entries. |
| Dependency audit | Initial patched graph had 13 findings across all dependencies and 6 in the production graph, including one critical. Final `npm audit` reports **9** across all dependencies (6 high, 3 moderate) and **2** in the production graph (high `source-map-js` 1.2.1 and moderate `fflate` 0.8.2). Both audit scopes exit 1 for remaining transitive findings. Next.js, Sharp, Axios and cross-spawn do not appear in the final audit list. |

`source-map-js` is a PostCSS/Tailwind dependency and has a patched 1.2.2 release. `fflate` comes through the Three package graph. No request path feeding untrusted maps or archives to these packages was identified in the inspected routes. Review their reachability and resolutions before release. [Source map advisory](https://github.com/advisories/GHSA-68fv-2mgg-jv7q)

### Controlled Lighthouse on the patched local build

Used the previously approved Lighthouse **13.6.0** cache and installed headless Chrome. Ran three sequential audits per device after builds and dependency installs finished, using the [Mission 04](MISSION-04-BASELINE-SECURITY.md) default mobile simulation and desktop preset. The target was loopback `next start`. Mission 04 measured the public Vercel deployment. Differences in origin, runtime configuration and served integrations prevent attributing performance differences to this security patch. The public site was not re-audited or redeployed in this mission.

| Metric | Mission 04 public desktop | Mission 05 local desktop | Mission 04 public mobile | Mission 05 local mobile |
|---|---:|---:|---:|---:|
| Performance | 66 | 54 | 48 | 43 |
| Accessibility | 96 | 96 | 96 | 96 |
| Best Practices | 100 | 96 | 100 | 96 |
| SEO | 100 | 100 | 100 | 100 |
| FCP | 0.483 s | 0.567 s | 1.555 s | 0.999 s |
| LCP | 1.024 s | 1.666 s | 4.082 s | 5.958 s |
| CLS | 0.00121 | 0.00121 | 0.00052 | 0 |
| TBT | 588 ms | 3,446 ms | 4,626 ms | 4,439 ms |
| Speed Index | 2.058 s | 4.384 s | 8.544 s | 6.400 s |
| Script transfer | 307,597 B | 301,355 B | 428,217 B | 301,355 B |
| Long tasks | 8 | 20 | 20 | 20 |

All entries above are three-run medians. Local desktop Performance scores were **55, 54, 51** and mobile scores were **46, 41, 43**. Desktop TBT ranged **3,383–5,748 ms** and mobile **4,350–6,900 ms**. Each local run recorded four console entries. Two Vercel telemetry endpoints returned local 404s and caused two script MIME-type errors. The three mobile runs warned about CPU calibration. Performance and the measured accessibility findings remain outside this security patch.

Raw JSON is retained locally under the temporary folder `webtera-patched-lh-MrPcrq`, files `mobile-1.json` to `mobile-3.json` and `desktop-1.json` to `desktop-3.json`. To reproduce with the previously approved CLI, serve the production build on loopback and use `lighthouse http://127.0.0.1:32129/ --chrome-flags=--headless --only-categories=performance,accessibility,best-practices,seo --output=json`. Add `--preset=desktop` for desktop.

## Review groups, rollback and handover

| Group | Files |
|---|---|
| Framework, dependencies and image policy | `package.json`, `package-lock.json`, `yarn.lock`, `next.config.ts`, `src/app/page.tsx`, `src/lib/devToCover.ts` |
| Contact and status hardening | `src/app/api/contact/route.ts`, `src/app/api/status/route.ts`, `src/components/Contact.tsx`, `src/lib/contactFields.ts`, `src/lib/readJsonBody.ts`, `src/lib/statusStore.ts`, `scripts/tracker.js` |
| Persistent reporting | `docs/reports/MISSION-05-SECURITY-PATCH.md`, `docs/project/PROJECT-STATUS.md`, `docs/project/TASKS.md`, `docs/project/HANDOVER.md`, `docs/project/DECISIONS.md` |

The initial revision `92682ff` provides the pre-patch reference. During verification, the checkout and optimisation remote-tracking ref advanced to `480c41f`, which includes the source patch and an early report draft. The agent did not issue a commit, push, merge or deployment command. The final report and project updates remain working-tree changes. No production exploit check, production status write or real email occurred. The build rewrote `public/robots.txt`, which was restored. Historical Lighthouse SHA-256 remains `31718CBC508C4B888D0204CF52C16420A0C09306D0B61BDF329D88BA0BBB5E26`.

For a local rollback, review and reverse the affected group against `92682ff`, preserving any later edits. For the framework group, restore both locks with the manifest and use the corresponding approved installer before rebuilding. Keep the two routes and their shared helpers aligned when reversing the API group. If a deployed regression needs a rollback, obtain approval and select a known secure deployment. Returning to the old framework revision would reopen the documented advisory exposure.

**Next mission:** Proceed with registration of the existing OpenCode roles and security release readiness. Confirm deployment provenance, native tracker readiness, residual advisories and production contact abuse controls. Schedule integration cleanup after the security review and approval of the privacy replacement.
