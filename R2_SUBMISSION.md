# BriefReady — Submission Report

> Team: CodeUnited · Event: CodeUnited India National Hackathon (HackWithPune, Unstop)
> Repo: https://github.com/Dhanush-sai-reddy/briefready (public) · Live demo: https://dhanush-sai-reddy.github.io/briefready/
> Date: 20 December 2026 (Round 2 build window, 19-24 Dec per organiser schedule) · updated 22 December

**Where each R2 rubric item is verified:** core workflow runs end-to-end unsteered (30) → live demo above + §3 + the README "Judge quick-start" · technical depth & reliability (25) → §5 + 103 committed tests + green CI on the public repo · progress against the R1 plan, pivots explained (20) → §11 + `analysis/R2_BUILD_PLAN.md` · the three named improvements are substantial (15) → §4 incl. R3 delivery definitions · usability/comprehensibility (10) → §8 internal review + README quick-start.

---

## 1. The problem, in one paragraph

Freelancers and small teams receive project requests as chat messages: "Build a modern website quickly." It states no page count, no functionality, no content owner, no deadline meaning, no definition of done. The builder fills the gaps by guessing; the client never sees the guess. The mismatch surfaces at delivery, as scope creep, unpaid extra work, or a rejected invoice. Our corpus scan makes the pain measurable: in freelancermap's *Freelancer-Kompass 2026* (n > 1,300), **55% of freelancers name unclear requirements as their top collaboration challenge**; GoodFirms' 2026 survey of 100+ software firms found **65.6% say scope creep adds 10–25% to project cost**; and at larger scale, PMI's *Pulse of the Profession 2021* (n = 3,950 project professionals) ranks poor requirements gathering as the #2 cause of project failure — cited by 40% of organisations — with 34% of projects experiencing scope creep. At agency level the same pain is priced: Ignition's May 2025 survey of 273 US agency managers/executives found **57% lose $1,000–$5,000/month on unbilled work, 30% lose over $5,000/month to scope creep, and 78% rarely or sometimes charge for out-of-scope work**. (Different populations and questions — freelancers, global PM professionals, US agencies; each figure is labelled with its sample and verification status in `RESEARCH_EVIDENCE.md`, `analysis/NEW_EVIDENCE_21DEC.md`, and `analysis/RESEARCH_SWEEP_22DEC.md`.) And the market itself is the evidence: **797 public repositories** used the BriefReady name and concept at the Round 1 scan, re-checked at **821 on 20 Dec and 908 on 21 Dec** — hundreds of peers working this same problem statement converged on the same workflow in a short window. They are peers from this event, not independent market entrants; the surveys above carry the pain evidence, the corpus shows the workflow is the obvious reading.

## 2. Target users and setting

- **Primary:** freelance developers/designers and 1–5 person studios who quote work from client chat messages. They need a defensible scope *before* committing a price.
- **Secondary:** the client, who never logs in — they receive the brief and a short question list by copy/paste.
- **Setting:** the first 15 minutes of a project, on a laptop, between other tasks. One paste must produce a useful result — not a multi-turn questionnaire.

## 3. Solution and end-to-end workflow

**BriefReady turns one pasted project request into an editable brief that never blurs facts and assumptions: every requirement is verified against the original wording, labelled, and linked in a requirement tree you can defend to a client.**

The flow, end to end, in the running app:

1. **Paste** the client's message (or pick a sample request).
2. **Review** — every extracted item is labelled **Confirmed / Unclear / Missing**. Confirmed and Unclear items carry the client's verbatim quote; Missing items read "To be confirmed", never an invented fact.
3. **Trust strip** — a running receipt: how many quotes were verified at exact character offsets, how many were rejected, how many were demoted as ambiguous, how many assumptions the user has logged. Below it, a **"Did the client mention it?"** checklist states each slot in plain words — Mentioned (with the quote) / Mentioned, vaguely / Not mentioned / Assumed by you — for deliverables, pages, budget, deadline, content owner, payment, and definition of done. Clicking a row jumps to its tree node.
4. **Requirement tree** (primary view) — scope → deliverables → features/constraints → dates → responsibilities → open decisions, with `depends on` and `conflicts with` edges. Hovering a question highlights the tree nodes it unblocks.
5. **Why-receipts** — every Unclear/Missing label carries its reason and the span that triggered it (e.g. `"modern" — subjective style word; cannot be checked at delivery`).
6. **Question pack** — contradiction-aware, prioritised by how many items each question unblocks, each with a suggested answer; copy per question or all.
7. **Editable brief** — every field editable; accepting an assumption is an explicit, recorded decision (the ledger), never a silent one.
8. **Export** — Copy brief (Markdown), Copy questions, Download .md, and **Copy client answer link**: a zero-server `#client=` link (questions ride in the URL fragment; the request text in any brief is already PII-masked) where the client taps answers on their phone and copies back a numbered reply. Pasting that reply into "Import client reply" flips the matched labels to Confirmed with reply provenance, through the same answer pipeline as in-app chips.
9. **Source panel** — the client's original wording with every quoted span highlighted by label; click a tree item to pin its span, click a span to focus the item.
10. **Checklist + honest brief** — confirmed deliverables/features with checkboxes; unresolved fields sit in a visibly separate "To be confirmed" block; vague terms show their suggested replacement inline.
11. **Honesty Loop** — answer a question chip and the label flips to Confirmed with provenance "From client reply" (never a request quote); challenge any label and watch what collapses without its evidence; the self-audit prints a computed "X of Y request-backed labels collapsed; Z independent" counter.

Everything runs in the browser with **no network call** — a privacy choice: client messages stay on the user's machine.

## 4. The three named improvements

From our scan of the BriefReady corpus (821 repos at the 20 Dec re-check; 495 READMEs read in full at Round 1):

| Improvement | Corpus rarity | Where it lives in the build |
|---|---|---|
| 1. Requirement tree with depends-on / conflicts-with edges (not a flat card list) | ~4–6 of 495 (≤1.5%) show a user-visible tree/graph; ~14 use "decision graph/map" phrasing | `src/engine/graph.ts`, `src/ui/components/BriefTree.tsx` |
| 2. Why-receipts + decision ledger (every label has a reason; assumptions are recorded) | ~28 of 495 (~6%) carry a per-item quote; a durable per-item accepted-decision ledger appears in ~17 mentions (3 decision, 1 assumption) — the combination is the gap | reason field on every item; accept-assumption flow + ledger count in trust strip; Honesty Loop ledger |
| 3. Contradiction-aware question pack (questions generated from conflict edges, ordered by items unblocked) | detection exists in ~129 of 495, but rarely drives questions | `src/engine/contradictions.ts`, `src/engine/questions.ts` |

Re-verified against the live corpus on 21 Dec (908 repos; 91 created since 20 Dec, README keyword scan of the newest entrants plus targeted probes `briefready ledger`, `briefready "requirement tree"`, `briefready honesty` — all zero): no repo combines tree + per-item receipts + a recorded ledger; pairwise overlaps are 1–3 repos each. The two newest closest peers are named openly rather than buried: **Dhakshin16/briefready** ("Spec Sense" — quoted-approval register, contradiction detector, quote-verification firewall; no requirement tree) and **John-Varghese-EH/BriefReady** ("No Receipt, No Fact" — exact-offset matching with auto-downgrade, but a hybrid LLM core and no tree/ledger). Both are deployed; so is BriefReady; neither holds the combination. Full scan: `analysis/COMPETITOR_DELTA_21DEC.md`.

We deliberately do **not** claim contradiction detection or offline operation as originality — the corpus scan showed both are common. Our originality budget goes to structure and accountability.

**R3 delivery definitions (rule 21: R3 is measured against exactly these words):**

1. **Requirement tree with edges** — R2 ships the grouped tree with `depends on` / `conflicts with` as paired node-reference badges. R3: draw the conflict/dependency edges as visible connectors between nodes, and add keyboard navigation of the tree.
2. **Why-receipts + decision ledger** — R2 ships a reason + triggering span on every Unclear/Missing label and a recorded accept-assumption ledger. R3: make the ledger exportable with the brief (a "Decisions" section in the .md export) and surface it in the spec lock.
3. **Contradiction-aware question pack** — R2 ships questions generated from conflict edges, prioritised by items unblocked, with suggested answers. R3: extend conflict detection beyond polarity to value conflicts (counts, dates, amounts — the count-correction path landed 21 Dec is the first step) and let an answered conflict re-rank the pack live.

## 5. Product architecture and main technical decisions

**Deterministic pure-TypeScript engine** (`src/engine/`, no DOM, no network):

- `normalize.ts` — whitespace/smart-quote folding with an offset map back to the original string (NFC fold, curly quotes, em/en-dash folding).
- `segment.ts` — sentence/clause segmentation keeping original-string offsets.
- `extract.ts` + `lexicon.json` — lexicon-driven candidate extraction: deliverable nouns, counts, dates, responsibilities, constraints. Rules are data, not code, so they can be reviewed and extended without touching logic.
- `verify.ts` — the core invariant: a Confirmed item **must** have a verbatim quote matching the original at the recorded offsets; anything that fails is demoted to Unclear with reason `quote-not-verified`. Ambiguous multi-match quotes are demoted (case-insensitive duplicate-quote detection).
- `contradictions.ts` — polarity comparison on the same key ("we need a blog" vs "no blog for now") → symmetric conflict edges.
- `graph.ts` — depends-on and conflicts-with edges; dangling edges filtered.
- `questions.ts` — one question per missing decision and per conflict; priority = number of unblocked items; stable sort (priority desc, category order, id).
- `coverage.ts` — brief completeness = confirmed / total, labelled "brief completeness", never "project success".
- `analyze()` never throws; same request ⇒ byte-identical brief (determinism test).

**Frontend:** Vite + React 19 + TypeScript + Tailwind CSS v4, single page, no router, no backend. State in a reducer persisted to one localStorage key; Clear wipes it.

**Why deterministic and offline instead of an LLM call:** (1) privacy — client messages never leave the machine; (2) no API key to provision or leak; (3) verifiability — every label is checkable against the source text, and an LLM that paraphrases breaks the exact-offset quote invariant; (4) no invented facts — the failure mode of an LLM brief is exactly the problem we're solving, and the hallucination rate is measured, not theoretical: GPT-4 fabricates ≥58% of specialised legal-citation queries (Dahl et al., *Journal of Legal Analysis* 2024, up to 5,000 queries per dataset), and even purpose-built AI research tools hallucinate on 17–33% of responses (Magesh et al., *Journal of Empirical Legal Studies* 2025, preregistered). A deterministic engine makes invented facts structurally impossible — the guarantee is architectural, not a prompt.

**Testing:** Vitest, **156 committed tests** across fixtures (22 real-request cases incl. 6 stress regressions + a count-correction regression), invariants (quote verification, demotion, symmetry), edge cases (empty, greeting, 10k-char lorem, date/count collisions, count self-corrections "5 pages. Actually 3 pages."), determinism (same input ⇒ identical JSON), the golden-set harness (15 labelled cases; summary table printed in CI: recall 100%, labels 97%, quotes 100%), and the Honesty Loop (16 tests: 10 engine + 6 UI; reply provenance, byte-verified invariant 1b, mask-all challenge, ledger replay, computed self-audit). `npm test` green; `npm run build` (typecheck + production build) clean at commit 4251585 (22 Dec, in-window); CI green on the public repo.

**Contracts discipline (borrowed subpart):** inspired by Anthropic's Rattle language (github.com/anthropics/rattle, released 17 Dec — a Rust-like dependently-typed language whose functions carry `requires`/`ensures` contracts), our engine invariants are written as explicit requires/ensures contracts in `docs/CONTRACTS.md` with stated assumptions, enforced by the test suite (not mechanised proofs — we claim none), and the repo ships an Agent Skills-format skill (`skills/briefready-engine/SKILL.md`, same format as Rattle's own agent skills) so future agents work against the invariants rather than around them. We do not use Rattle itself (a 4–6 hour bootstrap research toolchain); we borrow its contract-and-assumptions style, which is the part that fits a deterministic quote-verification engine.

**Strictness layer (committed):** the spec validator (`specs/*.json` per project type + `src/engine/spec.ts` + SPEC tab) checks a completed brief for undefined required fields before locking it; the machine-verifiable lock exports only when valid. Shipped in the disclosed pre-window prototype and wired in-window; the core workflow never depends on it.

**Honesty Loop (in-window, commits ea75385 + e1fc1c4):** `src/engine/honesty.ts` — `answerQuestion` (chip-only; reply evidence byte-verified, invariant 1b), `challengeLabel` (two paths: request-backed masks ALL quote spans and re-runs analysis; reply-backed removes the ledger entry and replays remaining answers), `runSelfAudit` (computed counter, never pre-printed). UI: answer chips, answer transcript, provenance chips ("Quoted in request" / "From client reply"), Challenge/Restore preview that never mutates the live brief, self-audit panel.

## 6. APIs, AI models, datasets, libraries, templates, external services

- **Runtime APIs / AI models / external services: none.** The product makes no network call; the only input is the text the user pastes.
- **Datasets: none external.** The rule lexicon (`lexicon.json`) and spec schemas (`specs/*.json`) are authored by this team and shipped as versioned JSON in the repo.
- **npm libraries (exact, from package.json):**
  - Runtime: `react` ^19.1.0, `react-dom` ^19.1.0 (MIT)
  - Build/test: `vite` ^7.0.0 (MIT), `@vitejs/plugin-react` ^5.0.0 (MIT), `typescript` ^5.8.0 (Apache-2.0), `vitest` ^3.2.0 (MIT), `tailwindcss` ^4.1.0 + `@tailwindcss/vite` ^4.1.0 (MIT), `@types/react`, `@types/react-dom` (MIT)
- **Templates/boilerplate:** the Vite + React starter was used as scaffolding (disclosed per rules).
- **AI assistance (disclosed per rules):** AI agents were used for research summarisation, corpus analysis, drafting and pair-programming during the build window. All product code is original work committed during the build window; commit history is honest and undated-backdated.

## 7. Evidence of user testing / structured feedback

**Status: human participants still PENDING; internal structured review completed 20 Dec (§8).** Round 2 asks for evidence "where reasonably available"; no participant results are claimed and none are fabricated. The builder + AI assistant ran the kit's five tasks against the live production build as a structured internal review; observations are in §8 and labelled as such.

- Protocol: `USER_TESTING.md` (script, per-tester record sheet, minimum bar: 3 testers complete Task 1 unaided).
- Kit: `USER_TESTING_KIT.md` (5 timed tasks, observation sheet, Likert + open questions, consent note, results template) — ready to run the moment the deploy URL is live.
- What we *can* state truthfully at submission time: the team heuristic usability review in §8 (clearly labelled as internal review, not user testing).

## 8. Team heuristic usability review (internal review — NOT user testing)

Run 20 Dec against the local production build (`vite build` + static server), recorder = builder + AI assistant. **Internal structured review, NOT user testing; no participant quotes or scores are invented.**

| Kit task | Result observed |
|---|---|
| T1 first paste ("Build a modern website quickly.") | Tree renders with Confirmed/Unclear/Missing chips, a why-receipt on every node, vague-term flags with suggested replacements. Reachable in one paste. |
| T2 bakery sample | Budget ($2,000), relative deadline ("before Christmas" → Unclear), "maybe online ordering" (Unclear) and the Stripe payment detail all surface; SPEC chip reads INVALID (6 undefined) — honest. |
| T3 trace an Unclear label | Why-receipt + quote span visible on the node; the reason explains the gap. |
| T4 hover a question | 5 question cards; hovering highlights the tree nodes the question unblocks. |
| T5 decide/edit/export | "Accept as confirmed" flips a node and the ledger count moves 0→1; 7 copy buttons + 1 download present; copy works from a real browser session (headless clipboard permission noted as an environment limit, not a product bug). |
| Honesty Loop pass (beyond the kit) | Answer chip → transcript row + "From client reply" provenance chip; Challenge shows a "Depends on this quote" preview with the struck quote + Restore; self-audit computes "8 of 8 request-backed labels collapsed without their quote; 0 independent" — matches the engine tests. |

Friction noted: (1) the self-audit headline sits close to the trust strip and is easy to miss; (2) driving SPEC to VALID after replies still needs 4 assumption accepts in the SPEC tab (scripted as a demo step, not a bug); (3) no human tester yet — Likert scores remain pending by design.

## 9. Contribution statement

<!-- Rules 14/17: truthful names only. Placeholders must be replaced by the team before submission. -->

| Member | Role | Contribution |
|---|---|---|
| Dhanush Sai Reddy D | Team lead — research, design + build | Problem definition, corpus scan + evidence, engine architecture, UI implementation, deployment (name per the Round 1 roles table; confirm before final submission) |
| AI agents (disclosed per rule 7) | Research aid + pair programmer | Research summarisation, corpus analysis, drafting, pair-programming (including porting a peer session's verified Honesty Loop patch and re-testing it here); all product code is original team work from the build window |

## 10. Known limitations (stated honestly)

- Lexicon is English-only and a first pass; unseen phrasings can be missed (they degrade to Missing, never to invented facts). Hinglish/Tanglish chat ingestion, WhatsApp-export parsing, scope-drift diffing, and drawn graph edges are scoped into Round 3 (§4) — rival builds ship some of these today; we name them openly rather than claim them.
- Conflict edges render as paired node-reference badges, not drawn curves between nodes.
- Live deploy: resolved 21 Dec — `@types/node` added (the CI failure was a missing type dependency, not a product bug) and the `github-pages` environment branch policy corrected; live at https://dhanush-sai-reddy.github.io/briefready/ with CI green.
- No human user-testers yet; §8 is an internal review, not participant research. The kit (`USER_TESTING_KIT.md`) is ready to run the moment testers are available.
- Honesty Loop demo path: reaching SPEC VALID after replies also needs 4 assumption accepts in the SPEC tab (scripted in the demo notes).
- Value conflicts beyond counts (e.g. two different dates) are not yet detected as conflicts; the count-correction path (§11) is the first step, with the rest scoped into R3.

## 11. Changes from the original proposal (R1 → R2, with reasons)

The R1 plan (`ROUND1_PLAN.md`, `analysis/R2_BUILD_PLAN.md`) named three improvements; all three shipped and remain the spine. Everything else below is a disclosed deviation:

1. **Added in-window (all committed during the build window, none pre-dated):** source panel with highlighted quote spans · deliverables checklist + a visibly separate "To be confirmed" block · inline vague-term suggested replacements · the SPEC validator tab (the strictness layer of improvement #2 — a completed brief is checked against a per-project-type schema before locking) · the **Honesty Loop** (gated addition accepted 17 Dec in the build plan: answer chips with byte-verified reply provenance, challenge/restore preview, computed self-audit) · count self-corrections ("5 pages. Actually 3 pages." — found by adversarial probing on 21 Dec, demotes the stale value instead of dropping the correction).
2. **Deferred, with reason:** PII masking (the plan's scope order put it last; every earlier item had to be green first) · version/scope diff and a shareable client link (both need a backend — out of scope per the R1 proposal's own constraints) · drawn conflict-edge curves (R3, per §4).
3. **Evidence posture tightened, not loosened:** the corpus scan grew 797 → 821 repos; the rarity wording was corrected down to the measured numbers after a manual rescan of all 495 READMEs (user-visible tree ≤1.5%, per-item receipts ~6%, ledgers ~4.5%, tree ∩ receipts ∩ ledger = 0). The R1 document's "~8–10 of 495" tree figure was an overcount; §4 now prints the measured ≤1.5% with the closest peers named.
4. **No headline substitution:** nothing replaced a named improvement; the spec validator and Honesty Loop are strictness/accountability layers on top of #2, as the build plan always intended.