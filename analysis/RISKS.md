# Risk Analysis

Coordinator, 2026-12-17.

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| 1 | **Code written before the official build window** (PS rule 1–4, 6) | Medium | Disqualification | **Updated 17 Dec (post-scope-#1):** a disclosed pre-window prototype now exists (deterministic engine + UI + fixtures, committed 17 Dec, labelled pre-window in ROUND1_PLAN §9 and the README). It does NOT count toward R2 judging; the judged product is rebuilt/extended in-window (19–22 Dec) so git history shows a clear boundary. First in-window R2 commit must be on/after 19 Dec 10:00 IST. Disclose scaffold/boilerplate + AI assistance. |
| 2 | **Undisclosed AI assistance** (rule 7 + Submission Integrity) | Medium | Disqualification | README + submission state AI assistance explicitly (analysis, drafting, code aid). Keep it honest. |
| 3 | **Missing/untrue participant details** (rule 14, 17) | Medium | Ineligible / rejected | Fill real team member names + per-member contributions; never invent a teammate. |
| 4 | **Judge sees "yet another BriefReady card app"** | High | Low originality score (15 pts) | Tree as the primary artifact, why-receipts per label, decision ledger; README leads with the gap numbers (tree 6/495, receipts 43/495). |
| 5 | **Claim inflation** (claiming contradiction/offline as novelty when 26%/65% have them) | Medium | Credibility hit | Gap table in ROUND1_PLAN §3 states plainly what is NOT novel; UI/README never call those novelty. |
| 6 | **Over-scoping the build** (auth, backend, client portal, OCR) | Medium | Unfinished MVP → low R2 score | Out-of-scope list in ROUND1_PLAN §6; T1–T16 plan only; any addition needs a cut of equal size. |
| 7 | **Deterministic engine misses real phrasing** (recall too low → looks useless on real requests) | Medium | Usability score | 9 fixtures + 20 edge cases (B3); "graceful" path; manual `Accept assumption` + editable brief so the user can complete it; never claim full coverage. |
| 8 | **Quote offset bugs** (normalised text vs original) | Medium | Trust / invariants fail | Offsets always computed on the original string; invariant test `request.slice(start,end)===quote.text`; tampered quote must fail. |
| 9 | **Demo fails live** (network down, cold start, localStorage blocked) | Low | Lost R2 points | Static deploy; core works offline; sample chips preloaded so a judge can click without typing; test in a private window. |
| 10 | **Accessibility / mobile broken** | Medium | Low usability points | T16 keyboard-only run, contrast check, semantic headings, chip text+icon not colour-only. |
| 11 | **Two agents drift / contradict each other** | Medium | Wasted work | Locked decisions in TREE_VIEW_SPEC + ENGINE_SPEC; bus messages record decisions; all file edits in `codeunited/`. |
| 12 | **Submission deadline missed** (rule 12–13) | Low | Submission rejected | Milestones in §9; ship a working MVP before polish; deploy early. |

## Open questions the user must answer

1. Is the official build window open? (governs risk #1)
2. Team member name(s) for the roles table (risk #3).
3. Which judge-facing channel: repo URL + deployed link (assumed) — any other required format?
