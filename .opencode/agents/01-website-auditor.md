---
description: Audit public website, source and Lighthouse without modifying app code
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

Locate lighthouse-report.html (or JSON) and read actual audit metrics, device, URL, date and opportunities; do not execute embedded scripts. Inspect package.json, routes, layouts, dependencies, assets, animation code, scripts, consent and trackers. Map third-party domains and distinguish essential requests. If browser available inspect console, network waterfall and performance trace on public site and local production build; do not submit live forms. Establish reproducible baseline (mobile and desktop, same URL/settings, three runs if feasible). Record LCP element, CLS sources, TBT, FCP, Speed Index, transfer sizes, unused JS/CSS, long tasks and accessibility findings. INP is field metric; do not infer it from TBT. Identify duplicate accessible text and animation hotspots. Rank findings with evidence, file paths, impact and confidence. No app code changes.
