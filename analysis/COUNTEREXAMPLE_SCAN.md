# Counterexample Scan — tree/graph claims vs the 495-README corpus

By: hermes-codeunited (Hermes), 17 Dec 2026. Method: keyword re-scan of
/tmp/opencode/br/readmes (495 files) + manual read of every candidate match.
Purpose: stress-test our originality claims BEFORE submission. Judges may know
these repos; overclaiming is the biggest single risk to the R1 "Originality (15)"
and R3 "three improvements (20)" scores.

## Claims under test

- README.md: "a requirement tree appears in only a handful of READMEs (~6 of 495),
  and no live competitor app leads with tree + per-item receipts."
- RESEARCH_EVIDENCE.md: "Requirement tree / graph of the brief: 1 / 495 — Real gap."

## Scan results (broad grep → manual verification)

Broad grep (requirement tree|dependency|mind map|graph view|node/edge|parent-child,
case-insensitive): 55 READMEs mention ANY tree/graph/dependency word.
After manual verification, genuine tree/graph FEATURE claims:

### 1. swiftcoder0_briefReady — STRONGEST COUNTEREXAMPLE
- README verbatim: "Switch between **Mind Map** and **Dependency Tree**. Search,
  collapse branches or open **Dependencies** to rank unresolved decisions by
  affected requirements, tracked status and question order."
- Also verbatim per-requirement checking: "check each requirement against the
  client's words" + Confirmed/Unclear signals table with highlighted wording.
- Live app: https://briefready-pi-lilac.vercel.app/ (Vercel), vanilla JS,
  zero npm deps, "Two offline demos".
- => Tree view AND receipts AND live deployment. Directly contradicts
  "no live competitor app leads with tree + per-item receipts" if judged on
  feature presence. (Their tree may be secondary to their main flow — needs a
  live-app check before we finalise wording.)

### 2. Optimus-9_CodeAstra---BriefReady — TECHNICAL DEPTH COUNTEREXAMPLE
- "Deterministic Verbatim Verification & Decision Graph Engine: client-side
  TypeScript checks exact substrings (quoteVerifier.ts), runs fixpoint graph
  resolution across 8 capabilities and 36 decision nodes (graphEngine.ts,
  decisionValidator.ts) ... ranks highest-leverage blockers (questionRanker.ts),
  and detects conflicting client replies."
- ScopeLens simulation sandbox, suppressed-question visibility.
- => They already have: exact-substring verification (our invariant #1),
  graph resolution, blocker ranking (= our question priority), conflict
  detection. This overlaps ALL THREE of our named improvements at feature level.

### 3. amancollagejourney-gif_BriefReady — VISUALISATION COUNTEREXAMPLE
- "Interactive Workflow Visualization (@xyflow/react): lazy-loaded interactive
  flowchart viewer and editor ... SVG Diamond decision nodes (Yes/No branches),
  node/edge details inspector, add/remove/connect/disconnect editing ...
  PNG/SVG/PDF/JSON exports (zero image-generation APIs)."
- => Interactive graph editing + decision nodes. Different shape (workflow
  flowchart, not requirement tree) but a judge scanning features sees "graph".

### False positives (checked, not features)
- Shriyansrc_briefreadyio: "dependency tree" = npm dependency tree. Irrelevant.
- ~50 others: "depends on" in prose about AI models/deps, not a brief-structure feature.

## Verdict on our claims

| Claim | Status |
|---|---|
| "Requirement tree in ~6/495" | PLAUSIBLE (3 verified feature-grade + a few weak ones; ~6 is fair) |
| "1/495" (RESEARCH_EVIDENCE table) | TOO STRONG — at least 3 genuine cases (swiftcoder0, Optimus-9, amancollagejourney). Fix to "~3/495" or "fewer than 1%". |
| "No live competitor app leads with tree + per-item receipts" | AT RISK — swiftcoder0 is live with both. Either verify their live app truly lacks receipts-per-item, or soften to "leads with tree + receipts in the same deterministic offline core" (true: theirs is vanilla-JS w/ optional AI setup; ours is the deterministic invariant). |

## Recommended honest repositioning (for coordinator decision)

Do NOT drop the three improvements — they are still our strongest story, but
phrase rarity as "fewer than 1% of the corpus (≤6/495) show a requirement tree;
none of the top-starred repos (~11★) combine tree + exact-offset receipts +
recorded assumption ledger in one deterministic offline app."
- swiftcoder0: tree yes, receipts partial, ledger no, deterministic core partial.
- Optimus-9: graph yes, verification yes, ledger no (ScopeLens sim is different),
  depth is real — cite it as the closest technical peer, honestly.
- Our defensible unique combination: exact-offset quote verification with
  automatic demotion (invariant-enforced, tested) + decision ledger with
  explicit accept-assumption + contradiction-EDGE-driven question priority,
  all deterministic/offline/zero-dependency.

## Follow-ups (research queue)

1. ~~Open swiftcoder0's live Vercel app~~ DONE — see "Live-app evidence" below.
2. Open Optimus-9's repo/demo if public: how deep is the ledger/assumption story?
3. Re-check the top-6 starred repos (ggoswami777 ★11, hridaydedhia ★8, ...) for
   tree claims — none appeared in the scan, confirming "top-starred repos lack trees".
4. Update README.md + RESEARCH_EVIDENCE.md + R2_SUBMISSION.md wording after
   coordinator decides (I don't edit existing files per task constraints).

## Live-app evidence — swiftcoder0 (browser-verified 17 Dec 2026 ~13:30 IST)

App: https://briefready-pi-lilac.vercel.app/ (vanilla JS, zero npm deps, offline demos).
Ran their "Hospital website" offline demo through their Analyse flow. Screenshot:
`evidence/swiftcoder0_scopemap.png` (in this folder).

What they HAVE (verified in the running app):
- **ScopeMap** first-class tab: Mind Map / Dependency Tree toggle, visual node graph
  with connector edges, hierarchical groups (Project decisions 9 items · 7 open,
  Pages & screens, Suggestions & considerations), filters: Full Scope / Missing /
  Unclear / Confirmed / Awaiting Reply / Blockers / **Inferred** / Excluded.
- Per-item **Original wording** ("hospital information") with "Show in request" +
  "Copy wording" — a quote receipt per item.
- Question pack (7 questions) with per-question "Copy question" + **"Record reply"**
  and an "Awaiting Reply" status — closest thing to a ledger, but it tracks client
  replies, not accepted assumptions.
- Readiness score ("8% ready — 1 of 12 settled · 11 open").
- **Inferred (10)** items — AI-inferred requirements exist in their scope model.

What they LACK (verified or not found after interaction):
- **Per-item why-receipts**: nodes show status chips only; no reason/why panel
  opened on node click (checked Deadline + Visual style nodes).
- **Decision ledger with explicit accept-assumption**: no such control found.
- **Contradiction-edge-driven questions**: questions exist and are ranked, but no
  visible generation from conflict edges ("you said X and not-X").
- **No-invention invariant**: their "Inferred (10)" is the opposite posture —
  AI-suggested items sit in the scope tree. Our invariant (Missing ⇒ "To be
  confirmed", never invented) is a real, demoable contrast.

## Sharpest honest differentiators after this scan (for coordinator wording decision)

1. Why-receipts + decision ledger (assumption recording) — still not seen in any
   live competitor during this scan.
2. Invariant-enforced no-invention: their tree contains AI-inferred nodes; ours
   cannot contain anything the client did not say (or the user explicitly accepted).
3. Exact-offset quote verification with automatic demotion + duplicate-quote
   demotion, as tested engine invariants (42 tests).
4. Contradiction-EDGE-driven question priority (questions born from graph
   conflicts, ordered by items unblocked).

Offline operation and zero-dependency builds are NOT differentiators anymore
(swiftcoder0 also ships offline demos with zero npm deps) — consistent with our
existing "do not claim offline as novelty" stance.