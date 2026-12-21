# BriefReady — User Testing Kit (Round 2 evidence)

> Purpose: run structured testing with **3–5 real participants** and record honest results.
> Builds on `USER_TESTING.md`. Keep each session to ~10 minutes.
> **All results below are PENDING — fill only with real observations. Never invent quotes or scores.**

---

## 0. Consent and privacy note (read to the tester)

"BriefReady runs entirely in your browser. Nothing you paste is sent to any server — it stays on this machine in local storage. You can wipe everything with the Clear button. Your answers in this test are recorded only as initials and notes; no personal data is stored."

Recorder initials: ______ · Date: ______ · Tester initials/role: ______

---

## 1. Who to test with (3–5 people)

- 1 freelance developer or designer who takes client work
- 1 small-agency / team lead who scopes work
- 1 student freelancer (side projects)
- Optional: 1 non-technical client who has commissioned a website

---

## 2. Opening question (before showing anything)

*"Think of the last time a client sent you a vague project request. What did you do to pin down the scope?"*

Record verbatim — this is the problem-evidence quote for the report.

> Verbatim: "________________________________________________"

---

## 3. Timed tasks (do NOT help; note where they hesitate)

Open the app (local `npm run dev` or the deployed link). Have the tester drive; recorder only watches and times.

### Task 1 — First paste (target ≤ 3 min)
Paste: **"Build a modern website quickly."**
Say: *"Get to a draft you would be comfortable sending to this client."*
Watch for: do they find the tree? do they notice Confirmed vs Unclear vs Missing? do they read a why-receipt? do they click "Review request" or explore the samples first?

| Metric | Value |
|---|---|
| Time (s) | |
| Completed unaided (Y/N) | |
| First thing they clicked | |
| Hesitation / confusion observed | |

### Task 2 — Real-shaped request (target ≤ 3 min)
Paste the **bakery sample** (click the sample chip "Bakery website (real client request)").
Say: *"What would you confirm with this client before quoting?"*
Watch for: do they find budget/deadline ("before Christmas", "$2,000")? do they notice "maybe online ordering" is Unclear? do they see the payment/Stripe detail?

| Metric | Value |
|---|---|
| Time (s) | |
| Items they named as needing client answers | |
| Missed items (list) | |

### Task 3 — Trace a label (target ≤ 1 min)
Say: *"Find one thing the tool says is Unclear and explain to me why it is unclear."*
Watch for: do they open the why-receipt? do they read the quote?

| Metric | Value |
|---|---|
| Item they picked | |
| Did they explain the reason themselves (Y/N) | |

### Task 4 — Questions unblock the tree (target ≤ 1 min)
Say: *"Hover over one of the questions. What happens in the tree?"*
Watch for: do they notice the highlighted nodes? do they understand the question is worth asking?

| Metric | Value |
|---|---|
| Noticed highlight (Y/N) | |
| Understood purpose (Y/N) | |

### Task 5 — Decide, edit, export (target ≤ 2 min)
Say: *"Accept one assumption, edit one field, then copy the brief and the questions as if you were sending them to the client."*
Watch for: do they find "Accept as confirmed"? do they see the ledger count change? do they use Copy brief / Copy questions / Download .md?

| Metric | Value |
|---|---|
| Time (s) | |
| Completed all three unaided (Y/N) | |
| Ledger count before/after | / |

---

## 4. Exit questions (1–5 Likert; ask verbatim)

| # | Question | 1 | 2 | 3 | 4 | 5 | Score |
|---|---|---|---|---|---|---|---|
| Q1 | "The tool invented details my client never said." *(5 = strongly disagree — invention is the failure mode)* | ☐ | ☐ | ☐ | ☐ | ☐ | |
| Q2 | "I understood why each item was labelled Confirmed / Unclear / Missing." | ☐ | ☐ | ☐ | ☐ | ☐ | |
| Q3 | "The question list was ready to send to my client." | ☐ | ☐ | ☐ | ☐ | ☐ | |
| Q4 | "The brief was safer to send than the raw chat message." | ☐ | ☐ | ☐ | ☐ | ☐ | |
| Q5 | "I would use this again before quoting a project." | ☐ | ☐ | ☐ | ☐ | ☐ | |

Open questions (record verbatim):

1. *"What is the one thing you would change first?"* → "________________________________________________"
2. *"Where did you distrust or not understand the tool?"* → "________________________________________________"

---

## 5. Per-tester summary sheet

| Field | Value |
|---|---|
| Tester (initials/role) | |
| Date | |
| Total session time | |
| Tasks 1–5 completed unaided (count /5) | |
| Would use again (Y/N) | |
| Likert Q1–Q5 | |
| Best quote | |
| Top complaint | |

Store raw answers in `testing/responses/<initials>-<date>.md`.

---

## 6. Results roll-up (fill after all testers)

| Tester | T1 unaided | T5 unaided | Q1 (no invention) | Q4 (safer) | Q5 (reuse) | Top complaint |
|---|---|---|---|---|---|---|
| | | | | | | |
| | | | | | | |
| | | | | | | |

**Minimum bar for the report** (from `USER_TESTING.md`):
- ≥ 3 testers completed Task 1 unaided
- `Would use again`: ≥ 2/3 yes
- Every complaint listed with either a fix (commit ref) or "known limitation"

### Changes made from feedback

| Finding | Change made | Commit / date |
|---|---|---|
| | | |

---

**STATUS: PENDING REAL TESTING — no results recorded yet.**