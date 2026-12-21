# BriefReady — Research & Evidence Pack

For Round 1 §1 (Problem Definition and Evidence) and §3 (Research).
Compiled by the coordinator (research role) — 2026-12-17.

## 1. External evidence the problem is real

| Finding | Figure | Source |
|---|---|---|
| Freelancers naming **unclear requirements / briefings** as a top day-to-day collaboration challenge | **55%** | freelancermap, *Freelancer-Kompass 2026*, wave 1 (17 Nov – 3 Dec 2025), n > 1,300 freelancers. Reported by Onpulson, 9 Dec 2025: https://onpulson.de/85011/freelancer-kompass-2026-projektunsicherheit-erreicht-neuen-hoechststand/ |
| Freelancers naming **delayed feedback** | **47%** | same survey |
| Freelancers naming **missing decisions** | **42%** | same survey |
| Software firms saying **changing client needs** is a recurring problem | **86%** | GoodFirms, *Custom Software Development Cost Survey 2026* (Sep–Oct 2025, 100+ firms): https://goodfirms.co/resources/custom-software-development-cost-survey |
| Software firms saying **scope creep raised project costs by 10–25%** | **65.6%** | same GoodFirms survey |
| Large tech programmes that **met timeline, budget and scope** goals | **30%** | BCG 2024 survey, cited in Hercules.app, *24 software project failure statistics for 2026* (4 Nov 2026): https://hercules.app/software-project-failure-ai-development-statistics |

Takeaway: the single most-cited collaboration failure among freelancers is *unclear requirements* (55%) — ahead of delayed feedback (47%) and missing decisions (42%). That is the exact failure BriefReady is designed to prevent.

### Caveats to state honestly in the submission

- **Freelancer-Kompass 2026** is a self-selected survey of freelancers (german-speaking market), first wave 17 Nov – 3 Dec 2025, n > 1,300. The 55% is a self-report of a challenge, not a measured failure rate.
- **GoodFirms 2026** surveys software development firms (the sellers), 100+ firms, Sep–Oct 2025; it is their side of the story, not the client's.
- **BCG 2024** covers large company tech programmes, not freelance work — cite it as context for "scope/timeline misses are the norm", not as a freelancer stat.
- The 797-repo corpus is **competitor activity**, not user evidence. It supports "the problem is widely recognised", not "users have this pain" — the survey numbers do that.
- Public demo videos show the workflow works on the example input, not that it works on real requests — that is what our user test is for.

## 2. Corpus evidence (competitor scan)

- **797** public GitHub repos named `BriefReady` indexed (GitHub search `BriefReady in:name`, 2026-12-17; 776 at first scan, 797 at re-check the same day — count is live-changing).
- **495** READMEs downloaded and keyword-scanned (`/tmp/opencode/br/readmes`).
- **6** top repos cloned and read in depth: `ggoswami777` (★11), `hridaydedhia` (★8), `shubham392007-sketch` (★4), `Aman-2311` (★3), `Utkarshbyte` (★3), `vaishnavi-codes07` (★3).

### Table stakes (do NOT claim as novelty)

| Capability | Approx. repos with it |
|---|---|
| Contradiction detection | ~129 / 495 |
| Offline / no-API-key deterministic core | 100+ / 495 |
| Coverage / completeness score | ~11-30 / 495 |

### Genuinely rare (our originality budget)

| Capability | Approx. repos with it | Verdict |
|---|---|---|
| Requirement tree / graph of the brief | **~8-10 / 495 (<=2%)** | Real gap - rare, not unique |
| Per-item why-receipt ("why is this Unclear?") | ~28 / 495 (~6%) | Rare enough to differentiate |

Pairwise overlaps are tiny (tree/why = 1, tree/ledger = 1, why/ledger = 3) and the **triple intersection (tree + why-receipts + ledger) is 0** across all 495 READMEs. The prototype currently passes **79 engine tests**.

### Teardown of the top implementations

| Repo | What they do well (borrow the idea) | What to avoid |
|---|---|---|
| **ggoswami777** ★11 | Exact char-offset quote verification; LLM output that fails validation degrades to *To be confirmed*; 10 fixed "standard decisions"; no-login client clarification form; deterministic question generation; eval/ golden set. | Monorepo (turbo + 4 packages) is heavy for a weekend build; LLM-dependent core. |
| **Aman-2311** ★3 | Clean 5-stage workflow (Audit → Clarify → Agree → Compare → Deliver); CI + verification docs + screenshots; version snapshots; exports PDF/MD/JSON. | Over-scoped (dictation, screenshot OCR, projects, themes) for a 3-day build. |
| **Utkarshbyte** ★3 | FastAPI + Gemini with offline fallback; deterministic Python verifier; scope diff across revisions; encrypted storage. | Backend + auth complexity adds failure points with no PS requirement. |
| **vaishnavi-codes07** ★3 | 392 KB static app; shareable client questionnaire link; scope-creep check; PII masking before AI. | Minimal engineering rigour (no tests visible). |
| **hridaydedhia** ★8 | — | Drifted from the PS into a freelancer marketplace + messaging + auth; rule-based heuristics only. |
| **shubham392007-sketch** ★4 | — | 138 MB repo, ~10 "round completion report" docs, bloated process. |

## 3. What this means for our plan

1. **Do not claim** contradiction detection or offline operation as novelty in the submission — ~129 and 100+ repos already do them. Keep them as features, not as originality.
2. **Lead originality with**: requirement **tree/graph** (~8-10/495, ~2%) + **why-receipts / decision ledger** (~28/495 why-receipts; literal ledger 17, decision ledger 3, assumption ledger 1), and tie the **question pack** to graph edges (contradiction-aware prioritisation).
3. **Stay lean**: single Vite + React + TS static app, deterministic pure-TS engine, no backend, no auth, no network in the core path.
4. **Borrow the strongest trust idea** from the ★11 repo: char-offset quote verification and *quote fails → demote to Unclear / To be confirmed*.
5. **Evidence section** gets real numbers (table above) instead of only "many repos exist".
