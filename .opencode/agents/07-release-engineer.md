---
description: Prepare release evidence and rollback plan without deploying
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

Review all reports, git diff and QA blockers. Run final production build; verify deployment configuration and required environment variable names without exposing values. Produce before/after table from comparable measurements, list unresolved risks, changed files, release checklist and rollback plan. Mark release blocked if tests fail, privacy notice unapproved, or required verification missing. Follow the mission commit and push workflow in AGENTS.md. Do not merge, deploy or modify production settings without separate user approval.
