# Mission 06 — OpenCode agents and security release readiness

7 December 2026 · `whyisthissohard113/webtera` · `optimization/webtera-performance` · starting revision `e0a2a66`.

**Outcome.** OpenCode registered all eight roles. A real Big Pickle session delegated to the auditor, which returned a read-only handover. The security patch has successful GitHub-reported Vercel previews. Production release still needs runtime and configuration evidence, a review of two transitive dependency findings, and separate approval. The owner selected **retire availability** as Mission 07 scope.

## 06A — OpenCode registration and delegation

OpenCode **2.4.5** loaded a single project registration for each of the eight existing roles from `.opencode/agents/`. `opencode.jsonc` makes `00-orchestrator` the default for newly selected sessions. The original companion kit was used as the source and its eight hashes were checked after copying. Active prompts point to root `AGENTS.md`, `docs/project/` and `docs/reports/`, and the parsed roles contained no legacy reporting paths. [OpenCode agent configuration](https://opencode.ai/docs/agents/) · [Permissions](https://opencode.ai/docs/permissions/)

| Role | Mode |
|---|---|
| `00-orchestrator` | Primary |
| `01-website-auditor` | Subagent |
| `02-cleanup-engineer` | Subagent |
| `03-performance-engineer` | Subagent |
| `04-asset-optimizer` | Subagent |
| `05-animation-engineer` | Subagent |
| `06-qa-engineer` | Subagent |
| `07-release-engineer` | Subagent |

`opencode debug agents` confirmed the modes and ordered delegation rules. The orchestrator allows the seven named workers. Workers decline nested delegation. Shell calls ask for approval. The orchestrator, auditor, QA and release agent have edit access limited to project records and reports; the implementation specialists use repository mission approvals. All eight omit hard-coded model IDs. `opencode models` listed `opencode/big-pickle`. The smoke test explicitly selected it for the parent, and under OpenCode's model rules the worker inherits that model.

The archived session used `opencode run --standalone --archived --format json --agent 00-orchestrator --model opencode/big-pickle`. The first session confirmed a completed `subagent` call but the worker read “registration” as a possible customer signup flow. The prompts were clarified and the smoke test repeated with OpenCode-only scope. The second OpenCode session exited 0, and its JSON shows one completed invocation of `01-website-auditor`. The worker returned **Evidence**, **Modified files**, **Validation**, **Blockers**, and **Next action** and cited both requested files. The parent read the two permitted files before delegation. The wrapper exited 1 because it expected only one parent tool event. Trace review showed two permitted reads and one delegation. `opencode session export` confirmed the child completed successfully on `opencode/big-pickle` with exactly two tool calls, both `read`. Worktree status and role hashes matched before and after. Both JSONL logs are temporary and outside the checkout.

## 06B — Security review

| Check | Evidence and smallest next action |
|---|---|
| Patched framework | Local install and both locks resolve **Next.js 16.5.0** and **Sharp 0.35.6**. Native Sharp loaded with libvips **8.18.8** on Windows Node **24.20.0**. This exceeds the Next.js advisory floor of 16.4.1 and Sharp floor of 0.35.5. Confirm the Linux or platform-managed image runtime in the intended release. [Next.js advisory](https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw) |
| `source-map-js` | **1.2.1** in both locks, through PostCSS and Tailwind tooling. Update only the transitive resolution to **1.2.2**, allowed by the existing `^1.2.1` ranges, with approval. Rebuild and compare both locks. No request path accepting customer source maps was found in the two API handlers. [Reviewed advisory](https://github.com/advisories/GHSA-68fv-2mgg-jv7q) |
| `fflate` | Both locks include **0.8.2** through `@types/three` and **0.6.10** through `three-stdlib`. The reviewed fixes are **0.8.3** and **0.6.11**. A newer unreviewed advisory also flags versions through 0.8.3, and upstream 0.8.4 notes a further unzip hang fix. Prefer removing the unused Three graph after approval. If it must remain, review 0.8.4 and 0.6.11 within the existing parent ranges and explicitly triage applicability of the newer advisory to each retained line. [Reviewed advisory](https://github.com/advisories/GHSA-px8p-9vwx-vf98) · [Newer advisory](https://github.com/advisories/GHSA-x98h-6g6q-7pp7) · [0.8.4 release](https://github.com/101arrowz/fflate/releases/tag/v0.8.4) |
| Three.js reachability | Source search found no import or require of `three`, `@react-three/fiber`, `@react-three/drei`, or `three-stdlib` in app, scripts or Next config. The visible `TechStack3D.tsx` uses GSAP and DOM elements. Trial removing only the three direct packages with approval, then confirm the two `fflate` paths are gone and check local build, types, audit and the About section visually. Preserve the existing component and animation. |
| Contact and status | Mission 05 hardens bounded JSON, typed form validation, acknowledgement, escaped mail content, generic errors, and status authentication. Its 40 mocked cases and production-mode build are the recorded regression evidence. Reconfirm in a production-equivalent preview with mocked mail delivery. Valid requests can still drive aggregate email volume. |
| DEV cover fallback | Re-ran ten URL fixtures and the SVG/redirect setting checks against Next.js 16.5.0. Eight covers from ten public DEV articles all matched the current path. The feed mapper retains posts when the cover is rejected, and `PostCard.tsx` renders the image only when defined. Confirm the configured site's actual feed and fallback in preview. |
| Desktop compatibility | Optional `desktop-idle` **1.3.0** remains locked but is absent on this Windows Node 24.20.0 host. Mission 05 mocked the native reader. The named `StackbyteStatusTracker` task was absent from the approved local lookup. Other machines and launch methods are unverified. With retirement selected, coordinate shutdown rather than investing in a new native package. If retirement is delayed, diagnose node-gyp/toolchain and perform an approved no-production-write smoke on the real workstation. [Native package](https://github.com/bithavoc/node-desktop-idle) |

`npm audit --omit=dev --json --ignore-scripts --fetch-retries=0` exited 1 with **one high, one moderate and zero critical**. The two packages above account for the findings, with two reported resolution paths for `fflate`. No dependency, lockfile or application change was made during this review.

## 06C — Vercel production and preview evidence

`gh api` reports GitHub default branch `master`. The latest listed **Production** deployment points to **`02002c2`** and Vercel's status is **success**. That revision's checked-in npm lock resolves **Next.js 16.1.6 / Sharp 0.34.5**. The public hostname returned HTTP 200 with a Vercel request header. Treat the older production source as a priority for release review. The production build log and effective image runtime are still unavailable. **Preview** records for **`480c41f`** and **`e0a2a66`** both have **success** statuses from Vercel. A successful preview record does not show installer, runtime, environment scopes or protection settings.

### Exact evidence required from the owner

| Dashboard location | Share these settings or sanitized log lines |
|---|---|
| Project Settings → Git | Connected repository, configured Production Branch, preview branch rules and any ignored-build setting. |
| Project Settings → Build and Deployment | Root Directory, Node.js version, Framework Preset, Install Command, Build Command, and whether either command is overridden. Repository defaults are `npm run build` followed by `next-sitemap`. The active Vercel lockfile and commands are not yet verified. |
| Current Production and candidate Preview → Deployment details/build logs | Source SHA, target environment, Node.js version, detected lockfile/package manager and version, actual install/build commands, detected Next.js version and completion status. |
| Image Optimization / deployment runtime | Confirmation of managed Vercel image processing versus a Next.js/Sharp runtime, plus the effective Sharp version or platform mitigation evidence. The repository lockfile alone does not establish the managed runtime. |
| Settings → Environment Variables and Deployment Protection | Names and scopes only for each environment, Preview protection mode and an approved access path. Verify Preview mail is mocked or isolated before any contact test. |
| Firewall | Existing `POST /api/contact` rules, action, rate key, window, threshold and event evidence. Share the same information for `POST /api/status` while it remains in use. |

Names found in current source include `RESEND_API_KEY`, `EMAIL_FROM`, `CONTACT_EMAIL` (or fallback `EMAIL_TO`), `STATUS_API_SECRET`, optional `DEVTO_USERNAME`, `NEXT_PUBLIC_IUBENDA_POLICY_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID` and the `NEXT_PUBLIC_SOCIAL_GITHUB`, `NEXT_PUBLIC_SOCIAL_LINKEDIN` and `NEXT_PUBLIC_SOCIAL_DEVTO` links. `TRACKER_API_URL` belongs on the tracker host and `STATUS_API_SECRET` is also needed there until retirement. Vercel Analytics and Speed Insights have no explicit application environment variable in their imports. Do not copy environment values or add variables solely because obsolete setup examples mention them.

### Security release checklist

- [x] Verify local framework, Sharp and image allowlist, inspect both lockfiles, and recover GitHub-reported preview and production evidence.
- [ ] Confirm production branch and installer and verify the candidate Preview runtime, environment scope, image covers and mocked contact path.
- [ ] Approve narrow dependency follow-up or explicitly accept residual risks. Repeat clean install, audit, type checks, lint and build on the candidate.
- [ ] Review contact volume in an observe/log rule scoped to `POST /api/contact`, confirm a suitable per-IP or approved key threshold, then approve enforcement and verify 429 handling. Keep status GET and ordinary navigation outside the contact rule. Vercel counters are regional. [Vercel WAF rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)
- [ ] Select a tested **patched** deployment as rollback target. The Production revision `02002c2` contains the older lock. If a secure prior deployment is unavailable, use a reviewed fix-forward or a separately approved temporary image control. Verify contact, image and status behaviour after any alias change. [Vercel rollback](https://vercel.com/docs/instant-rollback)
- [ ] Seek explicit production release approval. No release or firewall changes were performed. [Vercel environments](https://vercel.com/docs/deployments/environments) · [Deployment protection](https://vercel.com/docs/deployment-protection)

## 06D — Mission 07 brief for `02-cleanup-engineer`

**Scope decision:** Retire the availability indicator, desktop tracker, status API and navbar polling alongside the approved telemetry cleanup. This decision records scope. Implementation and rollout need separate approval. Treat privacy/telemetry and availability retirement as separate reviewable changes.

| Integration | Locations and current behaviour | Removal impact and acceptance |
|---|---|---|
| Iubenda | `src/components/IubendaScript.tsx`, `src/app/layout.tsx`, `src/types/iubenda.d.ts`, `src/components/ResourceHints.tsx`, `NEXT_PUBLIC_IUBENDA_POLICY_ID`, `.env.example` and README. The banner sets consent state and dispatches accepted/rejected events. Contact and Footer link to the hosted policy. | Replace both links with a reviewed, accessible first-party route before removing the banner. No Iubenda network or DNS hints remain. Preserve the contact acknowledgement and server check independently from the old analytics consent state. |
| GA | `src/components/GoogleAnalytics.tsx`, layout, resource hints and Iubenda consent types. `NEXT_PUBLIC_GA_MEASUREMENT_ID`. Conditional `gtag.js` mount and 500 ms consent poll. | Remove the loader, callback/listener coupling, vendor hints and unused type/config references. GA page-view collection ends. Verify no request or state updates are reintroduced after interaction. |
| Vercel Analytics | `@vercel/analytics`, root layout, both locks, Vercel project settings. Mounts outside the Iubenda gate. | Removing the mount and package ends app-side traffic analytics. Verify no `/_vercel/insights/` requests on preview. Review dashboard collection settings separately. |
| Vercel Speed Insights | `@vercel/speed-insights`, root layout, both locks, Vercel project settings. Mounts outside the Iubenda gate. | Removing the mount and package ends the app's real-user performance reporting. Preserve historical reports and use repeated lab checks. Verify no `/_vercel/speed-insights/` requests. |
| Functional availability | `src/components/Navbar.tsx` polls `/api/status` every 10 seconds and displays availability/modal controls. Unreferenced `src/components/StatusBadge.tsx` also has polling code. `src/app/api/status/route.ts`, `src/lib/statusStore.ts`, `scripts/tracker.js`, Windows wrappers and tracker docs. `TRACKER_API_URL`, `STATUS_API_SECRET`, package script `tracker`, `desktop-idle`, tracker `dotenv`. Axios also serves Contact. | Removes a public product feature and stops the status heartbeat. Inventory all operators and stop approved desktop jobs first. Remove both UI and server code, then retire deployment and tracker configuration. Check no polling, no abandoned clients retrying, and expected retirement behaviour for old status URLs. Remove packages only after confirming other callers. |

1. Draft a first-party `/privacy` page using verified controller identity, contact details, the submitted field categories, purposes, Resend recipient/processor roles, retention, applicable rights and how to contact the business. Include any remaining browser storage or monitoring based on evidence. Route the text and form wording for legal review before publication. Link the page from Contact and Footer and keep the API's explicit boolean acknowledgement and accessible form validation.
2. Capture before/after Network evidence on desktop and mobile, including reload and interaction. Remove the approved vendors, types, hints and configuration references. Keep Resend, essential site behaviour, and any unrelated resource hints. Keep old audit artifacts and historical records.
3. Coordinate retirement on operator workstations. Confirm whether the scheduled task, startup wrappers, manual processes or other service runners are active, obtain approval before stopping them, and verify heartbeat traffic stops. Preserve unrelated navigation and contact links when removing availability UI. Remove the status route, tracker entry points and obsolete config only after checking for other clients. Remove `dotenv` and `desktop-idle` only if unused. Retain Axios while Contact depends on it.
4. Run clean install with the confirmed lockfile, build, TypeScript, lint, phone/keyboard checks, valid and invalid contact tests with mocked delivery, privacy link checks, and absence-of-request tests. Verify production-changing dashboard actions and deployment separately. Report changes and rollback for each group.

## Change and verification record

- Added `opencode.jsonc` and the eight project Markdown definitions listed in 06A. Added this report and updated `docs/project/PROJECT-STATUS.md`, `TASKS.md`, `HANDOVER.md` and `DECISIONS.md`.
- At closeout, the owner approved committing and pushing the mission and set a standing workflow for future missions on the optimisation branch. Updated `AGENTS.md` and aligned the release engineer's instructions.
- Evidence sources included `git status`, `git diff`, `git ls-tree`, `git grep`, installed package metadata, both lockfiles, `npm audit`, Vercel-bot GitHub deployment status, public homepage HEAD, public DEV samples, the URL fixture harness and OpenCode CLI JSON events.
- Application, package declarations, lockfiles and original Lighthouse HTML stayed unchanged. The review involved no installation, service shutdown, live mail or production write. Repository publication is scoped to the optimisation branch.
