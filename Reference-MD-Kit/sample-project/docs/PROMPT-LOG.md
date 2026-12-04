# Prompt log

Keep the prompts that mattered: the ones that worked well, and the ones that went wrong. This is evidence for review and for "prompt clarity and iteration" in assessment.

| # | Date | Task | Prompt (short) | Mode | Result | What I learned |
|---|---|---|---|---|---|---|
| 1 | 03-Dec | T-01 | Goal/users/needs/where/limits/check for create-edit-delete; plan first | Plan → Agent | Plan was good; added a delete confirmation I hadn't asked for: kept it | Read the plan; extras aren't always bad, but decide on purpose |
| 2 | 03-Dec | T-04 | "Save tasks so they stay after refresh; sample data on first open" | Plan → Agent | Worked, but status changes from the list weren't saved | Test the exact scenario (AT-04), not just "it looks fine" |
| 3 | 03-Dec | B-02 | Bug report with steps + "smallest fix" | Agent | One-line fix | A precise report gets a small fix |
| 4 | 03-Dec | T-05 | "Add a dashboard" (too vague) | Agent | Rewrote half the page, added charts | Undo, then re-ask with the six-part structure |

## Template
```
Goal:
Users:
What I need:
Where on the page:
Limits:
How I'll check it:
Explain your plan first. Don't change anything until I say "go".
```
