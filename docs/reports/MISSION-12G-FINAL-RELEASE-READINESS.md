# Mission 12G — Final release readiness

16 December 2026 · `whyisthissohard113/webtera` · `optimization/webtera-performance` · QA baseline `4258cf7`

**NO-GO for production release.** The latest successful GitHub Production record points to a source revision with framework and image dependencies below the recorded patch floor. Verify the effective production runtime promptly and agree on the mitigation with the owner. The candidate also needs deployment-specific configuration evidence, contact abuse controls, an eligible patched rollback target and privacy publication approval. This mission authorises an optimisation branch push only.

## 12B/12C · Technical QA and scope

Baseline Chrome probes reproduced desktop overflow at a 1,350 px viewport, with 1,389 px document scroll width against 1,340 px client width at rest and 1,396 px during scroll. Temporarily hiding the Hero orb's rotating layer reduced the scroll width to 1,348 px. The Hero grid also allocated the full track width before its gap. The resulting change uses gap-aware fractional tracks and clips horizontal overflow at the Hero section. No document-wide overflow rule was added.

The baseline desktop Hero stat labels fell to an estimated **3.84:1** against the dark `#0D1117` base during scroll at 0.665 effective opacity. At initial and settled top-of-page readings, the plain body copy and stat labels measured **7.27:1** against that base and the solid white heading measured **17.20:1**. The candidate keeps paragraph, CTA and stats opacity steady through the scroll effect and preserves the transforms. The contrast calculation accounts for the captured computed alpha and the sampled base colour. Animated-gradient text and complex composited backgrounds require manual review across themes.

The baseline footer overlays let focus leave the panel, lacked named close buttons, and ignored Escape. The two panels now use native modal dialogs with labelled headings, focus on their close buttons and the existing close transition. The mobile navigation showed the same focus escape after its last link and lacked names on four icons. Its keyboard handler now wraps focus between the last link and menu toggle, and the icons have accessible names. The skill indicator dots were keyboard stops with empty click handlers, and the card stack exposed links on cards hidden by transforms. The dots now act as decorative indicators. The currently visible skill card controls which project link is in the Tab order.

The intermediate production build reproduced an About-section layout shift ranging from **0.444650 to 0.575197** across four desktop widths. The generated HTML put `section#about` in the visible document ahead of `h1`, which arrived inside a streamed segment after the empty Hero placeholder. The final change imports Hero statically, matching the Mission 11 fix for About's own insertion shift. Hero's decorative orb retains its deferred boundary.

Source and lockfile searches confirmed there was no active React Turnstile package, import or challenge integration. The stale footer credit was removed. The three recorded lint warnings were addressed by removing the unused tilt calculation and GSAP callback argument, and computing the deterministic PostCard rotations inside their effect. No dependency or lockfile edits were made.

| Final local test | Result |
|---|---|
| Clean install, production build and static output | `npm ci` installed 363 packages in 155.5 s with the existing `unrs-resolver` install-script allowlist warning. A clean final `npm run build` took 28.7 s and generated the sitemap. In its prerendered HTML the Hero heading precedes About. |
| TypeScript and ESLint | `tsc --noEmit --incremental false` and `npm run lint` both exited 0. No lint warnings or errors remained. |
| Responsive overflow and startup layout | Headless Chrome checked desktop widths 1,280, 1,350, 1,440 and 1,920 px with a 940 px height. Document scroll width equalled client width at rest and at the sampled Hero scroll position. No startup shift entry was observed in the four final desktop probes. Small post-scroll decorative/navigation movement remained below 0.0001 per probe. The 412 × 823 px mobile sample also had zero horizontal overflow. |
| Desktop and mobile keyboard traversal | With reduced motion and the mobile overlay closed, Chrome visited 31 desktop and 28 mobile Tab stops, including navigation, contact controls, privacy link and footer. All sampled stops matched `:focus-visible`. Desktop stops showed an outline or focus ring after the transition settled. Both footer dialogs focused their labelled close buttons, kept website controls outside the modal out of the Tab sequence, then closed on Escape and restored focus to the opener. |
| Mobile overlay | Enter and Space opened the menu. Escape and Space closed it. Keyboard activation of Our Story updated the anchor and restored focus to the visible menu toggle. Thirteen consecutive Tab steps stayed on the named menu links or toggle and wrapped to the toggle after Contact. A separate Shift+Tab check moved from the toggle to Contact and Tab returned to the toggle. |
| Motion and Hero contrast | Live reduce → no-preference → reduce produced 0 → 18 → 0 gradient animations, 0 → 3 → 0 pulses and no tilt → active tilt → reset tilt. Final plain hero stat text stayed at the estimated 7.27:1 during the same scroll sample. This covers the tested theme and sampled foreground/compositing assumptions. |
| Mocked contact and privacy | Blank input produced field validation and no POST. The browser rendered the expected feedback for mocked 400, 413, 500, network rejection and 200. All five intercepted POSTs carried Boolean acknowledgement. The clean browser QA runs emitted no console errors outside the four deliberately failed network responses. Local `/privacy` retained `noindex, follow`, visible draft copy and the public business email link. |
| DEV feed and image optimisation | With the feed unset, the local homepage rendered neither Posts nor its links. A separate production build with the DEV transport returning 503 also rendered neither, with zero browser errors. The populated production fixture rendered three articles plus the desktop, mobile and footer Posts links. The permitted cover was lazy-loaded via same-origin `/_next/image` and returned HTTP 200 `image/png` with the upstream HTTPS response mocked. The disallowed cover did not render and its article stayed present. The actual preview's configured feed remains to be verified. |
| Generated crawl files | `robots.txt` allowed `/` and referenced the canonical sitemap. The generated child sitemap listed only `https://webtera.vercel.app`, keeping the draft out of the sitemap. |

**Outstanding usability observations.** Optional social links become `href="#"` placeholders on the local unset configuration, including six desktop footer Tab stops. Verify the actual preview scopes and hide or correct empty destinations in a follow-up. The menu and footer overlay GSAP transitions are outside the reduced-motion logic checked for gradients, pulses and SkillsShowcase tilt. Complete the real-device, assistive-technology and gradient/composite contrast pass before release.

The fixture runner needed a Windows-compatible preload path and a retry for Chrome's transient lock on its debugging-port file. The first populated check rendered the posts but received HTTP 400 for the synthetic cover because Next.js used its HTTPS optimiser transport and the fixture initially mocked only `fetch`. The successful retry mocked that specific HTTPS response while keeping the Next.js image allowlist and validation active.

## 12E · Controlled performance

Measured the homepage on loopback `next start` with no configured DEV feed or email delivery. This profile is a local production-mode reference. It excludes authenticated Vercel preview conditions, real network latency and configured post images. The baseline uses the previous documented evidence for context, without attributing timing differences across machines or builds to a specific code change.

The series uses cached Lighthouse 13.8.0 and fresh headless Chrome 158 instances on Windows, on an Intel Core i5-4200M with four logical CPUs. Mobile uses simulated 150 ms RTT, 1,638.4 Kbps and 4× CPU slowdown at 412 × 823 px. Desktop uses the 1350 × 940 px preset with 40 ms RTT, 10,240 Kbps and 1× CPU. Device order alternates across the three pairs. Install, builds and the DEV fixtures are outside the measurement series. Two superseded builds were sampled during diagnosis and their probes were stopped once the next correction was ready. They are excluded from final aggregates.

| Final result, median (min–max) | Mobile, 3 runs | Desktop, 3 runs |
|---|---:|---:|
| Performance score | **68 (66–69)** | **69 (63–80)** |
| Accessibility / Best Practices / SEO | 100 / 100 / 100 every run | 100 / 100 / 100 every run |
| LCP, ms | 1,160 (1,007–1,673) | 494 (398–519) |
| TBT, ms | 3,549 (2,961–3,828) | 782 (415–1,156) |
| CLS | 0 (0–0) | 0 (0–0) |
| Total transfer, bytes | 373,195 (373,195–373,195) | 373,195 (373,195–373,195) |
| JavaScript transfer, bytes | 277,191 (277,191–277,191) | 277,191 (277,191–277,191) |
| Long tasks reported by Lighthouse | 20 (20–20) | 9 (6–20) |
| Longest reported task, ms | 1,036 (379–1,362) | 705 (400–726) |
| Lighthouse CPU benchmark index | 679.5 (542.5–1,057) | 813 (687–1,064.5) |
| Script evaluation, ms | 4,463 (4,114–4,738) | 887 (705–2,824) |
| Style and layout, ms | 4,251 (4,207–4,478) | 1,000 (648–4,793) |
| Console errors | 0 (0–0) | 0 (0–0) |

Two mobile runs reported a slow-CPU warning. Desktop blocking time and style/layout varied considerably even in the same series. Lighthouse attributed 2,525–3,058 ms of mobile script execution to the React and Next.js chunk `06u3fo34cc4ga.js`, and 1,097–1,238 ms to GSAP chunk `0icdx8t35pcf8.js`. The desktop slow run recorded 1,766 ms of GSAP scripting and 4,793 ms of style/layout. These script and layout samples point to startup hydration, animation work and layout as the current performance priorities. They cannot by themselves isolate a specific component or a production timing gain.

Raw Lighthouse JSONs are in the temporary 12G `lighthouse/` folder. SHA-256 prefixes in run-number order are mobile `bc9f2d1829871f37`, `4fbebb0e40aa7a04`, `e4702d277466af8e` and desktop `89bf5633787717b6`, `c70ac4a9bc73d62b`, `847dded12c1c6e20`.

For a 95+ performance target under this lab profile, evaluate two changes independently. First, move static below-fold copy out of shared client rendering where feasible, retain server-rendered geometry and hydrate interaction near the viewport. Second, profile GSAP and ScrollTrigger registrations and per-frame style changes. Trial a smaller set of scoped observers and composited effects for below-fold decoration, keeping the current appearance and delayed orb. Compare script evaluation, style/layout, TBT and CLS under an approved paired experiment with a representative configured feed. These options require separate design and performance approval.

## 12F · Deployment and security evidence

| Item | Evidence and owner action |
|---|---|
| Production source | GitHub records successful Production deployment `5303289802` for `02002c2fcf0790ecf59afdb06bec45b64a8e9452`, also the remote `master` tip at audit time. The public alias returned `/` 200 and `/privacy` 404, consistent with the older source. Confirm that exact deployment owns `webtera.vercel.app` in the Vercel Production tile. [GitHub production deployment](https://github.com/whyisthissohard113/webtera/deployments/Production). |
| Existing Preview | GitHub records successful Preview deployment `8593137591` for `4258cf7`, the Mission 12 baseline. The Vercel commit check points at `DHKXC8LYxkkK9CfUmUdwM4tGa272`. Generated Preview URLs for `4258cf7` and `d476339` returned HTTP 302 to Vercel on unauthenticated access. Use the final pushed commit's Preview entry and an owner-authorised Vercel session for equivalent testing. [Vercel baseline preview entry](https://vercel.com/shadrack-naidoos-projects/webtera/DHKXC8LYxkkK9CfUmUdwM4tGa272). |
| Build, installer and runtime | Local Node 24.20.0, npm 11.19.0, npm lockfile, Next.js 16.5.0 and Sharp 0.35.6 with libvips 8.18.8. Both tracked candidate locks resolve the same Next.js and Sharp versions. Vercel Node, installer/version, effective lock and runtime/optimiser implementation remain unverified. In **Settings → Build and Deployment**, record Root Directory, Framework Preset, Node version and command overrides. Open both Production and final Preview **Build Logs** and capture the exact source SHA, install command/detected lockfile, package-manager version, detected Next.js and build result. Use dependency/build evidence or an owner-provided diagnostic to identify the deployed Sharp version and whether Vercel's platform image optimiser handles requests. [Build logs](https://vercel.com/docs/deployments/logs) · [Package manager detection](https://vercel.com/docs/package-managers). |
| Contact abuse controls | Candidate source enforces request-size and field limits, privacy acknowledgement, timeout and generic delivery errors. Request-frequency control is deployment-specific. In **Firewall → Configure**, locate a rule with **Request Path equals `/api/contact`** and **Method equals `POST`**. Record environment/hostname scope, counting key, limit, time window, action and monitored events. If absent, get approval for a plan-supported per-IP limit calibrated to normal traffic and test only against an authorised mock-delivery preview. Verify expected `429` handling and normal form success there. [Rule fields](https://vercel.com/docs/vercel-firewall/vercel-waf/rule-configuration) · [Rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting). |
| Environment scopes | In **Settings → Environment Variables**, verify names and target scopes privately. `RESEND_API_KEY`, `EMAIL_FROM`, `CONTACT_EMAIL` are server-side production delivery configuration. `EMAIL_TO` is the legacy recipient fallback. Ensure sender verification and an explicit controlled inbox. Preview must use an approved isolated or mocked delivery path. `DEVTO_USERNAME` is optional server-side feed configuration. `NEXT_PUBLIC_SOCIAL_GITHUB`, `NEXT_PUBLIC_SOCIAL_LINKEDIN` and `NEXT_PUBLIC_SOCIAL_DEVTO` are optional public build-time link configuration. Share only presence and scope, not values. [Vercel environments](https://vercel.com/docs/environment-variables). |
| Retired configuration | Confirm on **Settings → Environment Variables** that `NEXT_PUBLIC_IUBENDA_POLICY_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID` and `STATUS_API_SECRET` are retired from the candidate release scopes. In project **Analytics**, **Speed Insights** and **Integrations**, confirm collection is disabled where agreed. In **Firewall → Configure**, identify any old `/api/status` rule. Have the operator confirm old desktop tracker jobs are stopped. Obtain separate approval for dashboard changes and account for the still-older production revision before removing anything it might use. |
| DEV feed | Verify `DEVTO_USERNAME` presence and Preview/Production scope privately. In the authorised preview, confirm the expected account's posts link to the matching articles and allowed covers load through same-origin `/_next/image`. Keep the empty and unavailable states accessible through normal navigation. |
| Rollback candidate | `4258cf7` is a patched **source candidate** with a successful Vercel Preview record and prior local Mission 12 QA. Vercel has not demonstrated that it is an eligible patched Production rollback target. In **Deployments**, record a known-good patched Production deployment ID, source SHA, runtime and eligibility. If none exists, arrange an authorised tested patched recovery deployment before release. [Instant Rollback eligibility](https://vercel.com/docs/instant-rollback). |

### Security findings and development advisory triage

- **Production provenance risk.** Both locks at `02002c2` resolve Next.js **16.1.6**, and Next's Sharp resolution is **0.34.5**. The source enabled remote SVG optimisation and used broad DEV/Cloudinary patterns. The vendor's critical advisory identifies Next.js 16.4.1 and Sharp 0.35.5 as the relevant patch floors. The source predates Mission 05 hardening. The effective Vercel image runtime and exposure remain unverified. The owner should prioritise an approved mitigation if the patch is absent. Candidate source retains the narrow HTTPS allowlist, remote SVG denial, zero upstream redirects and constrained image response CSP. [Vendor advisory](https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw) · [Patch evidence](MISSION-05-SECURITY-PATCH.md).
- `npm audit --omit=dev --json` exited 0 with **zero** reported production findings for the candidate lock. Full `npm audit --json` exited 1 with **eight package findings**, three moderate and five high. All affected nodes are development tools. The eight findings do not imply eight individual advisories, since several packages aggregate multiple advisories.

| Finding | Installed affected path | Patched floor in this audit |
|---|---|---|
| `@humanfs/node` · moderate | 0.16.7 via ESLint filesystem tooling | 0.16.8 |
| `ajv` · moderate | 6.12.6 via ESLint configuration schema validation | 6.14.0 |
| `brace-expansion` · high | 1.1.12 via ESLint `minimatch` | 1.1.21 |
| `flatted` · high | 3.3.3 via ESLint `file-entry-cache` and `flat-cache` | 3.4.2 |
| `js-yaml` · high | 4.1.1 via `@eslint/eslintrc` | 4.3.2 |
| `minimatch` · high | 3.1.2 via ESLint config/import/accessibility plugins | 3.1.4 |
| `picomatch` · high | 2.3.1 via sitemap globbing and 4.0.3 via ESLint resolver `tinyglobby` | 2.3.2 and 4.0.4 respectively |
| `semver` · moderate | 6.3.1 via ESLint plugins and 7.7.3 via `is-bun-module` in the ESLint resolver | 6.3.2 and 7.8.6 respectively |

Prioritise high-severity lint and build tooling updates for workflows handling untrusted repository contributions. Obtain specific approval before changing resolutions. Check parent range compatibility, use the smallest maintainable lock update across both authorities, clean-install, lint, build and rerun the full and production-only audits. The production Sharp dependency uses semver 7.8.6. The candidate's two lockfiles were left intact.

## Production deployment checklist

- [ ] Confirm the final Preview's commit, Node, package manager, effective lockfile and runtime evidence. Check canonical, robots, single-page sitemap, privacy draft protection and status API retirement through safe GET requests.
- [ ] Obtain owner and legal sign-off before publishing the policy. Keep the draft marker, page `noindex` and sitemap exclusion in the meantime, and preserve the public mailbox and mail DNS. Resolve any separate web alias/redirect request under its own approval. [Privacy legal checklist](MISSION-12-PRIVACY-LEGAL-REVIEW.md).
- [ ] Review dashboard analytics retirement, environment scopes, abuse controls and real DEV feed/cover behaviour. Run the outstanding manual keyboard, contrast, real-device and assistive-technology checks and verify any remaining CLS outlier. Use mocked provider delivery unless a live email test is approved.
- [ ] Capture the patched rollback deployment details and approval. Establish pre-release error and contact baselines and a monitoring owner. Obtain explicit approval for the production merge or promotion. [Vercel promotion and rebuild behaviour](https://vercel.com/docs/deployments/promoting-a-deployment).
- [ ] During the authorised release, validate the immutable deployment ID and SHA behind `webtera.vercel.app`. Check response health, canonical, robots, privacy visibility and indexing state, DEV rendering, console errors and contact error rates. Watch production logs and Firewall after the cutover. [Accessing Vercel build logs](https://vercel.com/docs/deployments/logs).

## Rollback procedure

1. If an authorised release causes sustained 5xx errors, broken navigation or contact delivery failures, record timestamps, deployment ID, source SHA, symptoms and scope. Check whether a recent firewall or configuration change caused the incident.
2. With owner approval, select the previously verified eligible patched Production deployment in **Deployments → … → Instant Rollback**. Eligibility depends on prior Production assignment and plan. The existing `4258cf7` preview alone does not qualify. If there is no eligible patched deployment, use the pre-approved patched recovery deployment path and revalidate Production settings for any rebuild. [Instant Rollback](https://vercel.com/docs/instant-rollback) · [Promotion options](https://vercel.com/docs/deployments/promoting-a-deployment).
3. Confirm the canonical alias serves the chosen deployment and its patched runtime. Verify public routes, metadata, privacy controls, firewall rule state and contact health from logs or approved tests. Instant Rollback can restore an older build with its configuration snapshot. Record the outcome and coordinate re-enabling normal production auto-assignment under owner approval.

## Files and workflow

Application changes are scoped to `src/app/page.tsx`, `src/components/Footer.tsx`, `FullScreenSection.tsx`, `Hero.tsx`, `Navbar.tsx`, `PostCard.tsx`, `SkillsShowcase.tsx` and `TechStack3D.tsx`. Project status, tasks, decisions and handover were reconciled alongside this report. Prior reports and the archived Lighthouse file were preserved. Temporary tests, fixtures, build output and Lighthouse JSON were kept outside the checkout.
