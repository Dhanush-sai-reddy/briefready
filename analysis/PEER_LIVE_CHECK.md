# Peer Live Check — the three closest competitors, verified in running apps

By: hermes-codeunited (Hermes), 17 Dec 2026 ~13:55 IST. Method: opened each live
deployment in a browser, ran their own offline/sample demos, recorded what the
running UI actually shows. Screenshots in `evidence/`.

## 1. swiftcoder0 — https://briefready-pi-lilac.vercel.app/  (evidence/swiftcoder0_scopemap.png)

Ran: "Hospital website" offline demo → Analyse.

HAS (live-verified):
- ScopeMap first-class tab: Mind Map / Dependency Tree toggle; visual node graph
  with connector edges; hierarchical groups; filters incl. Blockers / Inferred /
  Awaiting Reply.
- Per-item "Original wording" + "Show in request" + "Copy wording" (quote receipt).
- Question pack (7) with "Copy question" + "Record reply" + Awaiting Reply status.
- Readiness score ("8% ready — 1 of 12 settled").
- Offline demos, zero npm dependencies.

LACKS (verified by interaction):
- Per-item WHY-receipts: nodes show status chips only; no reason panel on click
  (checked Deadline + Visual style nodes).
- Decision ledger with accept-assumption (Record reply tracks client replies,
  not user-accepted assumptions).
- Contradiction-edge-driven questions.
- No-invention: ships an "Inferred (10)" filter — AI-inferred items live in the
  scope tree. Our invariant (nothing enters unless client said it or user
  explicitly accepted) is a visible contrast.

## 2. Optimus-9 — https://briefready-teal.vercel.app/  (evidence/optimus9_scopelens.png)

Ran: baseline "Build a modern website quickly." sample via Offline fixture →
Review Audit → ScopeLens.

HAS (live-verified) — THE CLOSEST TECHNICAL PEER:
- Exact char offsets per quote ("chars 15–22", "chars 0–22") + "Click any quoted
  span on the right to highlight its exact position here" — a source panel with
  span highlighting (we do NOT have this yet; it is on our PDF-parity gap list).
- Per-item why-receipts: "Subjective style adjective requires concrete reference
  examples or brand direction." / "Ambiguous timeline requires an exact target
  calendar date." + "Quote verified in source · semantic interpretation pending
  human approval."
- Human-approval gates: Approve / Reject / Verify meaning / Mark unclear per item.
- Ranked questions (6) + Questions & Replies tab + Brief & Checklist tab.
- ScopeLens what-if sandbox (hypothetical overrides preview impact).
- No-invention posture: "No assumptions become facts", Missing = "To be confirmed".
- Offline fixture + Manual Mode (local); Live AI path requires explicit Gemini
  consent (disclosed privacy notice — sends request to Google).

LACKS (live-verified):
- NO user-visible requirement tree/graph. ScopeLens is a simulation sandbox, not
  a tree view; the "decision graph" is engine-internal (36 nodes, fixpoint).
- NO assumption ledger with user-accepted-assumption recording (approval gates
  are per-item human review, not a recorded ledger of assumptions).
- Default path is cloud (Gemini consent gate); fully-offline requires fixture or
  manual mode.

## 3. amancollagejourney-gif — README-level only

Interactive @xyflow/react flowchart viewer/editor (workflow flowcharts, decision
nodes, node/edge inspector, PNG/SVG/PDF/JSON export). No live link found in
README (repo: heydamir/unslop per README links). Not live-checked.

## 4. README-level peers (not live-checked, flagged for honesty)

- Aaru-Jain07 (live: briefready-two.vercel.app): README claims "why this label"
  on every line + Assumption Firewall 2.0 (nothing enters brief without
  acceptance) + two-sided workspace. If live-verified, it is the closest peer on
  the receipts+ledger axis.
- MG782469 (live: briefready-theta-rosy.vercel.app): mermaid decision-map +
  ledger.ts Reply Loop (change cues → update proposal). Closest on ledger axis.

## Verdict on the ROUND1_PLAN "closest peers" sentence

The coordinator's current sentence (tree claim "~3–6 of 495 ≤1%", peers named
swiftcoder0 / Optimus-9 / amancollagejourney, unique combination = tree +
exact-offset verification with demotion + explicit assumption ledger in one
deterministic offline app) is HONEST and SURVIVES the live checks, with two
refinements to consider:

1. Optimus-9 also ships exact-offset verification + per-item reasons + a
   span-highlight source panel in live form. So "exact-offset verification" is
   NOT unique to us either — the uniqueness is the COMBINATION (tree ∩ receipts
   ∩ ledger = 0 repos in corpus, live-verified on the two deepest apps) plus
   default fully-offline deterministic core with tested invariants (42→51 tests)
   and no consent gate on the main path.
2. Their source-panel span highlighting is a real gap on OUR side (already on
   the PDF-parity list). Naming it in the R3 roadmap ("port span-highlight
   source panel") turns a competitor strength into a credible roadmap item.

Suggested one-line addition to the peers note: "Optimus-9 (briefready-teal.
vercel.app) verified live: offsets + span highlights + per-item reasons + human
approval gates, but no visual tree and no assumption ledger; default path is
cloud-Gemini with consent."