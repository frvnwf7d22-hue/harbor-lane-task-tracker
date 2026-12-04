# Copilot instructions

This is the Team Task Tracker, a local training prototype. The people asking for changes are not programmers: explain things in plain English.

## Technical rules
- Plain HTML, CSS and JavaScript only, in `public/index.html`, `public/styles.css` and `public/app.js`.
- Store data in the browser (localStorage key `teamTasks.v1`). No server, no internet calls, no packages.
- Show user text with `textContent` or `createElement`, not `innerHTML`.
- A task is overdue when its due date is before today and its status is not Done.

## How to work
- Before editing, explain the plan: which files change and why. Wait for "go".
- One small change at a time.
- After each change: three lines on what changed and how to check it in the browser.
- If a request is unclear, ask one question instead of guessing.
- Read `docs/PRD.md` for requirements and `docs/ACCEPTANCE-TESTS.md` for how we check them.

## Data
Made-up data only. Never add real names, emails, clients or figures.
