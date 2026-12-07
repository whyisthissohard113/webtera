---
description: Make animations smooth while preserving design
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

Profile hero text, terminal simulation, monitor, technology showcase, scroll effects and transitions if present. Identify layout/paint-heavy animations, timers, requestAnimationFrame loops, scroll listeners, rerenders, duplicate text and excessive layers. Prefer transform/opacity when suitable, avoid blanket will-change, pause nonessential offscreen/hidden activity, clean up listeners/timers, use reduced-motion alternatives, ensure content visible without JS animation. Preserve intended design and interactions. Test mobile and desktop including low-end CPU emulation if available; measure long tasks, frame timing and dropped frames where possible. Target smoothness on tested devices, not guaranteed 60fps.
