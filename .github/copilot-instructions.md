# Project instructions for Copilot

This is a training prototype: a task tracker for a small events team. The people working on it are not programmers.

## Keep it simple
- Plain HTML, CSS and JavaScript only, in index.html, styles.css, app.js, and the standalone dashboard.html. No frameworks, no libraries, no build tools, no npm packages.
- Data is stored only in the browser (localStorage). There is no server database, no login, and nothing is sent over the internet.
- Never add code that publishes, uploads, emails or shares data.
- The Kanban dashboard may read the existing `harbor-lane-tasks` localStorage key but must not modify task data.

## How to work with me
- Before changing files, explain the plan in plain English (what will change and why) and wait for me to say "go".
- Make one small change at a time.
- After a change, tell me exactly what to click in the browser to check it worked.
- If something I ask for is unclear, ask me a question instead of guessing.
- Do not run terminal commands without explaining what they do first.

## Data rules
- Use only made-up sample data. Never add real names, emails or client details.
- Show user text on the page with textContent, not innerHTML.

## Project record keeping
- Read `agents.md` before working.
- After each completed user request, add a dated entry to `master.md`.
- Keep ticket details and statuses in `task.md` and the Kanban ticket cards in `dashboard.html` synchronized.
- Update `prd.md` when requirements or roadmap scope changes; update `bug.md` when a bug is found or fixed.
- If dashboard localStorage is unavailable, explain this visibly without fabricating tasks.
