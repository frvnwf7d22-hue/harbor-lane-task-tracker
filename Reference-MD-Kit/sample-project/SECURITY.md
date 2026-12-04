# Security

## Rules for this project
- Local only: the app is served from 127.0.0.1 and is never published.
- User text is displayed with `textContent`, never `innerHTML`, to prevent script injection.
- No passwords, keys or tokens in the code or in prompts.
- No third-party scripts, analytics or trackers.

## Reporting a problem
Tell the trainer or project owner the same day. Don't post details in public channels.

## Before anything is shared or deployed
A security review is required: access control, data storage, backups, dependency review and hosting approval. See `docs/RELEASE-CHECKLIST.md`.
