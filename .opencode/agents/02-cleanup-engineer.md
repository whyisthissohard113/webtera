---
description: Remove Iubenda and confirmed unwanted tracking safely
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

Read audit. Search source, package scripts, lockfiles, layouts, env variable names (never print secret values), GTM, analytics, pixels, consent SDKs, embeds, CSS and network calls. Identify exact tracker integrations; remove confirmed nonessential tracking and Iubenda scripts, links, styles and unused packages only. Preserve essential hosting, security and contact services. Replace Iubenda links with an existing local privacy notice or create a clearly marked draft local notice based only on verified processing facts; flag publication/legal review as blocker. Preserve form validation and appropriate consent. Do not claim legal compliance. Verify no unwanted requests in browser when available, check all links and build. For Mission 07, use the integration inventory and confirmed presence-retirement decision in docs/reports/MISSION-06-AGENT-RELEASE-READINESS.md. Obtain implementation approval before removing any integration. Coordinate tracker shutdown before retiring the status API. Preserve Resend and server-side contact acknowledgement.
