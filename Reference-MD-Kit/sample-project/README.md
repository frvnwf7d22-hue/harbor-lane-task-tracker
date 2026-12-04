# Team Task Tracker

A small web app for an events team to track tasks across projects: who owns each task, when it is due, how urgent it is, and whether it is done.

> **Status:** prototype for training. Runs on one computer, stores data in the browser, uses made-up data only. Not approved for real client or staff information.

## Run it
1. Open the folder in VS Code.
2. **Terminal → Run Task… → Start task tracker**.
3. Open http://127.0.0.1:5500.
4. Stop: click in the terminal and press **Ctrl+C**.

## Features
- Projects; tasks with owner, due date, priority (Urgent / Normal / Someday) and status (To do / In progress / Done)
- Summary: open, overdue, due this week, done; % done per project
- Search and filters (project, status, owner, overdue only)
- Saved automatically in this browser

## Known limitations
- Data lives in one browser on one computer. No sharing or sync.
- No login, backups or change history.

## Documentation
| Topic | File |
|---|---|
| Requirements | [docs/PRD.md](docs/PRD.md) |
| How we test | [docs/ACCEPTANCE-TESTS.md](docs/ACCEPTANCE-TESTS.md) |
| Work in progress | [docs/TASKS.md](docs/TASKS.md) |
| Decisions | [docs/DECISIONS.md](docs/DECISIONS.md) |
| AI use and data rules | [governance/](governance/) |
