# Judging Map — every criterion → artifact

Coordinator, 2026-12-17.

## Round 1 — The Plan (100)
| Criterion (pts) | Artifact the judge sees | Proof line |
|---|---|---|
| Understanding the problem (25) | ROUND1_PLAN §1–2; RESEARCH_EVIDENCE.md | 55% of freelancers name unclear requirements (n>1,300); 86% of firms see changing client needs; "modern website quickly" decomposed into open decisions |
| Proposed solution (25) | ROUND1_PLAN §4–6; TREE_VIEW_SPEC.md | paste → tree of confirmed/unclear/missing with quote+receipt → editable brief → prioritised questions |
| Technical plan (20) | ROUND1_PLAN §7; ENGINE_SPEC.md; IMPLEMENTATION_PLAN.md | typed Brief contract, 6 invariants, 10-step pipeline, 16 tasks with acceptance checks |
| Originality (15) | ROUND1_PLAN §3 gap table; analysis/CORPUS_ANALYSIS.md | tree 6/495, why-receipts 43/495; honesty about what is table stakes |
| Feasibility & scope (15) | ROUND1_PLAN §6 out-of-scope, §9 phases + milestones; fixture suite | lean Vite/React/TS, no backend, 9 fixtures, 5-phase plan |

## Round 2 — The Build (100)
| Criterion (pts) | Artifact | Proof to prepare |
|---|---|---|
| Core workflow end to end (30) | deployed app + repo | one paste → tree → brief → questions → copy, offline |
| Technical depth & reliability (25) | `src/engine/` + tests; ENGINE_SPEC invariants | green fixture suite; offset verification; determinism test; no network |
| Progress against the plan (20) | IMPLEMENTATION_PLAN T1–T16 checklist; README | each task checked off with commit |
| The three improvements you named (15) | README + UI labels | (1) requirement graph/tree w/ edges, (2) why-receipts + decision ledger, (3) contradiction-aware question pack |
| Usability so far (10) | USER_TESTING.md results; a11y pass | 3 testers complete Task 1 unaided |

## Round 3 — The Finish (100)
| Criterion (pts) | Artifact | Proof to prepare |
|---|---|---|
| Completeness (25) | final product + repo + report | all core features working, no dead buttons |
| Three improvements delivered (20) | R3 report | before/after for each named improvement |
| Reliability under normal use (20) | tests + QA notes | edge cases from B3 EDGE_CASES.md pass or degrade gracefully |
| Usability & real-world fit (20) | user test results + changes table | complaints → fixes with commits |
| Documentation & roadmap (15) | README, R3 report, roadmap | known limitations + realistic roadmap |

## Rules compliance checklist (all rounds)
- [ ] Code only inside build window (rule 1)
- [ ] Templates/boilerplate disclosed (rule 6)
- [ ] AI/code tools disclosed (rule 7)
- [ ] One team; own work (rules 8–9)
- [ ] Licences respected; no secrets in repo (rule 10)
- [ ] Real participant info + per-member contribution (rules 14, 17)
- [ ] All materials submitted before deadline (rule 12)
