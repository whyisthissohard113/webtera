# Webtera roadmap

| Order | Priority | Work and exit criteria |
|---|---|---|
| 1 | Critical | Confirm the deployed Next.js and Sharp versions and image runtime. Identify the approved build environment, then finish baseline verification with successful build output, fresh mobile and desktop Lighthouse results, and interactive QA. Escalate confirmed production security exposure promptly for a patch decision. |
| 2 | Critical / High | With approval, patch the image pipeline and harden contact and status. Verify safe errors, valid contact delivery with a test or mocked provider, and authorised status updates. |
| 3 | High | Approve a first-party privacy notice and acknowledgement, flag legal review, and remove Iubenda plus agreed nonessential telemetry. Verify links, form behaviour and before-and-after network requests. |
| 4 | High | Keep hero content visible at initial render and reduce measured startup, offscreen and idle animation work. Compare equivalent traces and verify design, navigation and reduced motion. |
| 5 | Medium | Tune fonts, image priority and CSS. Verify unused dependencies with build and tracker checks. Confirm the canonical host and verify redirects, robots and sitemap. |
| 6 | Medium | Run QA for functionality, accessibility, responsive behaviour and performance. Prepare release and rollback evidence for separate deployment approval. |

Track individual items in [TASKS.md](TASKS.md). Assign one owner per stage and avoid overlapping file edits.
