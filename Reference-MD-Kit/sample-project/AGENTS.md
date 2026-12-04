# AGENTS.md

Rules for any AI coding agent working in this repository.

## Project
Team Task Tracker: a local training prototype for an events team. Users are not programmers.

## Stack (do not change without a decision in docs/DECISIONS.md)
- Plain HTML, CSS and JavaScript in `public/`. No frameworks, libraries, build tools or npm packages.
- Data in the browser's localStorage under one key. No server, no network calls.

## Always
- Explain your plan in plain English before editing files, and wait for approval.
- Make the smallest change that meets the request. One feature per change.
- After a change, say what changed and how to check it in the browser.
- Insert user text with `textContent`, never `innerHTML`.
- Use made-up sample data only (fictional names, no real companies).

## Never
- Publish, upload, email or share data. Add analytics or tracking.
- Change files in `governance/` or `docs/DECISIONS.md` without being asked.
- Run terminal commands without explaining them first.
- Claim something works without saying how it was checked.

## Definition of done
A change is done when the matching scenario in `docs/ACCEPTANCE-TESTS.md` passes in the browser and still passes after a refresh.
