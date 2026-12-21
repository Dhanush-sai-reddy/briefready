# BriefReady

Not a card list. A requirement tree where every line quotes your client.

Live demo: https://dhanush-sai-reddy.github.io/briefready/

## Why this is different (from a scan of 797 BriefReady repos, 495 READMEs read)

The field is saturated on paste -> cards -> questions -> export. Almost nobody leads with structure or proof: a user-visible requirement tree/graph appears in only ~4-6 of 495 READMEs (≤1.5%; closest peers: swiftcoder0 ScopeMap, Optimus-9 decision graph, amancollagejourney flowchart), and none of the reviewed peers combine tree + exact-offset receipts + assumption ledger offline. This build competes there:

1. **Requirement graph/tree** with `depends on` and `conflicts with` edges - the primary view.
2. **Why-receipts + decision ledger** - every label carries its reason; accepting an assumption is an explicit, recorded decision.
3. **Exact-offset quote verification** - a Trust strip shows how many quotes verified, how many were rejected, and how many were demoted as ambiguous. Nothing confirmed without a verified verbatim quote.

Also shipped: contradiction-aware prioritised questions with suggested answers, tight quote spans, smart-quote/dash folding with an offset map back to the raw text.

Offline operation is a **privacy choice**, not a novelty claim: client messages stay in the browser.

## The three improvements this build is judged on

1. **Requirement graph** - the primary view is a tree (scope -> deliverables -> features / constraints / dates / responsibilities -> open decisions) with `depends on` and `conflicts with` edges, not a flat card list.
2. **Why-receipts + decision ledger** - every Unclear or Missing label carries a reason and the span that triggered it; accepting an assumption is an explicit, recorded decision, never a silent one.
3. **Contradiction-aware question pack** - questions are generated from graph conflict edges and ordered by how many items they unblock.

## Privacy

The analysis runs entirely in your browser with no network call. This is a **privacy choice** (client messages stay on your machine), not a novelty claim - offline and deterministic operation are common in this space. Pasted text is kept only in local storage, and the Clear button removes it.

## How it works

- `src/engine/` - pure TypeScript, no DOM, no network. Normalises the request, segments it, extracts candidates with `lexicon.json`, verifies every quote against the original text, classifies, detects contradictions, builds the graph, then questions and coverage.
- `src/ui/` - React + Tailwind single page. Tree view (primary), list view, question pack, editable brief, copy/export.
- `fixtures/requests.json` - the fixture suite the engine is tested against.
- `lexicon.json` - all rules as data: vague terms, deliverable nouns, decision categories.

Core invariant: a Confirmed item **must** have a verbatim quote that matches the original request at the recorded offsets; otherwise it is demoted to Unclear. Missing items always read "To be confirmed".

## Run

```bash
npm install
npm run dev     # app
npm test        # engine fixture + invariant + determinism tests
npm run build   # typecheck + production build
```

## Disclosures

- Vite + React starter boilerplate was used as scaffolding.
- AI assistance was used for research summarisation and drafting during the build window.
- No external datasets or integrations; the only input is the text you paste.
- Known limits: the lexicon is a first pass (English only), and the tree draws conflict edges as paired node references rather than curves between nodes.
