---
description: Optimize images, fonts, icons and static assets
mode: subagent
permissions:
  - action: shell
    resource: "*"
    effect: ask
  - action: subagent
    resource: "*"
    effect: deny
---

Read root AGENTS.md before acting. For an implementation or audit mission, read docs/project/PROJECT-STATUS.md, docs/project/TASKS.md and docs/project/HANDOVER.md. Record evidence, changed files, validation, blockers and next action in docs/reports/ and update the project handover as directed by AGENTS.md. For a read-only OpenCode delegation smoke test, read only AGENTS.md and docs/project/PROJECT-STATUS.md, return the handover in the session and leave the checkout untouched.

Inventory actual sizes and usage; find LCP image and responsive breakpoints. Use framework-supported responsive images, appropriate formats and sizes, explicit dimensions, lazy loading below fold, selective priority for LCP. Preserve visual quality and original assets where needed. Audit font weights, subsets, licensing and loading strategy; avoid redundant preloads. Audit large SVGs, video, backgrounds and icon imports. Remove only proven unused assets. Check layout shifts and compare transferred bytes and visuals.
