# R3 Plan — CodeUnited India (window: Sat 26 Dec 23:59 → Tue 29 Dec 23:59 IST)

Selected for Round 3. Fee ₹399/team (organiser page, verified 25 Dec). R3 is
measured against the three improvements exactly as named in our R2
submission (rule 21) — wording is in `R2_SUBMISSION.md` §4 "R3 delivery
definitions". This plan is pre-window planning (allowed: "Thinking is not
building"); all code below lands after 26 Dec 23:59 IST.

## R3 rubric (verbatim from the problem-statement PDF, re-read 26 Dec)

25 completeness of the product · 20 the three improvements delivered · 20
reliability under normal use · 20 usability and real-world fit · 15
documentation and roadmap. Demo access mandatory (ours: open link, no login ✓).
Full analysis + exact named-improvement wording: `analysis/R3_REQUIREMENTS_ANALYSIS.md`.
Note: the 20 reliability points are "under normal use" — fuzz is supporting
evidence, the straight path working repeatedly is the scored thing.

## The three named improvements — delivery checklist

### 1. Requirement tree (R2 wording: drawn connectors + keyboard navigation)
- [ ] Draw conflict/dependency edges as visible connectors between nodes
      (SVG overlay in BriefTree, computed from node positions; must survive
      resize/scroll and the 390px layout — hide or simplify under the
      tree's horizontal scroll on mobile).
- [ ] Keyboard navigation: arrow keys move between nodes, Enter pins the
      source span (reuse roving tabindex; keep every existing button
      reachable by Tab — a11y test exists).
- Cut order: if time squeezes, ship connectors for *conflicts only*;
      depends-on stays as badges. Never break the tree to add lines.

### 2. Why-receipts + decision ledger (R2 wording: ledger exported with brief + surfaced in spec lock)
- [ ] "Decisions" section in the .md export: accepted assumptions, edits,
      and client replies with provenance + timestamps (ledger already
      exists in state; exportBrief gains a section).
- [ ] Spec lock payload includes the ledger digest/count so a lock proves
      which decisions it rests on (spec.ts digestOf — extend payload,
      keep backward behaviour: invalid still returns null).
- [ ] Export test: markdown contains Decisions section iff ledger non-empty.

### 3. Contradiction-aware question pack (R2 wording: value conflicts beyond polarity + live re-rank)
- [ ] Value conflicts for dates and amounts (counts shipped R2): two
      different stated dates/amounts with no cue → both values kept,
      first demoted ambiguous with both quoted (mirror count logic r33).
- [ ] Live re-rank: answering/importing a reply recomputes question
      priorities and drops answered cards (answerQuestion already marks
      answered; verify ordering + test with import path).
- [ ] Conflict question for value pairs offers both values explicitly.

## Reliability under normal use (20 pts) — straight path first, then fuzz

- Normal-use journey: paste → tree → mention panel → answer chip → reply
  import → accept assumption → check/edit → spec tab + lock → client link →
  export .md → clear → reload. Run in `smoke.mjs` against the live URL at
  desktop + 390px; zero console errors.
- Golden precision 58%: inspect worst cases (g12/g14), suppress the
  loudest spurious decision items if a safe rule exists; else document.
- New hostile classes to probe (supporting evidence): Devanagari prose,
  emoji ZWJ sequences, RTL text, 100k-char input timing, budget words
  ("grand", "lakh" variants), correction without cue (document, don't fake).
- Empty/whitespace/greeting states already covered; add UI-level empty
  states check via smoke script.

## Usability (20 pts) — the human gap

- Run 3 real tester sessions (kit: `testing/TESTER_INVITE.md`) during
  27–28 Dec; record sheets in `testing/responses/`; summarise counts in
  the R3 report. Fixes from friction points beat new features here.
- Mobile pass at 390px after edge-drawing lands (overflow check in smoke).

## Schedule (IST)

| When | Work | Exit check |
|---|---|---|
| Fri 25 | This plan; confirm seat + ₹399 in WhatsApp/email; recruit 3 testers for 27–28 Dec | seat confirmed |
| Sat 26, 23:59 | Window opens. Baseline: pull, `npm test`, build, live check | 157+ green |
| Sun 27 AM | Imp 2: ledger export + lock surfacing + tests | export contains Decisions |
| Sun 27 PM | Imp 3: date/amount value conflicts + tests; tester session 1 | r43+ tests green |
| Mon 28 AM | Imp 1: drawn connectors (+mobile simplification); WhatsApp speaker selection if edges land early | screenshot desktop+390 |
| Mon 28 PM | Keyboard nav; scope-drift diff if time; tester sessions 2–3; fuzz round 4 | sheets recorded |
| Tue 29, ≤18:00 | Freeze. Final test/build/deploy, R3_SUBMISSION.md + PDF, smoke run | all green, PDF ≤7pp |
| Tue 29, ≤21:00 | Submit (buffer 2h57m) | filed |

## Rival-parity additions (from fresh clone read, 25 Dec)

Rival state rechecked 25 Dec (all five cloned): Dhakshin idle since 22 Dec
(WhatsApp speaker-attributed ingestion + client answer link + scope-creep
check, 95 tests, tour+video); John pushed 24 Dec (preloader), 107 tests,
Chrome+Opera extension, scope drift, proof links; haldkar idle, 0 tests,
generative previews; swiftcoder0 idle since 19 Dec; venkata 18 tests.
Nobody widened the gap after R2 — the plan below stays focused.

Decision (25 Dec, owner): **not chasing rival features.** WhatsApp speaker
selection and scope-drift diff are explicitly rejected — they are rival
headline features, not our named improvements, and R3 is measured against
our words (rule 21). Our chat tolerance (chrome blanked, words analysed)
already covers the paste case. Focus all 72 hours on the named three +
reliability + human testing, done better than anyone.

Explicitly not chasing: WhatsApp speaker selection, scope-drift diff,
browser extensions (store/distribution game, not scoring here), demo
video (not required), generative previews (haldkar's lane, off-brief),
backend/auth (against our offline promise).

## Risks / rollback

- Drawn edges are the only layout-risk item: one commit, revert if it
  breaks scroll/mobile; badges remain as fallback.
- Freeze rule: nothing new after 18:00 on 29 Dec. Revert any red commit
  within 45 minutes; a green smaller R3 beats a broken bigger one.
- Every member files separately again (solo team: just Dhanush).

## Corpus sweep — 25 Dec 22:15 IST (pre-window)

- GitHub search `briefready` total: **1,065 repos** (was 908 on 21 Dec; +157 in 4 days).
- Repos pushed on 25 Dec: 28+. Cloned and inspected the 11 most substantive
  (snehakalyankar26-del, akash-taurus, RDG-1100, maddyleana820-spec,
  CuratedChaos, kunalraha-ai, MohamedAli077, sanjaykumarpathak640-png,
  Mansi-rani, premapremamavinatop-sys, rjshekhar887).
- Result: **0 of 11** have a requirement tree, **0** have a decision ledger,
  **0** have a challenge/self-audit loop. Closest new entrant:
  `snehakalyankar26-del/BriefReady` (78 tests, Gemini hybrid + rule engine
  fallback, Evidence Lock highlight, shareable `/approve` link, PDF) — no
  tree, no ledger. `akash-taurus/BriefReady` (82 tests, Next.js + Groq/Gemini,
  quote verification) — no tree/ledger.
- Top-5 rivals unchanged: Dhakshin idle since 22 Dec (95 tests + 23 browser
  e2e + video); John pushed 25 Dec 113 tests + Chrome/Opera extensions;
  swiftcoder0 idle since 19 Dec; venkata 18 tests; haldkar 0 tests.
- Ours: 157 tests, live 200, repo clean at `15d053f`. Combo gap holds:
  tree ∩ receipts ∩ ledger ∩ Honesty Loop = 0 across all checked repos.

### Reset note

The March-to-R3 plan starts on **Sat 26 Dec 23:59 IST** — that is ~26 hours
from now, not tonight. Use Friday night + Saturday to confirm the seat
(₹399) and line up 3 testers for Sun 27 / Mon 28.
