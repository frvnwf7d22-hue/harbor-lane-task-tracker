# PRD: Team Task Tracker

| | |
|---|---|
| Owner | Priya Shah (project coordinator) · fictional |
| Status | Prototype v1 |
| Last updated | 2026-12-03 |

## Problem
The events team tracks work across spreadsheets and email. Last month a venue deposit was missed because nobody could see it was overdue.

## Goal
One place where everyone can see every task across projects, who owns it, and what is late.

## Users and jobs
| Persona | Job to be done | Success looks like |
|---|---|---|
| Coordinator (Priya) | Create projects and tasks, assign owners, set dates | Sets up a project in under 5 minutes |
| Team member (Leo) | Find and update their own tasks | Updates a status in 2 clicks |
| Manager (Dana) | Review progress and risks | Sees what is overdue in 5 seconds |

## Must-have (v1)
| ID | Requirement |
|---|---|
| R1 | Create, edit and delete tasks |
| R2 | Projects; each task belongs to one |
| R3 | Owner, due date, priority and status per task |
| R4 | Summary: open, overdue, due this week, done; % done per project |
| R5 | Search and filter by project, status, owner, overdue only |
| R6 | Data stays after refresh |
| R7 | Clear validation messages and empty states |

## Nice-to-have (later)
Subtasks, reminders, comments, attachments, calendar view.

## Non-goals
Logins, sharing between people, email, mobile app, integration with company systems.

## Constraints
- Runs on one computer only; never published.
- Made-up data only.
- No extra software beyond what is on the training laptop.

## Open questions
1. Should Done tasks older than 30 days be hidden by default?
2. Does "due this week" mean the next 7 days or until Sunday? *(Decision D3: next 7 days.)*
