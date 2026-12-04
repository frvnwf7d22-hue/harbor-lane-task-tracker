# Recommended folder structure

```
team-task-tracker/
├── README.md                    what it is, how to run it, known limits
├── AGENTS.md                    rules for any AI coding agent
├── CHANGELOG.md                 versions and what changed
├── SECURITY.md                  security rules, how to report problems
├── CONTRIBUTING.md              how to make a change
│
├── .github/
│   ├── copilot-instructions.md  house rules Copilot reads on every chat request
│   ├── instructions/
│   │   ├── frontend.instructions.md   applyTo: public/**
│   │   └── tests.instructions.md      applyTo: tests/**
│   └── prompts/
│       ├── plan-feature.prompt.md     /plan-feature
│       ├── fix-bug.prompt.md          /fix-bug
│       └── write-readme.prompt.md     /write-readme
│
├── docs/
│   ├── PRD.md                   requirements: the "why" and "what"
│   ├── ACCEPTANCE-TESTS.md      how we prove it works
│   ├── TASKS.md                 milestones, backlog, status
│   ├── DECISIONS.md             why we chose X over Y
│   ├── PROMPT-LOG.md            prompts that shaped the build
│   ├── BUG-REPORT-TEMPLATE.md
│   └── RELEASE-CHECKLIST.md
│
├── governance/
│   ├── AI-USE-POLICY.md
│   ├── DATA-HANDLING.md
│   ├── REVIEW-AND-APPROVAL.md
│   └── RISK-REGISTER.md
│
├── public/                      the app (index.html, styles.css, app.js)
└── tests/                       automated or manual test scripts
```

## Why this layout works with AI assistants
- **One place for rules.** Copilot reads `.github/copilot-instructions.md` without being asked, so the rules don't have to be repeated in every prompt.
- **Docs are context.** `#file:docs/PRD.md` or `#file:docs/ACCEPTANCE-TESTS.md` in a prompt gives Copilot the requirements in one reference.
- **Tasks drive prompts.** Each row in `TASKS.md` becomes one small prompt with its own definition of done.
- **Decisions stop loops.** When Copilot suggests a framework you already rejected, point it at `DECISIONS.md`.
- **Governance is visible.** Reviewers can see what was allowed, who approved what, and which risks are open.
