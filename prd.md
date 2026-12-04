# Harbor Lane Task Tracker Product Roadmap

## Product goal

Build a local task tracker for a small events team. The page should show real-time project, task owner, due date, priority, and status using fictional data only.

## Users

- Priya, project coordinator: creates projects and tasks, assigns owners, sets due dates, and chooses priorities.
- Hang, team member: updates the status of assigned tasks quickly and simply.
- Dana, manager: reviews project assignments, priorities, and progress.

## Prioritized features

Priorities reflect value to Priya's task-creation workflow and Dana's later review: P0 delivers complete, reliable task data; P1 reduces friction in recurring coordination and review; P2 adds secondary convenience or visual improvements.

### P0 — Core workflow

- Create tasks with a task name, saved project, owner, due date, and priority.
- Create and save projects, and require every task to belong to one of them.
- Choose task owners from a saved dropdown seeded with `Eddie` and `Hang`, and add more owners for future use.
- Set each task's priority to `High`, `Medium`, or `Low`.
- Edit a task's name, project, owner, due date, and priority while preserving its status.
- Start new tasks with the status `In Progress`.
- Display task details in a dashboard.
- Update task status, including `Completed`.
- Delete a task after confirmation and save the deletion in browser `localStorage`.
- Show an overdue incomplete task as `Delayed` and highlight it in red.
- Display summary counts and progress percentage.
- Save tasks and latest statuses in browser `localStorage`.
- Restore saved tasks after the page is refreshed.

### Status and progress rules

- `Delayed` is a derived display status, not a manually selectable status. An incomplete task whose due date has passed is displayed as `Delayed`; completing it displays `Completed`.
- Summary counts use the displayed status so each task is counted once as `Completed`, `Delayed` or `In Progress`.
- Progress percentage is completed tasks divided by all tasks. With no tasks, progress is `0%`.
- Save each task's details, due date and latest manually selected status in `localStorage`. Derive whether an incomplete task is delayed from its saved status and due date when tasks are displayed, including after a refresh.
- Save projects in browser `localStorage`. Existing task project names become available projects, and existing tasks without a priority receive `Medium`.

### P1 — Search and filtering

These features remain required by the acceptance scenarios, but are scheduled after the core workflow.

- Search and filter tasks by project, owner or status.
- Allow filters to be combined and show only matching tasks. The status filter uses the displayed status, including derived `Delayed`.
- Show a `Needs attention` list with overdue tasks first, then tasks due today or within two days.
- Place `Needs attention` after the progress summary and before the task table.
- Sort the task table by earliest due date, then by priority (`High`, `Medium`, `Low`); include completed tasks.
- Separate displayed status, the status selector, `Mark complete`, and other actions into distinct columns.
- Make project creation easy to find beside the project selector.
- Provide a `My Tasks` view selected by owner, without adding accounts or login.
- Show project completion progress and displayed-status counts, with a way to filter tasks to a selected project.

### P2 — Visual refinements

- Use green for on-track and completed tasks, yellow for incomplete tasks due today or within the next two calendar days, and red for delayed tasks.
- Make tasks at risk more prominent, such as with bold text or a red background.
- Use alternating row shading, visible cell borders, and status-based row colors to make the task table easier to scan.
- Consider a simple project progress summary after the required workflow is complete.
- Allow one-action task completion with a five-second undo.
- Introduce the tracker and its purpose briefly at the top of the page.
- Provide a standalone Kanban dashboard showing the P0-P2 roadmap, all development tickets, and saved tracker tasks with their current status.

## Acceptance scenarios

### Scenario 1: Create and assign tasks

When Priya enters a task name, selects a project and an owner from the saved owner dropdown, sets a due date and chooses a priority, then creates the task, it appears in the dashboard with the entered details and initial status `In Progress`.

### Scenario 2: Update status and track progress

When Hang changes a task status to `Completed`, the dashboard updates the task status, summary counts and progress percentage. Overdue incomplete tasks are highlighted in red as `Delayed`.

### Scenario 3: Search, filter and save data

When Dana searches or filters tasks by project, owner or status, only matching tasks are displayed. After refreshing the page, all previously saved tasks and statuses remain available from `localStorage`.

### Scenario 4: Review urgent work and project health

When Dana reviews the dashboard, `Needs attention` appears between the progress summary and task table, with overdue tasks before near-due tasks. The task table is ordered by earliest due date, then by priority from High to Low, and each project shows its completion percentage and counts by displayed status. When she selects a project, the dashboard shows tasks for that project.

### Scenario 5: Use a template and update assigned work

When Hang selects an owner in `My Tasks`, only that person's tasks appear, urgent tasks first. When Hang quickly marks a task complete, the dashboard updates and offers a five-second undo.

### Scenario 6: Review the roadmap and work status

When Dana opens `dashboard.html`, then the P0-P2 roadmap, every development ticket, and saved tracker tasks are shown in the Planned, In Progress / Review, Done, or Blocked column with their status. A delayed task stays in the In Progress / Review column with a red `Delayed` badge because `Delayed` is derived from its due date. If the page cannot access tracker localStorage, it explains that live tasks are unavailable and still shows the roadmap and tickets.

### Scenario 7: Manage projects, prioritize and edit tasks

When Priya adds two projects, adds an owner, creates three tasks with a project, owner, due date, and priority for each, then edits one task, the task list shows the saved details accurately and the task retains its status. If she deletes a task, the tracker asks for confirmation; after confirmation, the task stays deleted after refresh. After a page refresh, both projects, the owner list, and all remaining latest task records, including edits and statuses, remain available.

## Constraints

- Runs only on the local computer.
- Never publishes or shares data over the internet.
- Uses no real names, email addresses or client details.
- Uses plain HTML, CSS and JavaScript.
- Stores projects under `harbor-lane-projects`, owners under `harbor-lane-owners`, and tasks under `harbor-lane-tasks` in browser `localStorage`.
- All changes require human review before being kept.
