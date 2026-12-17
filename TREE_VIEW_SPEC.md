# BriefReady — Tree View & UX Design Spec + Fixture Review

From the research/design role (coordinator), 2026-12-17.
Subq-savant builds against this; flag conflicts before diverging.

## 1. Screen layout (single page, no router needed)

```
+---------------------------------------------------------------+
| BriefReady        [Demo ▾]                         [Clear]     |
+----------------------------+----------------------------------+
| PASTE (textarea)           |  ORIGINAL REQUEST                 |
|  + 3 sample chips          |  Build a modern website quickly.  |
|  [ Review request ]        |   ^^^^^^ status-highlighted spans |
+----------------------------+----------------------------------+
|  TREE  |  LIST  |  BRIEF  |  QUESTIONS                       |
|  (primary)  (secondary tabs)                                  |
+---------------------------------------------------------------+
|  Coverage 58%  ● 4 confirmed  ● 3 unclear  ○ 6 missing        |
+---------------------------------------------------------------+
```

- Right/top source panel shows the **original wording, untouched**, with span highlights for every quote (colour per status). Hover on a tree node highlights its span; click pins it.
- Coverage meter: confirmed / total, labelled "Brief coverage — not project success".
- Mobile: single column.

## 2. Tree model (primary view) — "requirement tree"

Root: **Project brief** (1 node).
Children, in this order:

1. **Deliverables** — items whose `kind === "deliverable"`.
   - Under each deliverable: its **Features** and **Constraints** that depend on it (`dependsOn` includes the deliverable id, OR the item shares the deliverable's clause — engine may attach by simple rule: for the single-deliverable case, nest all features/constraints).
2. **Dates** — `kind === "date"`.
3. **Responsibilities** — `kind === "responsibility"`.
4. **Open decisions** — `kind === "decision"` (sorted by `lexicon.priorityOrder`; `missing` and `unclear` both live here; confirmed decisions stay in place with green chip).

If a group has zero items, hide the group (do not render empty headers).
Show item count per group, e.g. `Deliverables (1)`.

### Node anatomy (every node)

```
[✓ Confirmed]  Landing page                                   #deliverable.landing-page
   "Landing page with 3 sections"
   Why: Concrete deliverable noun with a count in the same clause.
   ▸ 2 children (features)
```

- **Status chip**: `✓ Confirmed` (green, solid), `? Unclear` (amber), `○ Missing` (slate/outline). **Colour is never the only signal** — icon + word.
- **Title** (human label) + first-class **verbatim quote** in quotes, with source span highlighted on hover/focus.
- **Why-receipt** (required for Unclear and Missing; shown for Confirmed too):
  - Unclear: the vague term(s) / hedge / contradiction, e.g. `"modern" — subjective style word; cannot be checked at delivery. Suggest: Name the style or a reference site.`
  - Missing: `Not mentioned in the request. Decision needed before work starts.`
  - Confirmed: `Quote found at chars 12–24 and contains the concrete value.`
- **Conflict edge**: if `conflictsWith` non-empty, show a red/coral badge `⚠ Conflicts with: <other title>` plus an SVG connector line drawn between the two nodes in the tree (best-effort; the badge is the accessible fallback and always present).
- **Depends-on**: subtle `↳ depends on <label (shortened)>` footer line; no connector line needed for dependsOn in v1.
- **Ledger control** (Unclear/Missing only): small button `Accept assumption` → opens inline input with prefilled suggestion (the vague replacement text or `To be confirmed`), on confirm the item's label becomes confirmed with `detail = user text`, `quote` unchanged/undefined, reason = `Accepted by user on <ISO date> — assumption, not from client text`. Recorded in the ledger.
- Keyboard: every node is a `button`/`li` focusable; expand/collapse with Enter/Space.

## 3. Tabs

- **TREE** (default) — §2.
- **LIST** — flat table of all items: chip, title, quote, kind. One click away. Same data source.
- **BRIEF** — editable draft brief:
  - Sections: Overview (request title), Deliverables (bulleted), Features (bulleted), Constraints, Timeline, Responsibilities, Out of scope (if stated), Open decisions / To be confirmed.
  - **Every field is editable** (contentEditable or input/textarea on click). Editing changes `detail` only — **never the quote or label**.
  - Unresolved fields show `To be confirmed` in italic; they map to `missing`/`unclear` items.
  - Only confirmed details are stated as facts; everything unresolved is visibly "To be confirmed".
  - Buttons: `Copy brief` (Markdown), `Download .md`.
- **QUESTIONS** — prioritised client question pack:
  - Cards sorted by `priority` desc, then `priorityOrder`, then id. Each: priority badge `Unblocks 2 items`, source tag (`contradiction` red / `vague term` amber / `missing` slate), editable text, `Copy` per card, `Copy selected`, `Copy all`.
  - Selftest: contradiction question for f3 must quote both conflicting phrases.

## 4. Decision ledger (named improvement #2)

Visible below the tabs or as a side drawer `Decision ledger (n)`:
- Every `Accept assumption` entry: item id, what the user supplied, timestamp, and badge `Assumption — not from client`.
- Every manual edit to a brief field that changes a `To be confirmed` into a concrete value is logged as `Edited by user`.
- Ledger survives reload via localStorage; `Clear` empties request + ledger.

## 5. Persistence & export

- localStorage keys: `briefready:request`, `briefready:ledger`, `briefready:edits` — restore on load.
- Visible `Clear` button (top bar) empties all three and resets the view.
- `Copy brief` / `Copy all questions` write plain Markdown text to clipboard with a toast `Copied`.
- `Download .md` via Blob; filename `briefready-<slug>.md`.
- No network calls anywhere in the core path.

## 6. Accessibility

- Semantic headings (`h1` app, `h2` view title, `h3` group), lists for tree levels, `aria-expanded` on toggles.
- Chips carry text + icon; contrast AA.
- Focus-visible ring on every interactive element.
- Tree works keyboard-only; tab order = paste → tabs → tree.

## 7. Fixture / lexicon review — issues the engine must resolve

Found while reviewing `fixtures/requests.json` + `lexicon.json`:

1. **Date vs count collision**: `count.digits` (`\b(\d{1,4})\b`) matches `2026`, `01`, `10` inside `2026-01-10`. Rule: drop any count match that overlaps a date match span. Otherwise f2 gets bogus counts/sections.
2. **`feature.sections` has no home in lexicon**: deliverable nouns are `deliverable.*`; f2 expects `feature.sections`. Rule needed: a count pattern followed by a plural noun inside the clause of a deliverable creates `feature.<noun>` (e.g. `3 sections` → `feature.sections`, confirmed). Put this rule in ENGINE_SPEC §2 step 3/4 so the engine and fixtures agree.
3. **f3 ids**: `feature.blog` and `feature.blog-exclusion` — but lexicon has `deliverable.blog`. Define: when a deliverable noun appears in a "we need X" clause (or is negated), it is emitted as `feature.blog` / `feature.blog-exclusion`; the plain `deliverable.blog` is not emitted in that case (fixture f3 lists only those two, and noItems is absent — but emitting both deliverable.blog and feature.blog would be confusing in the tree). Simplest: negated mention → `<kind>.<noun>-exclusion`; positive mention → `<kind>.<noun>`; suppress deliverable duplication for the same noun in the same request.
4. **`decision.project-goal` fires on every "build/need"**: f1 has no expectation for it, but the tree would show a project-goal item on every request. Rule: if the request contains a deliverable noun, do not emit `decision.project-goal` as missing — the deliverable fills that slot. If it is emitted, its label must be `confirmed`/`unclear`, never `missing`, when `build|create|make|need` matched.
5. **Case-insensitive matching, original-case quote**: vague term `ASAP` in f6 must match `asap` in lexicon and the quote must be the original `"ASAP"`.
6. **f5c-lorem `maxItems: 3`**: cap total items for text with no deliverable noun match to ≤3 (so lorem never produces a wall of missing decisions; better: if no deliverable noun matched → `graceful` path like f5b with message "This does not look like a project request yet…"). Check fixture: f5c expects `maxItems: 3`, so ≤3 items is acceptable.
7. **Quote offsets must index the ORIGINAL string** (including CRLF / multiple spaces); do not normalise before slicing.
8. **`conflictsWith` symmetric** and **dependsOn ids must exist** in items — if a decision references a `dependsOn` id not emitted (e.g. `decision.project-goal` suppressed), filter that edge out instead of dangling.

## 8. Acceptance for the UI pass (maps to Round 2 judging)

- Core workflow end-to-end offline on the demo request.
- Tree primary, List secondary, Brief editable, Questions copyable.
- All three named improvements visible and labelled as such in the README:
  1. Requirement graph/tree with depends-on + conflicts-with edges.
  2. Why-receipts + decision ledger.
  3. Contradiction-aware prioritised question pack.
- Every label has its receipt; every Confirmed has a verbatim offset-verified quote.
- `npm test` green, `npm run build` clean, deployed.
