# R3 Plan — CodeUnited India (window: Sat 26 Dec 23:59 → Tue 29 Dec 23:59 IST)

Selected for Round 3. Fee ₹399/team (organiser page, verified 25 Dec). R3 is
measured against the three improvements exactly as named in our R2
submission (rule 21) — wording is in `R2_SUBMISSION.md` §4 "R3 delivery
definitions". This plan is pre-window planning (allowed: "Thinking is not
building"); all code below lands after 26 Dec 23:59 IST.

## R3 rubric (from organiser page via strategy research; re-verify in WhatsApp pack)

25 completeness · 20 improvements delivered exactly as named · 20 reliability
under bad input/empty states · 20 usability without walkthrough · 15 docs +
credible roadmap. Demo access mandatory (ours: open link, no login ✓).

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

## Reliability (20 pts) — fuzz round 4 targets

- Golden precision 58%: inspect worst cases (g12/g14), suppress the
  loudest spurious decision items if a safe rule exists; else document.
- New hostile classes to probe: Devanagari prose (not just digits),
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
| Mon 28 AM | Imp 1: drawn connectors (+mobile simplification) | screenshot desktop+390 |
| Mon 28 PM | Keyboard nav; tester sessions 2–3; fuzz round 4 | sheets recorded |
| Tue 29, ≤18:00 | Freeze. Final test/build/deploy, R3_SUBMISSION.md + PDF, smoke run | all green, PDF ≤7pp |
| Tue 29, ≤21:00 | Submit (buffer 2h57m) | filed |

## Rival-parity additions (from fresh clone read, 25 Dec)

Rival state rechecked 25 Dec (all five cloned): Dhakshin idle since 22 Dec
(WhatsApp speaker-attributed ingestion + client answer link + scope-creep
check, 95 tests, tour+video); John pushed 24 Dec (preloader), 107 tests,
Chrome+Opera extension, scope drift, proof links; haldkar idle, 0 tests,
generative previews; swiftcoder0 idle since 19 Dec; venkata 18 tests.
Nobody widened the gap after R2 — the plan below stays focused.

Parity items worth adding *after* the named three (in this order):

1. **WhatsApp speaker selection** (Dhakshin parity): parse chat-export
   lines with speakers; UI dropdown picks whose words count as evidence;
   other speakers blanked same-length before analysis; timeline
   replacements ("5 pages" 12 Dec → "8 pages" 14 Dec) shown in order.
   ~3h incl. tests. Cut if Imp 1 edges slip.
2. **Scope-drift diff** (John + Dhakshin parity): paste a follow-up
   message against the agreed brief → changed / new / contradicts list
   with quotes + a copy-ready change-order reply. Engine `diffBriefs`
   on two Briefs; ~2h. Cut first if time squeezes.

Explicitly not chasing: browser extensions (store/distribution game, not
scoring here), demo video (not required), generative previews (haldkar's
lane, off-brief), backend/auth (against our offline promise).

## Risks / rollback

- Drawn edges are the only layout-risk item: one commit, revert if it
  breaks scroll/mobile; badges remain as fallback.
- Freeze rule: nothing new after 18:00 on 29 Dec. Revert any red commit
  within 45 minutes; a green smaller R3 beats a broken bigger one.
- Every member files separately again (solo team: just Dhanush).
