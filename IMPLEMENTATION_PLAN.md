# BriefReady — Implementation Plan

Stack (locked): Vite + React + TypeScript + Tailwind, static deploy.
Engine is pure TS: zero DOM, zero network, deterministic.
Primary view: requirement tree. Flat card list is a secondary tab.
Samples: "modern website quickly", fixture #2 (concrete), fixture #3 (contradiction).

## File layout

```
src/
  engine/
    types.ts          // Brief, BriefItem, Question, Label, Evidence
    normalize.ts      // whitespace map so offsets point into the original text
    segment.ts        // sentence/clause splitting with offsets
    lexicon.ts        // loads /lexicon.json, typed accessors
    extract.ts        // candidates: deliverables, counts, dates, responsibilities, constraints
    verify.ts         // exact-quote verification (substring + offsets)
    classify.ts       // confirmed | unclear | missing, with why-receipts
    vague.ts          // vague-term flags + replacements
    contradictions.ts // polarity comparison -> conflict pairs
    graph.ts          // nodes + depends-on / conflicts-with edges
    questions.ts      // question generation + priority sort
    coverage.ts       // completeness percentage
    analyze.ts        // facade: analyze(request: string): Brief
    index.ts          // public exports
    __tests__/
      fixtures.test.ts   // runs fixtures/requests.json
      invariants.test.ts // the 6 invariants from ENGINE_SPEC
      determinism.test.ts
  ui/
    App.tsx
    components/
      PasteInput.tsx
      SamplePicker.tsx
      BriefTree.tsx       // primary view, conflict edges drawn
      TreeNode.tsx        // status chip + quote + why-receipt
      FlatList.tsx        // secondary tab
      QuestionPack.tsx
      EditableBrief.tsx
      ExportBar.tsx       // copy brief / copy questions / download md
    state/briefStore.ts   // useReducer; local edits, accepted assumptions
    styles.css
  main.tsx
fixtures/
  requests.json
lexicon.json
```

## Ordered tasks

### T1. Scaffold
- `npm create vite@latest . -- --template react-ts`, add Tailwind, Vitest.
- Acceptance: `npm run dev` renders a placeholder; `npm test` runs 0 tests without error.

### T2. Types + normalize + segment
- Files: `types.ts`, `normalize.ts`, `segment.ts`.
- Acceptance: unit tests - offsets of every segment slice back to the identical substring of the original; multi-sentence, bullets and CRLF all covered.

### T3. Lexicon loader
- Files: `lexicon.ts`. Validate shape at load; fail loudly on a bad regex.
- Acceptance: every `patterns` regex compiles; ids unique; typed accessors return the same data as the JSON.

### T4. Extraction
- Files: `extract.ts`.
- Acceptance: on fixture f1 finds `deliverable.website`; f2 finds landing page, "3 sections", `2026-01-10`, "we provide copy"; f3 finds blog and its negation; f6 finds nothing concrete. Every candidate carries offsets.

### T5. Quote verification
- Files: `verify.ts`.
- Acceptance: `request.slice(start,end) === quote` for every verified candidate; a tampered quote fails; verification is case-sensitive on the original text.

### T6. Classification + why-receipts
- Files: `classify.ts`.
- Acceptance: fixture expectations in `requests.json` for items pass (f1-f6); every unclear item has a non-empty reason; every missing item has `detail === "To be confirmed"`; a confirmed item whose quote fails verification is demoted to unclear with reason `quote-not-verified` (invariant test).

### T7. Vague terms
- Files: `vague.ts`.
- Acceptance: f1 flags modern + quickly; f4 flags flexible; f6 flags ASAP; f2 flags none; each flag carries its replacement text.

### T8. Contradictions
- Files: `contradictions.ts`.
- Acceptance: f3 yields a symmetric pair between `feature.blog` and `feature.blog-exclusion`; no false conflict on f1/f2.

### T9. Graph
- Files: `graph.ts`.
- Acceptance: f3 has both edges; every `dependsOn` id exists; no self-loops; edges are deduplicated and symmetric where required.

### T10. Questions + coverage
- Files: `questions.ts`, `coverage.ts`.
- Acceptance: f3 has a contradiction question unblocking 2 items; f1 has at least one vague-term and one missing question; questions are stably sorted by priority; coverage = confirmed/(c+u+m) rounded; identical input gives identical order.

### T11. Facade + fixture runner
- Files: `analyze.ts`, `__tests__/fixtures.test.ts`.
- Acceptance: all fixtures in `requests.json` pass, including graceful cases (empty, "hello", lorem) and determinism (f7 runs twice, deep-equals).

### T12. UI: paste + samples
- Files: `App.tsx`, `PasteInput.tsx`, `SamplePicker.tsx`.
- Acceptance: paste -> analyze on submit; the three samples load; empty input shows the fixture f5a message.

### T13. UI: tree (primary)
- Files: `BriefTree.tsx`, `TreeNode.tsx`.
- Acceptance: nodes render as scope -> deliverable -> feature/constraint/date/responsibility -> decision; each node shows a status chip, verbatim quote in context, why-receipt; conflict edges are visible between nodes (SVG line or paired badge); keyboard navigable.

### T14. UI: flat list + questions + editable brief
- Files: `FlatList.tsx`, `QuestionPack.tsx`, `EditableBrief.tsx`.
- Acceptance: the tab shows the same items; every question has a copy button; every brief field is editable; editing a field never changes its evidence quote; accepting an assumption moves the item to confirmed AND records it in the decision ledger.

### T15. Export + persistence
- Files: `ExportBar.tsx`, `briefStore.ts`.
- Acceptance: copy brief, copy questions, download markdown; state survives reload via localStorage; a visible "clear" button empties it.

### T16. QA pass
- Acceptance: `npm run build` clean; all tests green; keyboard-only run of the whole flow; contrast check on chips; README with setup, architecture, disclosures (Vite template boilerplate, AI assistance) and known limitations.

## Definition of done (Round 2)

- One pasted request runs end to end offline.
- Every confirmed item has a verified verbatim quote.
- Tree renders with depends-on and conflicts-with edges.
- Edit, accept-assumption, copy and export all work.
- Fixture suite green; deployed link + public repo.
