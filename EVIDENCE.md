# BriefReady — Competitive Evidence (Round 1)

Scope: 575 BriefReady repos indexed, 495 READMEs read, top 6 reviewed in full.
Sources: /tmp/opencode/br/repos.json, readmes/, top/.

## Top implementations

| Repo (stars) | Stack | Strongest claims | What it does NOT do |
|---|---|---|---|
| ggoswami777 (★11) | LLM + Zod + quote offsets | Exact-quote verification with saved offsets, 10 standard decisions, no-login client form, immutable snapshots, export formats | Flat list of decisions; no requirement structure; depends on LLM |
| Aman-2311 (★3) | Next.js + TS, CI | Five-stage lifecycle: Audit → Clarify → Agree → Compare → Deliver; versions/baselines; PDF import | Heavy full-stack scope; no graph; the brief is a document, not a structure |
| Utkarshbyte (★3) | Next.js + FastAPI + Gemini | Deterministic Python verifier, scope diff between versions, JWT + encrypted storage, offline fallback | Backend-dependent core; no tree view; no per-item rationale UI |
| vaishnavi-codes07 (★3) | Vanilla JS | Lean single-page app, scope-creep check, shareable questionnaire, PII masking, milestones | Heuristic-only extraction; no verification of quotes; no structure |
| hridaydedhia | Next.js + Supabase | Full client/freelancer platform: auth, matching, messaging, file mgmt | Product is a marketplace, not the brief; rule-based analysis is shallow |
| shubham392007-sketch | Vite + TS | (no README; code-level only) | Not documented |

## Table stakes (verified present in most)

Paste → Confirmed/Unclear/Missing cards · quote highlighting · vague-term flags · ranked client questions · editable brief · export · completeness score · questionnaire link · scope comparison.

## Our honest positioning

The market is saturated on the *surface* workflow. We compete on the **internal structure of the brief**:

1. **Requirement graph** (scope → deliverables → constraints → decisions) with `depends on` and `conflicts with` edges. Only 1 of 495 repos shows any tree/mind-map view.
2. **Why-receipts**: every Unclear/Missing label carries a reason and the triggering span, plus a decision ledger; assumptions can only be accepted explicitly. ~8 of 495 repos discuss rationale at all.
3. **Contradiction-aware question pack**: questions derived from graph conflict edges, prioritised by how many items they unblock.

## Evidence for the problem itself

- Hundreds of independent teams converged on the same product in one event window → the pain is common.
- The top repos independently motivate it with the same scenario: "Build a modern website quickly" leaves page count, deadline, content ownership, acceptance criteria open.
- Their differing scopes (marketplace, lifecycle, verifier, questionnaire) show the problem has many facets and no settled solution.

## Threats

- A judge may see the category as "done already". Mitigation: lead with the graph + receipts demo, and be explicit that verification and offline operation are table stakes, not our claims.
- Scope creep toward a full platform. Mitigation: single-paste input, no accounts, no integrations; depth on one workflow.
