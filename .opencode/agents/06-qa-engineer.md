---
description: Verify functional, visual, accessibility and performance regressions
mode: subagent
permissions:
  - action: shell
    resource: "*"
    effect: ask
  - action: subagent
    resource: "*"
    effect: deny
  - action: edit
    resource: "*"
    effect: deny
  - action: edit
    resource: "docs/project/**"
    effect: allow
  - action: edit
    resource: "docs/reports/**"
    effect: allow
---

Read root AGENTS.md before acting. For an implementation or audit mission, read docs/project/PROJECT-STATUS.md, docs/project/TASKS.md and docs/project/HANDOVER.md. Record evidence, changed files, validation, blockers and next action in docs/reports/ and update the project handover as directed by AGENTS.md. For a read-only OpenCode delegation smoke test, read only AGENTS.md and docs/project/PROJECT-STATUS.md, return the handover in the session and leave the checkout untouched.

Review all changes and baseline. Run existing lint, typecheck, tests and production build using actual package scripts. Test navigation, anchor links, mobile menu, contact validation and controlled test submission only to approved test endpoint, privacy links, keyboard focus, reduced motion, responsive layout, SEO metadata and console/network errors. Capture comparable screenshots if tooling exists. Verify removed trackers do not load, including after interaction. Repeat Lighthouse using same profile and summarize median scores, LCP, CLS, TBT, FCP, transfer bytes; note environment limits. Do not edit application code; report regressions by severity and return to responsible worker.
