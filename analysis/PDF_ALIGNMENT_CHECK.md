# PDF Alignment Check (re-read 2026-12-17)

Source: `BriefReady_Problem_Statement.docx.pdf`. Purpose: check current build + S5 spec plan against the actual problem statement and judging weights.

## 1. Judging weights (what matters most)

| Round 2 — The Build | Pts | Round 3 — The Finish | Pts |
|---|---|---|---|
| Core workflow runs end to end | 30 | Completeness of the product | 25 |
| Technical depth and reliability | 25 | The three improvements delivered | 20 |
| Progress against the plan | 20 | Reliability under normal use | 20 |
| **The three improvements you named** | 15 | Usability and real-world fit | 20 |
| Usability so far | 10 | Documentation and roadmap | 15 |

Consequence: the named three improvements (requirement graph; why-receipts + decision ledger; contradiction-aware question pack) are scored directly in R2 and R3. New ideas (S5 spec validator) must not replace or dilute them — frame the spec validator as the strictness layer of improvement #2 (ledger/receipts), and never let it block the required draft brief + copy flow.

## 2. PDF required behaviour vs current build

| PDF requirement | Current state | Action |
|---|---|---|
| Paste one request, show original wording alongside the review | Textarea stays at top; items quote spans separately; no highlighted source view | Add source panel with highlighted spans + click item ↔ highlight span |
| Extract deliverables, features, constraints, dates, responsibilities when stated | Done (engine kinds) | — |
| Label each point Confirmed / Unclear / Missing; cite phrase for Confirmed AND Unclear | Done; Unclear items carry quotes (probe p1: "before Christmas", "maybe online ordering") | — |
| Flag vague terms and suggest tighter replacement | Vague term shown (`Vague: maybe`); replacement guidance only in question text | Show suggested replacement inline on the item |
| Important decisions the request does not settle | Open decisions group (pages, look/feel, tech, acceptance, ...) | — |
| **Deliverables checklist** | No explicit checklist; deliverables are a tree section; editable brief lists every item flat | Add Checklist section/tab: confirmed deliverables + features with checkboxes; editable brief clearly marks unresolved as "To be confirmed" |
| Editable brief + checklist using only confirmed details; unresolved = To be confirmed | Editable brief edits every item; missing detail = "To be confirmed" already; unclear shows vague wording | Separate confirmed detail from unresolved placeholder in brief |
| Short prioritised question list, copyable | Done (priority badges, why + options, copy) | — |
| Edit + copy result | Done (Copy brief, Copy questions, Download .md) | — |
| No integrations required | None used | — |

## 3. Submission items still missing (R2/R3)

1. **Deployed link, public repo** — not deployed; gh CLI logged in as `Dhanush-sai-reddy` → GitHub Pages is the plan.
2. **Architecture + technical decisions + APIs/models/libraries/templates/external services disclosure** — write `R2_SUBMISSION.md` and link from README.
3. **User testing evidence (3–5 participants)** — protocol exists (`USER_TESTING.md`); no results yet. Must be real, never fabricated; user must recruit testers.
4. **Contribution statement + truthful team member names** — role table still has placeholders; only the user can supply names (rules 14, 17).
5. **R3 report items** — problem/users/solution/workflow/tech/impact, testing & reliability improvements, privacy/security/accessibility responsible-design explanation, known limitations + roadmap.

## 4. General rules check

- **Build window (rules 1–4):** all code commits are dated 2026-12-17 12:07–12:57 IST; workspace created 11:07 IST. Research/planning before development is allowed (rule 2). No backdating; keep commit history honest.
- **Disclosure (rules 6–7):** Vite + React starter disclosed; AI assistance disclosed.
- **Own work / truthful links (rules 9, 17):** no fabricated testing or contribution claims.

## 5. Course correction

- Let SUBQ finish S5 (mid-turn) — it is additive and a sharp demo, but demo must show tree + receipts + ledger + questions first.
- Then PDF core parity fixes (source panel with span highlights; deliverables checklist; inline vague replacement) before any further new feature.
- Then deploy (GitHub Pages), R2 submission doc, user-test kit, R3 report skeleton.
