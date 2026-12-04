# Bug Log

| Date | Description | Status |
| --- | --- | --- |
| 2026-12-04 | Task creation, edits and status actions no longer persisted after earlier changes. Restored localStorage saves for task mutations with visible storage-error handling. | Fixed |
| 2026-12-04 | The Actions table cell used flex layout directly, causing its border to misalign with other columns. Moved flex layout to an inner wrapper. | Fixed |
| 2026-12-04 | Duplicate `setFormEnabled` definitions could override storage-failure control state. Consolidated the handler so failed writes keep task editing disabled. | Fixed |
| 2026-12-04 | After a storage write failure, re-rendered status controls could be enabled again. Controls now remain disabled when browser storage is unavailable. | Fixed |
| 2026-12-04 | The dashboard created each task's status cell but did not append it to the row. The status cell is now attached during rendering. | Fixed |
| 2026-12-04 | Custom validation messages could remain on fields after cancelling project creation or task editing. Clear the messages when those forms are cancelled or editing begins. | Fixed |
| 2026-12-04 | Delayed task badges used yellow styling instead of red. The badge now uses the red status palette. | Fixed |
| 2026-12-04 | The task status selector only offered Completed. It now offers both In Progress and Completed. | Fixed |
| 2026-12-04 | The tracker reloaded automatically every five seconds, interrupting task work. The automatic reload was removed; the timed BUG overlay remains unchanged. | Fixed |
| 2026-12-04 | A timed BUG overlay appeared periodically. Removed the overlay, its timer, and its related markup and styles. | Fixed |
| 2026-12-04 | Owner fields were limited to two characters in the task form and checklist drafts. Removed both limits. | Fixed |
| 2026-12-04 | Regular tasks and checklist drafts saved due dates seven days later than entered. They now preserve the selected date. | Fixed |
