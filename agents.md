# Agent Instructions

Every agent working on this project must read this file first.

## Project files

- Project instructions: `C:\Users\user\Desktop\Lab VC\starter\.github\copilot-instructions.md`
- Product roadmap: `C:\Users\user\Desktop\Lab VC\starter\prd.md`
- Planned development ticket: `C:\Users\user\Desktop\Lab VC\starter\task.md`
- Bug log: `C:\Users\user\Desktop\Lab VC\starter\bug.md`
- Work log: `C:\Users\user\Desktop\Lab VC\starter\master.md`
- Kanban dashboard: `C:\Users\user\Desktop\Lab VC\starter\dashboard.html`

## Working rules

- Keep changes small and explain each change before making it.
- Use plain HTML, CSS and JavaScript only.
- Store application data only in browser `localStorage`.
- Use only fictional names and data.
- Show user-entered text with `textContent`, not `innerHTML`.
- Do not add publishing, uploading, email or internet-sharing features.
- Read the project roadmap and development ticket before implementation.
- Update `master.md` after completing work and update `bug.md` when a bug is found or fixed.

## Request and status tracking

- After each completed user request, add a dated entry to `master.md`, including requests that result only in documentation or planning updates.
- Keep ticket descriptions and statuses in `task.md` synchronized with the ticket cards embedded in `dashboard.html`.
- Update `prd.md` when product requirements or roadmap scope changes. Update `bug.md` when a bug is identified or fixed; do not make unrelated edits to either file.
- For browser-based checks, tell the user exactly what to open and click. Do not mark browser verification complete unless it was actually performed.
- The Kanban ticket and roadmap data is maintained in `dashboard.html`; keep it aligned with `prd.md` and `task.md`.
- The Kanban reads saved task data from the `harbor-lane-tasks` localStorage key without modifying it. If that storage is inaccessible, show an explicit notice and do not invent task cards.
- Render task and ticket text using `textContent`, and keep all data on the user's computer.
