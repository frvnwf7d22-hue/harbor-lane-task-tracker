# Development Tickets

## Project

Harbor Lane Task Tracker

## Goal

Build a simple task tracker for a small events team using `index.html`, `styles.css` and `app.js`. Deliver the core task workflow first, then search and filters, followed by optional visual refinements.

## Priority guide

- **P0 — Essential user value:** Complete, reliable task creation, project ownership, editing, and persistence for Priya; accurate task details and progress for Dana.
- **P1 — High recurring user value:** Reduce Priya's coordination work and help Dana find and compare project tasks.
- **P2 — Secondary value:** Add visual polish, convenience, and internal roadmap visibility after the essential and recurring workflows.

### User-value ranking

| Priority | Tickets | User value |
| --- | --- | --- |
| P0 | 1, 2, 3, 12, 13 | Create complete task records, manage projects and priority, edit and safely delete tasks, and keep changes saved for review. |
| P1 | 4, 6, 7, 9 | Help Priya coordinate work and help Dana find urgent tasks, focus by owner, and review project progress. |
| P2 | 5, 10, 11 | Improve risk visibility and quick actions, and provide an internal roadmap view without blocking task work. |

## P0 — Core

### Ticket 1: Create tasks and show the dashboard

**Goal:** Let Priya create tasks and see them in the task dashboard.

**Status:** Implemented; browser verification pending.

**Scope:**
- Provide fields for task name, project, owner, due date, and priority.
- Show task name, project, owner, due date, priority, and status in the dashboard.
- Set each newly created task to `In Progress`.
- Keep the form and dashboard straightforward for non-programmers.

**Acceptance criteria:**
- When Priya submits a task with a name, project, owner, due date, and priority, it appears in the dashboard.
- The displayed task details match the submitted values.
- A new task has the initial status `In Progress`.

**Dependencies:** None.

### Ticket 2: Update status and track progress

**Goal:** Let Hang update task status and let the team quickly understand overall progress and delays.

**Status:** Implemented; manual browser verification pending.

**Scope:**
- Allow task status updates between `In Progress` and `Completed`.
- Derive the displayed status `Delayed` for an incomplete task whose due date has passed; it is not manually selectable. A completed task displays as `Completed`.
- Show summary counts for `Completed`, `In Progress` and `Delayed`, counting each task once according to its displayed status.
- Calculate progress percentage as completed tasks divided by all tasks; show `0%` when there are no tasks.
- Refresh the task display and summary when a status changes.

**Acceptance criteria:**
- When Hang changes a task to `Completed`, the displayed status and summary counts update.
- Progress percentage reflects the new completed-task count.
- An incomplete task past its due date is displayed as `Delayed` and highlighted in red without requiring a manual status change.
- A completed task remains displayed as `Completed`, even if its due date has passed.
- With no tasks, progress displays as `0%`.

**Dependencies:** Ticket 1.

### Ticket 3: Save and restore tasks

**Goal:** Keep the task list and latest statuses available after a page refresh.

**Status:** Implemented; manual browser verification pending.

**Scope:**
- Save task details, due dates and the latest manually selected status in browser `localStorage` when a task is created or its status changes.
- Load saved tasks when the page opens.
- Derive the displayed `Delayed` status from the saved status and due date after loading; do not store `Delayed` as a manual status.
- Keep all data in the browser; do not send it to a server.

**Acceptance criteria:**
- After a task is created or its status is updated, refreshing the page restores its details and latest manually selected status.
- After loading, an overdue incomplete task is still displayed as `Delayed`.
- No server, account, or internet data-sharing feature is added.

**Dependencies:** Tickets 1 and 2.

### Ticket 12: Manage projects and edit prioritized tasks

**Priority:** P0
**Status:** Implemented; mock-DOM verification passed; manual browser verification pending.

**Goal:** Let Priya organize work under saved projects and maintain complete task details; let Dana review them later.

**Scope:**
- Provide an Add Project control beside the required project selector in the task form.
- Require a task name, saved project, owner, due date, and priority (`High`, `Medium`, or `Low`) for every new task.
- Add an Edit action to each task row. Prefill the task form, allow Save or Cancel, and preserve the task's current status during edits.
- Show priority as a column in the task dashboard and on read-only Kanban task cards.
- Store projects in `harbor-lane-projects` and tasks in `harbor-lane-tasks`.
- Import unique project names from saved tasks. Assign `Medium` to existing tasks that do not yet have a priority.
- Reorder the main page sections to Progress summary, Task dashboard, then Add a task; keep existing supplementary features below.

**Acceptance criteria:**
- Priya can add two distinct projects and select either project for a task.
- A task cannot be created without its name, project, owner, due date, and priority.
- The task table shows the task name, project, owner, due date, priority, status, and an Edit action.
- Editing a task pre-fills its current values; saving a change updates that task only and preserves its status. Cancel leaves it unchanged.
- Existing tasks remain available after migration, inherit `Medium` when priority is missing, and their project names are selectable.
- New and edited project/task values and priority persist after refresh.
- The page order is Progress summary > Task dashboard > Add a task, with existing secondary sections retained below.

**Dependencies:** Tickets 1-3.

### Ticket 13: Improve dashboard clarity and task management

**Priority:** P0
**Status:** Implemented; isolated browser verification passed.

**Goal:** Make the task dashboard easier to understand, prioritize, and maintain.

**Scope:**
- Add a brief introduction explaining the tracker's purpose and local-only data.
- Place `Needs attention` after the progress summary and immediately before the task table.
- Sort the task table by earliest due date, then priority from `High` to `Low`, including completed tasks.
- Put displayed status, status selection, `Mark complete`, and other actions in separate columns.
- Add task deletion with a confirmation and persist the deletion.
- Make the existing project-creation control beside the project selector clearly discoverable.
- Use an owner dropdown with `Eddie` and `Hang` as defaults, and let users add more saved owners.
- Use alternating row shading, visible cell borders, and status-based row colors; keep action buttons inside a table cell so column borders stay aligned.
- Remove the event checklist section and its task-draft behavior.
- Restore localStorage saves for task creation, editing, status changes, completion/undo, and deletion. Keep storage failures visible and avoid discarding unsaved task state.

**Acceptance criteria:**
- The page introduction explains the tracker's purpose and that task data stays on this computer.
- `Needs attention` is directly before the task table and after the summary.
- Tasks are ordered by due date ascending, then by priority `High`, `Medium`, `Low`.
- The table has separate columns for displayed status, status selector, quick completion, and task actions.
- Canceling a delete confirmation leaves the task unchanged; confirming removes it from the table and localStorage.
- The project-creation button is plainly labeled and opens the existing project form.
- The owner dropdown includes `Eddie` and `Hang`; adding an owner saves it and makes it selectable for tasks.
- The task table has alternating row colors, distinct status colors, and aligned column borders.
- No event-checklist controls or draft behavior remain.
- Creating, editing, completing, changing status, undoing completion, and deleting tasks preserve the latest task data after refresh.
- Owner choices are saved in the browser under `harbor-lane-owners`, and existing task owners remain available.

**Dependencies:** Tickets 1-3 and 10.

## P1 — Search and filtering

### Ticket 4: Find tasks by project, owner or status

**Goal:** Let Dana narrow the dashboard to the tasks she wants to review.

**Status:** Implemented; manual browser verification pending.

**Scope:**
- Add search/filter controls for project, owner and status.
- Include the displayed status in filtering, including `Delayed` when it is derived from an overdue incomplete task.
- Allow selected filters to be used together.
- Show only tasks matching the current search/filter selections.

**Acceptance criteria:**
- Filtering by project, owner or status displays only matching tasks.
- Combining filters displays tasks that match all selected criteria.
- Clearing the search/filters restores the full task list.

**Dependencies:** Tickets 1 and 2.

## P2 — Visual refinements

### Ticket 5: Make task risk easier to scan

**Goal:** Make task status and potential risk easier to recognize visually.

**Status:** Implemented; manual browser verification pending.

**Scope:**
- Use green for on-track and completed tasks.
- Show an incomplete task due today or within the next two calendar days as a yellow `Potential delay` warning while keeping its manual status `In Progress`.
- Show overdue incomplete tasks as `Delayed` in red.
- Make at-risk tasks more prominent, for example with bold text or a red background.

**Acceptance criteria:**
- On-track and completed tasks are green; potential-delay tasks are yellow; delayed tasks are red.
- An incomplete task due today or within the next two calendar days is identified as a potential delay.
- Delayed tasks remain clearly distinguishable and readable.
- Visual styling does not replace the written status label.

**Dependencies:** Ticket 2.

## Additional coordinator and team member enhancements

### Ticket 6: Add a prioritized Needs Attention queue

**Priority:** P1  
**Status:** Implemented; mock-DOM verification passed; manual browser verification pending.

**Goal:** Help the team see urgent tasks without searching the full dashboard.

**Scope:**
- List incomplete delayed tasks first, followed by incomplete tasks due today or within the next two calendar days.
- Show task name, project, owner, due date and displayed status.
- Provide a quick completion action for listed tasks.

**Acceptance criteria:**
- Overdue tasks appear before near-due tasks.
- Near-due tasks are ordered by earliest due date.
- Completing a task from the list updates the dashboard and summary.

**Dependencies:** Tickets 2 and 5.

### Ticket 7: Add an owner-selected My Tasks view

**Priority:** P1  
**Status:** Implemented; mock-DOM verification passed; manual browser verification pending.

**Goal:** Let Hang focus on tasks assigned to one owner without requiring an account.

**Scope:**
- Let the user select an owner from existing task owners.
- Show only that owner's tasks, with delayed and near-due tasks first.
- Provide a quick completion action for incomplete tasks.

**Acceptance criteria:**
- Selecting an owner shows only tasks assigned to that owner.
- Urgent tasks appear before other tasks.
- No login or account is required.

**Dependencies:** Tickets 1 and 2.

### Ticket 9: Add a project health overview

**Priority:** P1  
**Status:** Implemented; mock-DOM verification passed; manual browser verification pending.

**Goal:** Let Priya and Dana compare project progress at a glance.

**Scope:**
- Show each project's total, completed, in-progress and delayed task counts.
- Show each project's completion percentage.
- Add an action that filters the main dashboard to the selected project.

**Acceptance criteria:**
- Project counts and completion percentage match that project's tasks.
- Selecting `View tasks` filters the dashboard to that project.

**Dependencies:** Tickets 2 and 4.

### Ticket 10: Add quick completion with undo

**Priority:** P2  
**Status:** Implemented; mock-DOM verification passed; manual browser verification pending.

**Goal:** Let Hang complete a task quickly and recover from an accidental click.

**Scope:**
- Provide a one-action completion control for incomplete tasks.
- Save the completion to `localStorage` and refresh dashboard summaries.
- Offer an undo for five seconds that restores the prior manual status.

**Acceptance criteria:**
- Quick completion changes the task to `Completed` and updates summary counts and progress.
- Undo within five seconds restores the previous manual status and persists the change.
- After five seconds, the undo action is no longer available.

**Dependencies:** Tickets 2 and 3.

## P2 — Kanban overview

### Ticket 11: Create a local Kanban roadmap dashboard

**Priority:** P2  
**Status:** Implemented; mock-DOM verification passed; manual browser verification pending.

**Goal:** Let Dana review the product roadmap, development-ticket status, and saved task status in one visual overview.

**Scope:**
- Create a standalone `dashboard.html` with Planned, In Progress / Review, Done, and Blocked columns.
- Show the P0, P1, and P2 roadmap phases and every development ticket, including its priority and current status.
- Read tracker tasks from the existing `harbor-lane-tasks` browser `localStorage` key without modifying them.
- Show task name, project, owner, due date, and displayed status. Keep derived `Delayed` tasks in In Progress / Review with a red status badge.
- If localStorage is inaccessible to the separate page, show an explicit notice and keep roadmap and ticket cards visible.
- Keep the dashboard local-only, read-only, responsive, and usable without libraries or packages.

**Acceptance criteria:**
- The board shows each roadmap phase and every development ticket with the matching priority and status from this file.
- Cards appear in the correct Kanban column; implemented tickets awaiting manual browser verification appear in In Progress / Review.
- Saved tracker tasks are displayed when the existing localStorage data is accessible; missing or inaccessible storage is reported without fabricating tasks.
- A task with saved status `In Progress` and a past due date appears in In Progress / Review with a red `Delayed` badge; a completed task appears in Done.
- User-facing task and ticket text is rendered with `textContent`; no external service or network sharing is used.
- Agent instructions explain how to keep the project Markdown and dashboard status data synchronized after completed requests.

**Dependencies:** Tickets 1-7 and 9-10.
