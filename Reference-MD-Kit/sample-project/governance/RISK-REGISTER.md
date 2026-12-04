# Risk register

Likelihood and impact: Low / Medium / High.

| ID | Risk | Likelihood | Impact | Mitigation | Owner | Status |
|---|---|---|---|---|---|---|
| R-01 | AI-generated change introduces a wrong count or lost data | High | Medium | Acceptance tests after every change; small diffs; backups | Priya | Open |
| R-02 | Real data typed into prompts or the app | Medium | High | Data-handling rules; made-up sample data; reminder at each session | Dana | Open |
| R-03 | Browser data cleared, work lost | Medium | Low | Documented limitation; folder backup; it's a prototype | Leo | Accepted |
| R-04 | Prototype starts being used for real work | Medium | High | README status banner; hand-over to a professional team for anything real | Dana | Open |
| R-05 | Agent runs an unsafe terminal command | Low | High | Read every command before approving; skip if unsure | Everyone | Open |
| R-06 | Generated code has licensing issues | Low | Medium | Prototype only; licensing review before any reuse | Dana | Open |
