# Acceptance tests

Each scenario is checked by hand in the browser. Record the result after each milestone.

| ID | Req | When I… | Then I see… | Result (date / initials) |
|---|---|---|---|---|
| AT-01 | R1 | add a task "Book caterer" in Spring Gala | it appears in the list | 03-Dec · PS ✅ |
| AT-02 | R1 | edit the title and save | the new title shows; no duplicate | 03-Dec · PS ✅ |
| AT-03 | R3, R4 | change a task to Done | the open count drops by one; done rises by one | 03-Dec · LK ✅ |
| AT-04 | R6 | change a status and refresh | the change is still there | 03-Dec · LK ❌ → fixed → ✅ |
| AT-05 | R4 | set a due date to yesterday | it shows "Overdue" and counts in Overdue | |
| AT-06 | R5 | filter by owner "Leo" and status "To do" | only Leo's open tasks | |
| AT-07 | R7 | click Add with an empty title | a message next to the field; no task created | |
| AT-08 | R7 | filter so nothing matches | "No tasks match these filters" | |
| AT-09 | R2 | add a project with an existing name | a message; no duplicate project | |
| AT-10 | — | look at the address bar | 127.0.0.1 or localhost; nothing published | |

## How to record a failure
Write ❌, then file a bug using `docs/BUG-REPORT-TEMPLATE.md`, and link the bug ID here.
