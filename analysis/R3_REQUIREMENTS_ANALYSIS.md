# R3 Requirements Analysis — read against the actual documents (26 Dec)

Sources read:
- `BriefReady_Problem_Statement.docx.pdf` (Round 3 Judging + Submission + General Rules)
- Organiser event page (rules 1–35, certificates, demo access rule 31)
- `R2_SUBMISSION.md` §4 (our exact R3 delivery definitions, submitted in the R2 form)
- All five rival repos in `sweep/` (READMEs, reports, promises)

## 1. The official Round 3 rubric (verbatim, problem-statement PDF)

| Criterion | Points |
|---|---|
| Completeness of the product | 25 |
| The three improvements delivered | 20 |
| Reliability under normal use | 20 |
| Usability and real-world fit | 20 |
| Documentation and roadmap | 15 |
| **Total** | **100** |

Correction to `R3_PLAN.md`: I had written "reliability under bad input/empty
states" — the actual wording is **"Reliability under normal use"**. Fuzzing is
still useful evidence, but the 20 points hinge on the straight path working con-
sistently (paste → tree → questions → edit → accept → reply → export → spec lock
→ client link). Plan updated accordingly.

## 2. Official Round 3 submission requirements (verbatim list)

- The final working product and source-code repository.
- A concise presentation or report covering the problem, users, solution,
  workflow, technology and impact.
- Evidence of testing, reliability improvements and changes made during
  development.
- A privacy, security, accessibility and responsible-design explanation.
- Known limitations and a realistic future roadmap.
- Complete participant and contribution details in the required submission format.

Plus organiser rule 31: **demo access required** — must be open without signing
in (ours: open link, no login ✓) or show demo credentials on the page.
Plus rules 15/17/18: finalist = selected + seat reserved + paid + valid R3
submission; every participant files their own entry; no entry = no certificate.
Plus rule 21: **R3 is measured against the three improvements exactly as named in
R2.**

## 3. Our three named improvements — exact words from R2_SUBMISSION.md §4

These words are the contract we are judged against. Every deliverable must map
to them explicitly in the R3 report.

1. **Requirement tree with edges** — "draw the conflict/dependency edges as
   visible connectors between nodes, and add keyboard navigation of the tree."
2. **Why-receipts + decision ledger** — "make the ledger exportable with the
   brief (a 'Decisions' section in the .md export) and surface it in the spec
   lock."
3. **Contradiction-aware question pack** — "extend conflict detection beyond
   polarity to value conflicts (counts, dates, amounts — the count-correction
   path landed 21 Dec is the first step) and let an answered conflict re-rank
   the pack live."

Scope discipline: counts already landed in R2; R3 needs **dates and amounts**
value conflicts + live re-rank for answered conflicts.

## 4. What "non-sloppy" means per rubric criterion (concrete score card)

### Completeness of the product — 25
- Every R1/R2 promised workflow item works end-to-end on the live URL.
- The 3 improvements are fully delivered, not previews or partial.
- Passing **exactly** the normal user path on desktop + 390px mobile.
- Empty/error states are clean (paste nothing, gibberish, huge input).

### The three improvements delivered — 20
- A judge can find each one in <60 seconds from the landing page:
  - connectors visibly drawn between tree nodes + keyboard navigation works;
  - "Decisions" section in the `.md` export + ledger surfaced in the spec lock;
  - date/amount value conflicts shown as conflicts + question pack re-ranks when
    an answer lands.
- R3 report has a 1:1 mapping table: improvement words → code files → test names
  → live evidence.

### Reliability under normal use — 20
- `npm test` green, `npm run build` clean, CI green, live deploy 200.
- Deterministic: same request ⇒ byte-identical brief (tested).
- Normal-use journey test (golden path) + browser smoke on the live URL.
- No crash on paste, answer, challenge, restore, export, clear, reload.

### Usability and real-world fit — 20
- **3 real human testers** run the 5 kit tasks; record observations honestly
  (`testing/TESTER_INVITE.md`, sheets in `testing/responses/`).
- Fix the top friction points they actually hit.
- Works at 390px; no horizontal overflow; keyboard reachable; readable contrast.
- Copy remains plain-English (labels, why-receipts, questions).

### Documentation and roadmap — 15
- `R3_SUBMISSION.md` + PDF covers: problem, users, solution, workflow, tech,
  impact, testing evidence, reliability changes, privacy/security/accessibility/
  responsible design, known limitations, realistic roadmap.
- Disclosures intact (AI assistance, borrowed style docs, templates).
- Repo has DESIGN.md, docs/CONTRACTS.md, docs/THREAT_MODEL.md, skills/.

## 5. Rival R3 promises vs delivery risk (read from `sweep/`)

| Team | Promised R3 work | Delivery risk | Threat to us |
|---|---|---|---|
| Dhakshin (Spec Sense) | (1) signed client-approval baseline via link (needs server store + expiry), (2) versioned scope-change requests with price/schedule estimates, (3) audio transcription + Devanagari/Tamil lexicons + server AI mode + user study | **High**: server store not in today's static build; 3 new stacks; solo dev; “first versions built 22 Dec” pre-window (rule 01 → must extend) | Low/medium: over-scoped slop, no tree/ledger |
| John (No Receipt) | No explicit public R3 promise list; shipped surface = hybrid LLM + deterministic scanner, 4 browser extensions, scope drift, proof links, OCR/transcription, rate limiting | Medium: LLM-first product; no tree/ledger/honesty loop | Medium: distribution hype |
| Venkata (Problem Solvers) | Pulled R3 editing/checklist/questions into R2; real user interviews Open — none run | Low: small surface (README says 32/32 tests) | Low |
| haldkar | Visual preview mockups + readiness score; no R3 list; 0 tests | Low | Low |
| swiftcoder0 | Vanilla JS, 0 deps, optional Supabase/Gemini/OpenAI; no R3 list; idle since 19 Dec | Low | Low |

New entrants during 25–26 Dec (corpus now 1,073): 0–59 tests, none with
tree + ledger + challenge loop.

Observation on rival sloppiness:
- Dhakshin's own docs say the freelancer study kit is “not yet run” — so his
  usability evidence is still zero, same as ours unless we run ours.
- Dhakshin's promises need infrastructure his deployed build does not have
  (GitHub Pages static build: “AI mode is unavailable there”).
- John's README carries no R3 promise list at all — hard for judges to map
  rule 21 against.
- Venkata explicitly lists real user interviews as “Open — not yet conducted”.

## 6. What this means for execution (Sunday 27 → Tuesday 29, IST)

Order stays: named three first, then reliability + usability + docs.
1. Imp 2 (ledger export + spec lock) — smallest, unblocks report evidence.
2. Imp 3 (date/amount value conflicts + live re-rank) — engine + tests.
3. Imp 1 (SVG connectors + keyboard nav) — layout risk, one commit, revertable.
4. Normal-use journey smoke + fuzz round 4 + 3 human tester sessions.
5. R3_SUBMISSION.md/PDF + final freeze Tue 18:00, file by 21:00.

Hard rule: no new features outside the named three. Chasing rivals' server
stores, audio transcription or browser extensions is slop and risks the 25-pt
completeness and 20-pt named-improvements categories.
