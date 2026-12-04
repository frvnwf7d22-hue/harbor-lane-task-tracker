# Decision log

Format: what we decided, why, what we gave up. Newest first. Don't delete entries; mark them **Superseded**.

## D4 · 2026-12-03 · Priority labels are Urgent / Normal / Someday
- **Why:** these are the words the team already uses.
- **Trade-off:** existing data is mapped High→Urgent, Medium→Normal, Low→Someday.
- **Approved by:** Dana (manager).

## D3 · 2026-12-03 · "Due this week" means the next 7 days
- **Why:** simpler to explain; no argument about week start.
- **Trade-off:** on a Friday it includes next Thursday.

## D2 · 2026-12-03 · Store data in the browser (localStorage)
- **Why:** local-only rule; no server to install or approve.
- **Trade-off:** one browser, one computer, no sharing. Data lost if browser data is cleared.

## D1 · 2026-12-03 · Plain HTML, CSS and JavaScript, no framework
- **Why:** nothing to install; easy for Copilot to change in small steps; easy to read.
- **Trade-off:** more manual code for larger apps. Revisit if the app outgrows one page.
