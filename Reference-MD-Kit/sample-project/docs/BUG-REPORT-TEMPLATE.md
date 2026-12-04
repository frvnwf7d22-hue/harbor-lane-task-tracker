# Bug report

| Field | |
|---|---|
| ID | B-__ |
| Found by / date | |
| Acceptance test | AT-__ |
| What I saw | |
| Steps to reproduce | 1. <br>2. <br>3. |
| Expected | |
| Actual | |
| How often | Every time / Sometimes / Once |
| Severity | High (wrong data, data loss) / Medium (feature broken) / Low (cosmetic) |
| Fix prompt used | |
| Files changed | |
| Retest result | Pass / Fail |
| Regression check | AT-01 to AT-04 still pass? Yes / No |

## Example (B-02)
| Field | |
|---|---|
| What I saw | A status change from the list was lost after refresh |
| Steps | 1. Change "Book caterer" to In progress in the list 2. Refresh |
| Expected | Still In progress |
| Actual | Back to To do |
| Severity | High (data loss) |
| Fix | The list's status dropdown updated the task but didn't save; one line added |
| Retest | Pass; AT-01 to AT-04 pass |
