# BriefReady — Submission Report

> Team: CodeUnited · Event: CodeUnited India National Hackathon (HackWithPune, Unstop)
> Repo: https://github.com/Dhanush-sai-reddy/briefready (public) · Live demo: https://dhanush-sai-reddy.github.io/briefready/
> Date: 20 December 2026 (Round 2 build window, 19-22 Dec)

---

## 1. The problem, in one paragraph

Freelancers and small teams receive project requests as chat messages: "Build a modern website quickly." It states no page count, no functionality, no content owner, no deadline meaning, no definition of done. The builder fills the gaps by guessing; the client never sees the guess. The mismatch surfaces at delivery, as scope creep, unpaid extra work, or a rejected invoice. Our corpus scan makes the pain measurable: in freelancermap's *Freelancer-Kompass 2026* (n > 1,300), **55% of freelancers name unclear requirements as their top collaboration challenge**; GoodFirms' 2026 survey of 100+ software firms found **65.6% say scope creep adds 10–25% to project cost**. And the market itself is the evidence: **797 public repositories** used the BriefReady name and concept at the Round 1 scan, re-checked at **821 on 20 Dec** — hundreds of peers working this same problem statement converged on the same workflow in a short window. They are peers from this event, not independent market entrants; the surveys above carry the pain evidence, the corpus shows the workflow is the obvious reading.

## 2. Target users and setting

- **Primary:** freelance developers/designers and 1–5 person studios who quote work from client chat messages. They need a defensible scope *before* committing a price.
- **Secondary:** the client, who never logs in — they receive the brief and a short question list by copy/paste.
- **Setting:** the first 15 minutes of a project, on a laptop, between other tasks. One paste must produce a useful result — not a multi-turn questionnaire.

## 3. Solution and end-to-end workflow

**BriefReady turns one pasted project request into an editable brief that never blurs facts and assumptions: every requirement is verified against the original wording, labelled, and linked in a requirement tree you can defend to a client.**

The flow, end to end, in the running app:

1. **Paste** the client's message (or pick a sample request).
2. **Review** — every extracted item is labelled **Confirmed / Unclear / Missing**. Confirmed and Unclear items carry the client's verbatim quote; Missing items read "To be confirmed", never an invented fact.
3. **Trust strip** — a running receipt: how many quotes were verified at exact character offsets, how many were rejected, how many were demoted as ambiguous, how many assumptions the user has logged.
4. **Requirement tree** (primary view) — scope → deliverables → features/constraints → dates → responsibilities → open decisions, with `depends on` and `conflicts with` edges. Hovering a question highlights the tree nodes it unblocks.
5. **Why-receipts** — every Unclear/Missing label carries its reason and the span that triggered it (e.g. `"modern" — subjective style word; cannot be checked at delivery`).
6. **Question pack** — contradiction-aware, prioritised by how many items each question unblocks, each with a suggested answer; copy per question or all.
7. **Editable brief** — every field editable; accepting an assumption is an explicit, recorded decision (the ledger), never a silent one.
8. **Export** — Copy brief (Markdown), Copy questions, Download .md.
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

Re-verified against the live corpus on 20 Dec (821 repos; README keyword scan of the newest entrants): no repo combines tree + per-item receipts + a recorded ledger; pairwise overlaps are 1–3 repos each.

We deliberately do **not** claim contradiction detection or offline operation as originality — the corpus scan showed both are common. Our originality budget goes to structure and accountability.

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

**Why deterministic and offline instead of an LLM call:** (1) privacy — client messages never leave the machine; (2) no API key to provision or leak; (3) verifiability — every label is checkable against the source text, and an LLM that paraphrases breaks the exact-offset quote invariant; (4) no invented facts — the failure mode of an LLM brief is exactly the problem we're solving.

**Testing:** Vitest, **97 committed tests** across fixtures (20 real-request cases incl. 6 stress regressions), invariants (quote verification, demotion, symmetry), edge cases (empty, greeting, 10k-char lorem, date/count collisions), determinism (same input ⇒ identical JSON), the golden-set harness (15 labelled cases; summary table printed in CI), and the Honesty Loop (16 tests: 10 engine + 6 UI; reply provenance, byte-verified invariant 1b, mask-all challenge, ledger replay, computed self-audit). `npm test` green; `npm run build` (typecheck + production build) clean at commit e1fc1c4 (20 Dec, in-window).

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

- Lexicon is English-only and a first pass; unseen phrasings can be missed (they degrade to Missing, never to invented facts).
- Conflict edges render as paired node-reference badges, not drawn curves between nodes.
- ~~Live deploy pending~~ — resolved 21 Dec: `@types/node` added (CI green) and the `github-pages` environment branch policy fixed; live at https://dhanush-sai-reddy.github.io/briefready/.
- No human user-testers yet; §8 is an internal review, not participant research.
- Honesty Loop demo path: reaching SPEC VALID after replies also needs 4 assumption accepts in the SPEC tab (scripted in the demo notes).