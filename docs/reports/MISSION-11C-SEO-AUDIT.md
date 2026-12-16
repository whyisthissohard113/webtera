# Mission 11C - SEO / Navigation Audit

Date: 2026-12-15  
Branch: optimization/webtera-performance  
HEAD observed: 254995fdd922be281f93ece909ca95e8869e7fd3 (local)  
Working tree: dirty / uncommitted changes present from Mission 11A/11B (src/app/globals.css, src/app/page.tsx, src/components/About.tsx, src/components/Footer.tsx, src/components/Navbar.tsx, src/components/SkillsShowcase.tsx, docs/reports/MISSION-11A-LAYOUT-STABILITY.md, docs/reports/MISSION-11B-ACCESSIBILITY.md). Read-only audit; no files modified except this report.

## Scope / limits

- Read-only inspection only. No builds, no install, no deploy, no commit/push.
- Evidence from source/config/public files and existing reports. No browser console/network/Lighthouse run.
- Treated docs/reports as data.

## Evidence sources

- src/app/layout.tsx, src/app/page.tsx, src/app/privacy/page.tsx, src/app/not-found.tsx
- src/components/Navbar.tsx, src/components/Footer.tsx, src/components/Contact.tsx, src/components/PersonSchema.tsx
- src/components/DevToPosts.tsx, src/components/DevToPostsGrid.tsx, src/components/DevToPostsHeader.tsx, src/components/PostCard.tsx
- src/components/Hero.tsx, src/components/About.tsx, src/components/Process.tsx, src/components/SkillsShowcase.tsx, src/components/ReadyToStart.tsx, src/components/ResourceHints.tsx
- src/lib/devToCover.ts, src/lib/contactFields.ts, src/app/api/contact/route.ts
- 
ext.config.ts, 
ext-sitemap.config.js, public/robots.txt, public/sitemap.xml, public/sitemap-0.xml, public/site.webmanifest, package.json, README.md
- Prior context: docs/reports/MISSION-10-ASSET-DEPENDENCY-OPTIMISATION.md, docs/reports/MISSION-11A-LAYOUT-STABILITY.md

## Findings (by severity)

### High

1. **Posts nav/footer anchor can point to a missing section when DEV feed is empty (real runtime risk).**
   - Evidence: src/app/page.tsx:11-23,28-35,68-70 returns [] when DEVTO_USERNAME is unset, when DEV.to response is non-OK, when payload is not an array, or on fetch error. src/app/page.tsx:126 passes posts to <DevToPosts posts={posts} />.
   - Evidence: src/components/DevToPosts.tsx:9-16 returns 
ull when !posts || posts.length === 0; the #posts section is only rendered in the non-empty branch (id="posts" at line 15).
   - Evidence: Navbar always renders Posts link to #posts (src/components/Navbar.tsx:35,196-212). Footer always renders Posts link to #posts (src/components/Footer.tsx:264-270).
   - Impact: With the default/local state (DEVTO_USERNAME unset means empty array), users see "Posts" in nav/footer but clicking it has no target section; this is a broken internal navigation/UX issue and a weak content signal. It also means the "My Posts" H2 exists only conditionally.
   - Minimal correction options (do not implement now; pick one):
     - A) **Conditional nav/footer link:** render Posts link only when posts exist (requires passing a boolean/count from server page into Navbar/Footer, or moving nav links to shared config with a posts-available flag). Smallest behavior-safe fix.
     - B) **Always render an empty-state section:** keep id="posts" in DOM and show a small accessible empty/unavailable state when no posts. Preserves anchor but adds visible copy; needs content/UX approval.
     - C) **Fallback static posts/source:** not minimal; requires content/source decision.
   - Recommendation: Option A, unless product wants the section always visible.

2. **Production hostname/canonical configuration is inconsistent and needs owner decision (webtera.co.za vs webtera.vercel.app).**
   - Evidence (co.za): src/app/layout.tsx:35 metadataBase = new URL("https://webtera.co.za"); :43 canonical https://webtera.co.za; :57-58 author/creator URLs; :62 OG URL. src/components/PersonSchema.tsx:23 "url": "https://webtera.co.za". 
ext-sitemap.config.js:3 siteUrl: 'https://webtera.co.za'. public/robots.txt:6,9 Host/Sitemap use https://webtera.co.za. public/sitemap.xml and public/sitemap-0.xml use https://webtera.co.za URLs.
   - Evidence (vercel.app): README.md:198 live site links https://webtera.vercel.app. Mission target is https://webtera.vercel.app; AGENTS says "verify production domain separately".
   - Impact: If webtera.co.za is not the canonical production domain, metadata/canonical/sitemap/robots/schema all point crawlers to the wrong host. If webtera.co.za *is* the canonical domain, README/mission target are stale but SEO signals are internally consistent.
   - Owner-approval decision required: confirm canonical production hostname (webtera.co.za, webtera.vercel.app, or other). Then align metadataBase, canonical, OG url, PersonSchema url, next-sitemap siteUrl, generated robots/sitemap, and README. Also decide redirect direction (non-canonical -> canonical) at Vercel/domain level; no redirect config exists in repo (
ext.config.ts has no redirects, no vercel.json present).

### Medium

3. **Privacy draft is indexable, in sitemap, and linked publicly.**
   - Evidence: src/app/privacy/page.tsx:4-10 exports metadata with title/description/canonical but **no robots/noindex**. Global layout robots allow indexing (src/app/layout.tsx:88-99, index: true, ollow: true).
   - Evidence: page renders visible draft banner "Draft notice pending legal review" and states it "must be reviewed before publication or reliance" (src/app/privacy/page.tsx:28-42). Last updated text says "draft was last updated on 7 December 2026" (:151-156).
   - Evidence: Footer links to /privacy (src/components/Footer.tsx:273-280); contact form links to /privacy (src/components/Contact.tsx:792-799); sitemap includes https://webtera.co.za/privacy (public/sitemap-0.xml:5).
   - Impact: Draft legal notice can be crawled/indexed as a normal page. This conflicts with the "must be reviewed before publication or reliance" banner and project handover rule.
   - Minimal correction options (owner/legal decision):
     - A) Add page-level obots: { index: false, follow: true } (or noindex,nofollow per policy) in src/app/privacy/page.tsx metadata until legal approval; keep page reachable for contact-form consent link.
     - B) Exclude /privacy from sitemap/robots policy while draft (next-sitemap config / transform) and consider noindex.
     - C) After legal approval, remove draft banner and keep indexable.
   - Recommendation: A + B while draft; C only after owner/legal review. Do not publish as final without review (already project-gated).

4. **Sitemap includes /icon.svg URL and is a static public artifact that can be rewritten by build.**
   - Evidence: public/sitemap-0.xml contains home, /icon.svg, and /privacy (lines 3-5). package.json runs 
ext-sitemap postbuild ("postbuild": "next-sitemap"). 
ext-sitemap.config.js only sets siteUrl/generateRobotsTxt/policy allow /; no exclude/transform.
   - Impact: /icon.svg is not a content page and should not normally be in a page sitemap. Also committed public/robots.txt/sitemap files are generation outputs; builds can rewrite them (Mission 11A noted backup/restore). This creates noisy diffs and stale-date risk.
   - Minimal correction: configure 
ext-sitemap to exclude non-page assets (e.g. exclude /icon.svg, icon paths) and/or decide whether generated sitemap/robots files should be committed. Owner decision on commit policy.

5. **Obsolete Axios footer credit remains (confirmed).**
   - Evidence: src/components/Footer.tsx:69-74 lists Axios / https://axios-http.com in openSourceLibraries. src/components/Contact.tsx:498-506 explicitly documents fetch replaced axios; package.json has no axios dependency; no axios import found in src.
   - Impact: Stale public attribution/content; minor credibility/accuracy issue.
   - Minimal correction: remove the Axios entry from openSourceLibraries in src/components/Footer.tsx (or replace only if there is an actually used library to credit; do not add dependencies).

6. **PersonSchema is thin/inaccurate relative to visible branding.**
   - Evidence: src/components/PersonSchema.tsx:11-28 emits only @type Person, 
ame: "Damian Naidoo", jobTitle: "Web Developer", url: "https://webtera.co.za", optional sameAs from env vars. No description, image, worksFor/brand, address, or Organization entity for Webtera.
   - Evidence: Layout/visible site brands Webtera as "Full Stack Development & Software Architecture" / "Full Stack Engineer and Software Architect" (src/app/layout.tsx:36-41,63-66). Hero/About copy also positions as company/team ("We are Webtera...").
   - Impact: Structured data understates/partly mismatches brand positioning; missed entity signals. Not harmful, but low-quality.
   - Minimal correction: update jobTitle/add fields only if factually confirmed by owner (title, organization name/legal entity, sameAs handles). Do not invent credentials/company details.

### Low

7. **Twitter metadata has placeholder/consistency issues.**
   - Evidence: src/app/layout.tsx:76-82 sets 	witter.title to "Damian Naidoo | Full Stack Development" (different from default OG/site title "Webtera | Full Stack Development & Software Architecture"), description "Crafting efficient, scalable solutions in software & web." (shorter/different), creator: "@webtera" // Update with real handle if available.
   - Impact: Minor social-card inconsistency; placeholder handle may be wrong.
   - Minimal correction: align title/description with confirmed branding; remove or update creator only with owner-confirmed handle.

8. **Not-found page has no page metadata and no semantic H1.**
   - Evidence: src/app/not-found.tsx is a client component with no metadata export; it renders <StunningLoader finalMessage="PAGE NOT FOUND 404" ... /> (:73-80). Quick check found no <h1>/<h2> in StunningLoader.tsx for this message.
   - Impact: 404 pages are usually noindex by behavior, but missing explicit metadata/heading is a small accessibility/semantics gap.
   - Minimal correction: provide semantic heading in not-found UI (or ensure loader renders one) and consider explicit metadata if desired; keep UX intact.

9. **Heading hierarchy has multiple H2s in stylistic sections.**
   - Evidence: Hero uses a single H1 (src/components/Hero.tsx:230). Main sections use H2s: About (About.tsx:537), Process (Process.tsx:483), SkillsShowcase card title (SkillsShowcase.tsx:510, rendered per skill card => multiple H2s), ReadyToStart renders three H2s (ReadyToStart.tsx:474,495,505 for CODE/CREATE/CONQUER), Contact (Contact.tsx:540), DevToPosts header (DevToPostsHeader.tsx:81, conditional). Footer uses H3 (Footer.tsx:232,285 etc.). About experience cards use H3 (About.tsx:279).
   - Impact: Not broken, but document outline is noisy (especially 3 decorative H2s in ReadyToStart and repeated skill-card H2s). Screen-reader outline is less clear.
   - Minimal correction: keep one H2 per major section; demote decorative/repeated headings to styled p/span or use ria-hidden for visual duplicates where appropriate.

10. **Minor metadata/content polish issues.**
    - src/app/layout.tsx:37-41 title template/default are clear; description is good. Keywords include generic terms (low value, harmless).
    - OG image exists (public/og-image.jpg, 52713 bytes) and is referenced (/og-image.jpg) in layout OG/Twitter; alt present.
    - public/site.webmanifest is minimal (name/short_name/icons/theme/background/display) — acceptable; no description/start_url/scope/id.
    - src/app/not-found.tsx social/contact links use # fallback when env vars missing and include a #contact anchor; on a standalone 404 page this anchor is not present.
    - src/components/ReadyToStart.tsx has decorative particle/window-dependent rendering but no SEO impact (content is present).

## Metadata / structured-data inventory

| Area | Evidence | Status | Notes |
|---|---|---|---|
| Root metadata | src/app/layout.tsx:34-99 | Present | metadataBase/title/description/canonical/OG/Twitter/robots/icons/manifest set. |
| Home page metadata | src/app/page.tsx (no metadata export) | Inherits root | OK for single-page home. |
| Privacy metadata | src/app/privacy/page.tsx:4-10 | Present but risky | Canonical ok; missing noindex while draft. |
| Not-found metadata | src/app/not-found.tsx | Missing | Client component; no explicit metadata. |
| Canonical | layout.tsx:43, privacy/page.tsx:9 | Present | Points to webtera.co.za (owner decision). |
| OG/Twitter | layout.tsx:59-82 | Present | Image exists; title/creator inconsistency. |
| JSON-LD | src/components/PersonSchema.tsx injected in layout.tsx:117 | Present | Person only; jobTitle/URL/brand alignment needs confirmation. |
| Robots | public/robots.txt, layout.tsx:88-99 | Present | Public file allows all and points to co.za sitemap. |
| Sitemap | public/sitemap.xml, public/sitemap-0.xml, 
ext-sitemap.config.js | Present | Contains home, icon.svg, privacy; co.za host. |
| Manifest | public/site.webmanifest | Present | Minimal. |

## Internal navigation / anchor audit

| Link | Source | Target | Status |
|---|---|---|---|
| #about | Navbar/Footer | About section id="about" (About.tsx:510) | OK |
| #process | Navbar/Footer/Hero | Process section id="process" (Process.tsx:468) | OK |
| #services | Navbar/Footer | SkillsShowcase section id="services" (SkillsShowcase.tsx:721) | OK (label "Expertise") |
| #posts | Navbar/Footer | DevToPosts section id="posts" (DevToPosts.tsx:15) **only when posts non-empty** | **Broken when posts empty** |
| #contact | Navbar/Footer/Hero CTA/Process card/Skills CTA | Contact section id="contact" (Contact.tsx:534) | OK on home; not present on standalone not-found/privacy pages except as anchor link |
| /privacy | Footer/Contact consent | src/app/privacy/page.tsx | OK |
| / | Navbar/Footer/Not-found | Home | OK |

Notes: ReadyToStart uses id="ready" but is not linked from nav (no issue). 
ot-found.tsx uses #contact and social # fallbacks; these are weak on 404 page.

## DEV feed state audit

- **Empty state:** returns [] when DEVTO_USERNAME is missing (page.tsx:11-14), non-OK response (27-29), non-array payload (33-35), or thrown error (68-71). UI returns 
ull (DevToPosts.tsx:9-11) — no section, no message.
- **Failed state:** fetch errors/non-OK responses are swallowed to empty array after console error (page.tsx:27-29,68-71); user sees nothing, nav still links to #posts.
- **Success state:** maps up to 3 posts, normalizes fields, computes cover via getDevToCover (page.tsx:37-66); grid renders cards (DevToPostsGrid.tsx:18-29).
- **Cover policy:** getDevToCover allows only HTTPS DEV/Cloudinary cover hosts, rejects SVG/query/hash/creds/port/malformed URLs (src/lib/devToCover.ts:8-35). 
ext.config.ts image remotePatterns derives from same allowlist and disables SVG/redirects.
- **External fetch behavior:** server-side fetch evalidate: 3600, explicit Accept/User-Agent (page.tsx:17-25). No timeout/abort configured.

## Recommended minimal corrections (for orchestrator to assign)

1. **WT-SEO-1 (High, small):** Fix Posts anchor behavior. Preferred: conditionally render Posts nav/footer entries only when posts.length > 0 (or equivalent). Touch only nav/footer/page prop wiring; preserve layout/styling.
2. **WT-SEO-2 (High, owner decision):** Confirm canonical production host. After decision, align layout.tsx metadataBase/canonical/OG/Twitter/author URLs, PersonSchema.tsx URL/sameAs facts, 
ext-sitemap.config.js, public/robots.txt, sitemap files, and README.
3. **WT-SEO-3 (Medium, owner/legal decision):** Handle privacy draft indexing. Add page-level noindex while draft and exclude from sitemap if required; keep reachable from contact form.
4. **WT-SEO-4 (Medium, small):** Remove obsolete Axios credit from Footer.tsx open-source list.
5. **WT-SEO-5 (Medium, small):** Update next-sitemap config to exclude /icon.svg (and any other non-page assets) from sitemap; decide whether generated public sitemap/robots are source-of-truth or build artifacts.
6. **WT-SEO-6 (Low):** Align PersonSchema/Twitter metadata with confirmed brand facts (job title, handle, entity). No invented facts.
7. **WT-SEO-7 (Low):** Improve heading semantics (single H2 per major section where practical; demote decorative ReadyToStart/skill-card headings) and add semantic heading handling for not-found.

## Owner-approval decisions / blockers

- **Canonical host decision required:** webtera.co.za vs webtera.vercel.app (or other). Impacts metadata, schema, sitemap, robots, redirects.
- **Privacy publication/legal review required:** draft is indexable and publicly linked; do not make final without legal/owner review.
- **Twitter handle / brand facts confirmation:** @webtera and PersonSchema job title/entity details should be owner-confirmed.
- **Sitemap/robots artifact policy:** next-sitemap rewrites on build; decide commit expectations to avoid noisy diffs.

## Validation not run (read-only limits)

- No 
ext build / 
ext-sitemap run (would rewrite public files).
- No browser crawl of rendered DOM/head tags.
- No live production domain/redirect check.
- No Lighthouse/SEO crawler run.

## Residual risks

- Broken #posts anchor is likely visible in default deployments where DEVTO_USERNAME is unset.
- Search engines may index wrong host or draft privacy page until decisions are applied.
- Static sitemap dates/contents may drift from actual deploy unless generation policy is clarified.