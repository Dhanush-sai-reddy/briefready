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

## Schedule (IST) — adopted plan, supersedes the 25 Dec "no rival features" note

Full evaluation + adoption detail: `analysis/R3_COMPETITOR_EVALUATION.md`.
Owner reset 26 Dec: **read every rival, score us vs each on their basis, and
adopt whatever beats us into the plan** (hours budget now open). Priority is
still P0 named three first, then P1 adopted rival strengths, then P2 if green.

### P0 — the named three (rule 21 contract): ~11h, never displaced
| # | Item | Exit check |
|---|---|---|
| P0-1 | Imp 2 ledger export + spec lock | Decisions section iff ledger non-empty; digest changes with ledger |
| P0-2 | Imp 3 date/amount value conflicts + live re-rank | new tests green; golden unchanged |
| P0-3 | Imp 1 drawn connectors + keyboard nav | screenshot desktop+390; Tab/a11y intact |

### P1 — adopted, rubric-mapped only (closes real completeness/usability/reliability gaps): ~10h
| # | Item | Taken from | Est |
|---|---|---|---|
| A2 | Unmatched clauses tray (no clause silently dropped; mark out-of-scope) | Venkata | 2h |
| A3 | Guided tour / 3-step onboarding (`?tour=1`, skip/Esc, first-visit hint) | Dhakshin + swift | 3h |
| A4 | Lexicon gaps: commercial/payment-risk vague terms + relative timelines (tomorrow, this week, eod, right away) | John `scanner.ts` | 2h |
| A5 | Normal-use browser e2e + axe a11y: full journey desktop+390, zero console errors | Dhakshin + swift | 3h |
| A6 | "Ready to quote?" verdict box naming open price-changing decisions (**optional, last, ≤1h**) | Dhakshin + haldkar | 1h |

Rubric audit (§2b of `R3_COMPETITOR_EVALUATION.md`): **A1 WhatsApp speaker
attribution CUT** — PS asks for one pasted request, "No integrations are
required", our `chatlog.ts` already blanks header/timestamp chrome; not tied
to any rubric line, and not Dhakshin's named R3 promise either. **A7 scope
drift, A8 design tokens, A9 typo suggestions CUT** — no PS wording, no rubric
line. Competitor parity alone is not a score.

### P2 — cut; spare time goes to testers, fuzz/golden precision, report quality.

### Still not chasing (slop / breaks promise)
WhatsApp speaker attribution (cut), browser extensions (distribution game),
voice transcription/OCR (API, breaks offline), server-store signed baseline +
AI mode (violates zero-server offline), price/schedule estimation from rates
(second product), native-script Tamil/Devanagari lexicons (unverifiable in
72h), generative visual previews (haldkar's lane), scope drift / design
tokens / typo suggestions (cut), LLM dependencies.

### Window table
| When (IST) | Work | Exit check |
|---|---|---|
| Sat 26 23:59–00:30 | Baseline: pull, `npm test` (157), `npm run build`, live check | green |
| Sat 26 00:30–02:00 | P0-1 Imp 2 ledger export + spec lock | tests green |
| Sun 27 08:00–12:00 | P0-2 Imp 3 date/amount value conflicts + re-rank | new tests green |
| Sun 27 13:00–18:00 | P0-3 Imp 1 drawn connectors + keyboard nav | desktop+390 screenshots |
| Sun 27 18:00–19:00 | Smoke + build + push; verify CI/Pages | live 200 |
| Mon 28 08:00–10:00 | A2 unmatched clauses tray | tests green |
| Mon 28 10:00–13:00 | A3 guided tour (+A6 verdict only if free) | screenshots |
| Mon 28 14:00–16:00 | A4 lexicon gaps | golden unchanged |
| Mon 28 16:00–19:00 | A5 normal-use e2e + axe a11y | all green |
| Mon 28 evening | 3 human tester sessions | sheets recorded |
| Tue 29 08:00–12:00 | Fix top tester friction + spare buffer (no new features) | tests green |
| Tue 29 12:00–14:00 | Fuzz round 4 + golden precision check | invariants hold |
| Tue 29 14:00–16:00 | `R3_SUBMISSION.md` + PDF (mapping table for named 3) | PDF ≤7pp verified |
| Tue 29 16:00–18:00 | Freeze: final test/build/deploy/smoke | all green |
| Tue 29 18:00–21:00 | File R3 submission (only the user) | filed, 2h59m buffer |

Guardrails: P0 never displaced by P1/P2; every commit keeps existing 157
tests green (additive); golden totals stay recall 100% precision 58%
labels 97% quotes 100% unless improved deliberately; revert red deploy
within 45 minutes.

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
