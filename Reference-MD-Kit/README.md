# Reference Markdown kit for vibe-coding projects

Sample Markdown files for a project built with an AI coding assistant (GitHub Copilot in VS Code). Every file is filled in for one example, a **team task tracker**, so you can see what good looks like. Copy the folder and replace the content with your own.

## What's here
| File | Purpose | Who reads it |
|---|---|---|
| `FOLDER-STRUCTURE.md` | The recommended project layout and why | You |
| `sample-project/README.md` | What the app is, how to run it | Everyone |
| `sample-project/AGENTS.md` | Rules any AI coding agent follows in this repo | AI assistants |
| `sample-project/.github/copilot-instructions.md` | The same rules, in the file Copilot reads automatically | Copilot |
| `sample-project/.github/instructions/*.instructions.md` | Extra rules for certain folders (`applyTo`) | Copilot |
| `sample-project/.github/prompts/*.prompt.md` | Reusable prompts (`/plan-feature`, `/fix-bug`, `/write-readme`) | You and Copilot |
| `sample-project/docs/PRD.md` | Product requirements: problem, users, must-haves, non-goals | Everyone |
| `sample-project/docs/ACCEPTANCE-TESTS.md` | Scenarios that prove each feature works | Everyone |
| `sample-project/docs/TASKS.md` | Task management: milestones, backlog, status, definition of done | Team |
| `sample-project/docs/DECISIONS.md` | Decision log (lightweight ADRs) | Team, future you |
| `sample-project/docs/PROMPT-LOG.md` | Prompts that mattered, what happened, what you learned | You, reviewers |
| `sample-project/docs/BUG-REPORT-TEMPLATE.md` | How to report a bug so AI (or a person) can fix it | Everyone |
| `sample-project/docs/RELEASE-CHECKLIST.md` | Checks before a demo or deploy | Release owner |
| `sample-project/governance/AI-USE-POLICY.md` | What AI may and may not be used for | Everyone |
| `sample-project/governance/DATA-HANDLING.md` | What data may go into prompts and the app | Everyone |
| `sample-project/governance/REVIEW-AND-APPROVAL.md` | Who approves which kind of change | Team, approvers |
| `sample-project/governance/RISK-REGISTER.md` | Known risks, owners, mitigations | Owner, approvers |
| `sample-project/CHANGELOG.md` | What changed in each version | Everyone |
| `sample-project/SECURITY.md` | Security rules and how to report issues | Everyone |
| `sample-project/CONTRIBUTING.md` | How to make a change (with or without AI) | Contributors |

## Minimum set
For a training prototype you only need four: `README.md`, `.github/copilot-instructions.md`, `docs/PRD.md` and `docs/TASKS.md`. Add the governance files when the prototype moves toward real use.

## A note on the instruction files
Copilot in VS Code reads `.github/copilot-instructions.md` automatically for chat and agent requests in the folder, and `AGENTS.md` is supported as well. Path-specific `*.instructions.md` files apply when the files they match are involved. Reusable prompt files (`.prompt.md`) are being replaced by agent skills in newer VS Code versions, so check what your version supports. None of these files affect inline completions.
