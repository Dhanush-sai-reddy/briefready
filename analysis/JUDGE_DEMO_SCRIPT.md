# Judge demo script — 60 seconds, verified against the real UI (updated 21 Dec for the deployed build, 103 tests)

Every beat below was verified in this session (bakery sample run through the
running app + code read of TreeNode.tsx / QuestionPack.tsx / App.tsx). No
invented features. Use the deployed URL when live; offline fallback at the end.

## The 60-second walkthrough

**0:00 — Open the app.**
Say: "One paste in, a brief out — and nothing invented." Point at the header
line: "Not a card list. A requirement tree where every line quotes your client"
and the privacy note (runs in your browser; client messages never leave the
machine).

**0:05 — Click the "Bakery website (real client request)" sample chip.**
The app analyses instantly (no network). A real client-shaped message loads:
catalogue, contact form, "maybe online ordering", $2,000 budget, "before
Christmas", Stripe, "we already have a logo".

**0:10 — Trust strip (top of results).**
Read one line aloud: "12 items · 6 quotes verified at exact offsets · 0
rejected · 0 ambiguous demoted · 0 assumptions logged", plus the
Confirmed 6 / Unclear 2 / Missing 4 chips and "Brief completeness: 50%".
Say: "Every confirmed line is a quote that matched the client's message
character-for-character at the recorded offsets."

**0:15 — The tree (primary view).**
Point at a Confirmed node: "e-commerce website" with the green "quote verified"
badge, the verbatim quote with offsets "[14-32]", the Why-receipt ("Named with
concrete details in the request"), and "Depends on: decision.pages".
Then the Unclear node "maybe online ordering" — hedge detected, vague term
"maybe" flagged, with an "Accept as confirmed" button.
Say: "Nothing is silently assumed: if you accept it, it is logged, not hidden."

**0:25 — Optional conflict beat: click the "Blog: yes then no" chip.**
"The request says we need a blog, then says no blog." The tree shows the
rose-outlined node with "Conflicts with: …" (TreeNode renders the conflict
badge), and the question pack leads with the contradiction question quoting
both sides.

**0:35 — Hover a question.**
Hover the "page and screen count" question ("Unblocks 4 items"). The tree nodes
it unblocks highlight live. Say: "Questions are ordered by how much of the
brief they unblock — this one unblocks four items."

**0:45 — Accept an assumption.**
Click "Accept as confirmed" on the deadline node. The trust strip's assumption
count goes up; the item re-labels with reason "Assumption accepted by you and
recorded in the decision ledger." Say: "The ledger is the difference between a
guess and a recorded decision."

**0:52 — Edit + export.**
Edit one brief field inline. Click "Copy brief" / "Copy questions" / "Download
.md". Say: "The client never logs in; they get this as text."

**1:00 — Close.**
"The three things we named: the tree with conflict/depends edges, why-receipts
plus the ledger, and contradiction-aware prioritised questions — all offline,
all deterministic, 103 tests green. Stretch beat if time: run the self-audit —
it re-runs every request-backed label without its quote and reports what
collapses."

## Offline / local fallback (if the deployed link fails)

1. `git clone <repo> && cd codeunited`
2. `npm install` (or `npm ci`)
3. `npm run dev` → open the printed localhost URL. (Or `npm run build && npm run
   preview` for the production bundle.)
4. Everything above works with the network unplugged — say so out loud; it is
   the privacy story, not a limitation.

## Do NOT claim in the demo (verified absent)

- No browser E2E suite (103 vitest cases only).
- Conflict edges are paired node badges, not drawn curves.
- No human user-testing results yet (internal structured review only — say so).
- (Now shipped, demoable: SPEC tab with lock export, source panel with
  highlighted spans, Honesty Loop answer chips + self-audit.)