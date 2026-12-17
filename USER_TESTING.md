# BriefReady — User Testing Plan (Round 2 evidence)

Round 2 asks for "Evidence of user testing or structured feedback where reasonably available".
Run this as soon as the deployed link works. Keep it to ~10 minutes per person, 3–5 people.
Store raw answers in `testing/responses/<initials>-<date>.md`.

## Who to test with (3–5 people)

- 1 freelance developer or designer who takes client work
- 1 small-agency / team lead who scopes work
- 1 student freelancer (side projects)
- Optional: 1 non-technical client who has commissioned a website

## Script (do not lead the tester)

1. **Before showing anything** — ask: *"Think of the last time a client sent you a vague project request. What did you do to pin down the scope?"* (Record verbatim; this is the problem-evidence quote for the report.)
2. **Task 1 (no help):** *"Here is a pasted request: 'Build a modern website quickly.' Get to a draft you would be comfortable sending to this client."*
   - Watch: does the tester find the tree? do they notice Confirmed vs Unclear vs Missing? do they click a quote / why-receipt?
3. **Task 2:** *"Find one thing the tool says is Unclear and explain why it is unclear."* (Tests the why-receipt.)
4. **Task 3:** *"Edit the brief, accept one assumption, and copy the question list."* (Tests ledger + edit + copy.)
5. **Task 4:** paste a *real* (redacted) request from their own memory. Note what broke or surprised them.
6. **Exit questions (1–5 Likert + one sentence each):**
   - "The tool invented details my client never said." (strongly disagree = 5)
   - "I understood why each item was labelled Confirmed / Unclear / Missing." (1–5)
   - "The question list was ready to send to my client." (1–5)
   - "The brief was safer to send than the raw chat message." (1–5)
   - "What is the one thing you would change first?"

## What to record per tester

| Field | Value |
|---|---|
| Tester (initials/role) | |
| Date | |
| Time on Task 1 (seconds) | |
| Completed Task 1–4 unaided (Y/N) | |
| Would use again (Y/N) | |
| Likert 1–4 scores | |
| Best quote | |
| Top complaint | |

## Changes table (fill after each round)

| Finding | Change made | Commit / date |
|---|---|---|
| | | |

## Minimum bar for the report

- 3 testers completed Task 1 unaided.
- `Would use again`: ≥ 2/3 yes.
- Every complaint is listed with either a fix or "known limitation".
