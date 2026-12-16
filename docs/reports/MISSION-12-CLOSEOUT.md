# Mission 12 — Canonical hostname, privacy review and dependency cleanup

16 December 2026 · `whyisthissohard113/webtera` · `optimization/webtera-performance` · baseline `d476339`

The owner approvals for 12A, 12D.1 and 12D.2 were recorded in [DECISIONS.md](../project/DECISIONS.md) before implementation. This mission covers the approved code and documentation scope. Production release and publication of the privacy policy require separate approval.

## 12A · Approved dependency cleanup

Source and build-configuration review found no imports or runtime references to `@lottiefiles/react-lottie-player` 3.6.0, `react-intersection-observer` 10.0.0 or `@floating-ui/react` 0.27.16. Existing viewport logic uses the browser's `IntersectionObserver`. Floating UI appeared only in `experimental.optimizePackageImports` and was removed from that list.

The npm 11.19 package-lock-only uninstall removed the three direct entries and six orphaned packages (`@floating-ui/core`, `@floating-ui/dom`, `@floating-ui/react-dom`, `@floating-ui/utils`, `lottie-web` and `tabbable`). No retained npm package resolution changed. The Yarn v1 lock dropped the corresponding entries and unreachable React peer selectors, with React and React DOM still at 19.2.0. Both lockfiles are retained because the effective Vercel installer is unverified. The cached Yarn Classic 1.22.22 made a frozen install in an isolated directory with scripts disabled in 140.6 s and left `yarn.lock` byte-identical.

## 12D.1 · Canonical production origin

`src/lib/site.json` supplies `https://webtera.vercel.app` to Next.js metadata, the author link, Person JSON-LD and `next-sitemap`. Canonical and Open Graph URLs resolve to each content route, and Open Graph and Twitter use the same title, description and canonical-host preview image on each route. The first build exposed homepage index and canonical tags on the 404. Homepage-specific metadata now lives on `src/app/page.tsx` to keep those tags out of error pages. The previous unconfirmed Twitter creator handle was removed. Person identity, role and optional social links were preserved. Internal paths remain relative. The existing `hello@webtera.co.za` address remains in the draft.

The production build generates the robots file and sitemap index and child XML. The draft policy and site icon are excluded from the page sitemap. Generated sitemap XML files stay ignored by Git, following the existing repository policy. The tracked `public/robots.txt` matches the generator's canonical origin and allows crawlers to read the draft's page-level `noindex` directive. `README.md` records the canonical origin and build behaviour and points to the existing `.env.example` for Resend and optional social/feed configuration.

Public read-only HEAD checks returned HTTP **200** at the canonical homepage and **302** to each host's `/cgi-sys/suspendedpage.cgi` at `webtera.co.za` and `www.webtera.co.za`. With separate approval, confirm control of both aliases and restore their HTTPS web routing if the owner wants to retain old inbound links. Then configure a one-hop permanent redirect to the canonical origin and verify a deep path and query string, both aliases, HTTPS and the absence of redirect loops. Coordinate the web-only change with the mailbox administrator and preserve mail routing and authentication records. [Vercel domain redirect documentation](https://vercel.com/docs/domains/working-with-domains/deploying-and-redirecting).

## 12D.2 · Privacy policy

`/privacy` now presents a first-party policy draft with a visible pending-review marker, `noindex, follow` and sitemap exclusion. It covers the contact flow, Resend, Vercel, third-party content, storage, transfers, safeguards, POPIA rights and complaints. The owner and counsel must confirm the responsible party, legal grounds, retention, vendor arrangements, infrastructure behaviour, transfer safeguards and rights-handling process. The contact form, its acknowledgement and server validation are preserved. The [privacy legal review report](MISSION-12-PRIVACY-LEGAL-REVIEW.md) contains the proposed copy, processing evidence and publication checklist.

## Verification

The first in-place `npm ci` could not unlink the Next.js SWC native binary on Windows (`EPERM`). The reproducibility and build checks ran in a clean source snapshot outside the workspace. The snapshot copied source and lockfiles only and used development fixtures and mocked email delivery. The workspace dependency tree was restored from the verified install while preserving the byte-identical locked SWC binary. `npm ls --all --json` then exited 0 with no dependency problems.

| Check | Result |
|---|---|
| `npm ci --no-audit --no-fund --fetch-retries=0` | Exit 0, 363 packages in 179.9 s, Node 24.20.0 and npm 11.19.0. npm reported the existing `unrs-resolver` install-script allowlist warning. |
| `npm run build` | Exit 0, final metadata build in 30.0 s. Next.js 16.5.0 prerendered `/` and `/privacy` and served `/api/contact` dynamically. `next-sitemap` generated one sitemap index and one child. |
| `tsc --noEmit --incremental false` and `npm run lint` | Both exit 0. ESLint reported the three existing warnings in `FullScreenSection.tsx`, `PostCard.tsx` and `TechStack3D.tsx`. A targeted lint annotation permits importing the shared JSON in the CommonJS sitemap config. Postbuild was rerun successfully with that annotation present. |
| Production HTML and SEO routes | `/` and `/privacy` returned HTTP 200 with route-specific canonical and OG URL, aligned Twitter/OG tags, working canonical-host social image and the correct Person JSON-LD origin. `/privacy` emitted `noindex, follow` with the draft marker. A missing path returned HTTP 404 with Next.js `noindex` and no home canonical or conflicting index directives. |
| `robots.txt` and sitemap | Loopback HTTP 200. Robots allowed crawl access and pointed to the absolute canonical sitemap index. The child sitemap contained the canonical homepage as its sole page. `/privacy` and `/icon.svg` were absent from XML. |
| Mocked contact | Missing, false and string acknowledgements returned 400. Boolean true returned 200 and caused exactly one mocked Resend call. Verified reply address, escaped HTML and no acknowledgement field in the email payload. No outbound provider request or real email. |
| Chrome smoke, 412 × 823 | Two homepage privacy links and the contact checkbox were present. The privacy policy fit the viewport and displayed its draft marker. No console errors, app cookies, local/session storage entries or external HTTP requests were observed with the local, empty-DEV-feed settings. |
| `npm audit --omit=dev --json` | Exit 0 with zero reported production advisories. |
| `npm audit --json` | Exit 1 with eight transitive development findings. Moderate: `@humanfs/node`, `ajv`, `semver`. High: `brace-expansion`, `flatted`, `js-yaml`, `minimatch`, `picomatch`. Registry results changed since 10F, with no retained npm package resolutions changed in 12A. |

The role of the production Vercel installer, live dashboard settings, actual Resend delivery, preview locale/regions, real DEV cover fetch and legal approval remain unverified. The footer's React Turnstile credit describes an inactive integration and remains for release QA. The local browser smoke is evidence for this configured build and profile.

## Handover and rollback

Review the policy with the owner and legal adviser and finish release QA with a verified Vercel runtime, installer, dashboard settings and rollback target. Confirm contact rate-limiting, real DEV feed and covers, and complete real-device and screen-reader checks from Mission 11. The canonical code and draft policy have only local verification. Deployment and legal publication are separate gates.

For rollback on the optimisation branch, revert the Mission 12 changes through a normal reviewed commit. Restore `package.json`, `package-lock.json` and `yarn.lock` together with the matching Next.js import optimisation config if reverting 12A alone. Keep the draft indexing protections if only the content needs revision.

## Modified files

- Dependency graph and configuration: `package.json`, `package-lock.json`, `yarn.lock`, `next.config.ts`.
- Canonical and policy application files: `src/lib/site.json`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/components/PersonSchema.tsx`, `src/app/privacy/page.tsx`, `next-sitemap.config.js`, `public/robots.txt`.
- Project documentation: `README.md`, `docs/project/DECISIONS.md`, `docs/project/PROJECT-STATUS.md`, `docs/project/TASKS.md`, `docs/project/HANDOVER.md`, `docs/reports/MISSION-12-PRIVACY-LEGAL-REVIEW.md`, and this report.

Historical mission reports, the original Lighthouse report, contact source, DNS and Vercel configuration were preserved. The mission performed no production deployment, merge into `master` or real email delivery.
