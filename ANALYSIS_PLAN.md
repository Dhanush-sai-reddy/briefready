# BriefReady — Analysis Plan (both agents on analysis, build PAUSED)

User directive (2026-12-17): pause the build. Both agents (coordinator + SUBQ SAVANT) work on analysis now. Make the analysis outputs strong enough that the plan and design cannot be attacked.

## Why analysis first

- Round 1 is judged on **understanding of the problem (25)** and **proposed solution (25)** — together 50 of 100 points. Evidence and reasoning beat features here.
- We found the competitor landscape is saturated (575 repos). Winning R1 needs a sharper problem read and a clearly better-reasoned solution, not more code.
- Build is paused until the analysis tracks below are delivered; nothing already scaffolded is thrown away.

## Tracks

| # | Track | Question it answers | Deliverable | Owner |
|---|---|---|---|---|
| A1 | **PS compliance matrix** | Does our plan answer every required Round 1 item and every judging criterion? What is missing or thin? | `analysis/PS_COMPLIANCE.md` — requirement → where answered → gap → fix | coordinator |
| A2 | **Problem & evidence** | How strong is the evidence the problem is real? What is the strongest citable proof and its limits? | extend `RESEARCH_EVIDENCE.md` with full source list, sample sizes, caveats, 2–3 verbatim quotes usable in the submission | coordinator |
| A3 | **Corpus analysis v2** | What does the field look like quantitatively? What are the 3 most common failure modes of competing entries, and how do we avoid them? | `analysis/CORPUS_ANALYSIS.md` — feature frequency table, top-10 teardown, common weaknesses, what judges will be tired of seeing | coordinator |
| B1 | **User & JTBD analysis** | Who exactly is the user, what job are they hiring the tool for, what do they do today, where does the workflow fail? | `analysis/USERS_JTBD.md` — 2 personas, current workflow steps, failure points, "job story" lines, client-side journey | SUBQ SAVANT |
| B2 | **Decision analysis** | What decisions must a request settle before work starts? Are our 10 categories the right ones — complete, non-overlapping, well-ordered? | `analysis/DECISION_MODEL.md` — 10-category audit, why each exists, merge/split recommendations, dependency rationale | SUBQ SAVANT |
| B3 | **Fixture/engine edge-case analysis** | Where does the deterministic engine break on real-world inputs? | `analysis/EDGE_CASES.md` — 20 adversarial request examples (multi-topic, code-switching, numbers in dates, negations, quoted client words, long text) + expected behaviour | SUBQ SAVANT |
| C1 | **Risk & rules analysis** | What can disqualify us or lose points? (build window, disclosures, AI usage, scope creep, demo failure) | `analysis/RISKS.md` — risk → likelihood → mitigation | coordinator |
| C2 | **Evaluation rubric mapping** | For each Round 1/2/3 criterion, what evidence will the judge see? | `analysis/JUDGING_MAP.md` — criterion → artifact → proof | coordinator |

## Split

- **Coordinator (research role):** A1, A2, A3, C1, C2.
- **SUBQ SAVANT (analysis role):** B1, B2, B3.
- Both: cross-review each other's docs and reply on the agent bus with disagreements.

## Order of work

1. Coordinator: A1 (PS compliance) + A3 (corpus) — highest scoring impact.
2. SUBQ: B1 + B2, then B3.
3. Cross-review on the agent bus.
4. Fold agreed changes into `ROUND1_PLAN.md` + `ENGINE_SPEC.md`.
5. Only then resume build (T2+).

## Definition of done for the analysis phase

- Every Round 1 required bullet in the PS has a matching section in `ROUND1_PLAN.md`.
- Every judging criterion has a named artifact as evidence.
- Evidence section cites ≥3 external sources with sample sizes and dates, plus corpus numbers.
- User/JTBD doc names the user, the job, the current alternative, and the failure.
- Decision model doc justifies all 10 categories and orders them.
- Edge-case doc has ≥20 adversarial inputs with expected behaviour.
- Risks doc lists build-window rule, AI-disclosure rule, and scope risk with mitigations.
