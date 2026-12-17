# BriefReady — Engine Spec (v0.1)

Deterministic, browser-only analysis. No network. Input: one pasted request. Output: a `Brief`.

## 1. Contract

```ts
type Label = "confirmed" | "unclear" | "missing";

type BriefItem = {
  id: string;            // stable slug, e.g. "deliverable.landing-page"
  kind: "deliverable" | "feature" | "constraint" | "date" | "responsibility" | "decision";
  label: Label;
  title: string;         // human-readable, short
  detail: string;        // brief-ready wording; "To be confirmed" when missing
  quote?: { text: string; start: number; end: number };  // required for confirmed + unclear
  reason: string;        // why this label (why-receipt)
  vagueTerms?: string[]; // e.g. ["modern", "quickly"]
  dependsOn: string[];   // ids
  conflictsWith: string[]; // ids
  questionId?: string;   // the question that unblocks this item
};

type Question = {
  id: string;
  text: string;
  priority: number;      // = number of unresolved items it unblocks
  unblocks: string[];    // item ids
  source: "missing" | "contradiction" | "vague-term";
};

type Brief = {
  request: string;       // original, untouched
  items: BriefItem[];
  questions: Question[];
  stats: { confirmed: number; unclear: number; missing: number; coverage: number };
};
```

**Invariants (enforced in code, tested):**

1. `label === "confirmed"` ⇒ `quote` exists, `brief.request.slice(start, end) === quote.text`, and the quote contains evidence for the title (a number for a count, a noun for a deliverable).
2. `label === "unclear"` ⇒ `quote` exists and `reason` is non-empty.
3. `label === "missing"` ⇒ no quote; `detail === "To be confirmed"`.
4. No item is rendered as confirmed if its quote fails verification; it is demoted to unclear with reason `quote-not-verified`.
5. `conflictsWith` is symmetric.
6. Output is a pure function of input: same request ⇒ same brief (seeded ordering, no randomness).

## 2. Pipeline

1. **Normalise**: keep the original string; build a whitespace map so offsets point into the original.
2. **Segment**: split into sentences/clauses on `. ! ? ;` and bullets; keep offsets.
3. **Extract candidates** with a lexicon:
   - deliverable nouns: page, blog, landing page, dashboard, form, checkout...
   - counts: `\b\d+\b`, `one|two|...`, `a couple` (→ unclear)
   - dates: `by <date>`, `next week`, `ASAP` (→ vague), `\d{1,2}/\d{1,2}`
   - responsibilities: `we will provide`, `content will be ready`, `you handle`
   - constraints: `must`, `only`, `no`, `budget`, `responsive`, `mobile`
4. **Classify** each candidate:
   - has concrete value in the same clause → `confirmed`
   - mentioned but hedged (`maybe`, `probably`, `or something`, `soon`, `flexible`, `TBD`) → `unclear`
   - a decision category with no mention anywhere (deadline, content owner, acceptance criteria, page list) → `missing`
5. **Verify quotes** by exact substring search from the candidate span; reject if not found.
6. **Vague terms**: fixed list (`modern`, `simple`, `clean`, `fast`, `quickly`, `ASAP`, `user-friendly`, `scalable`, `soon`, `flexible`) → attach to items, propose a tighter replacement.
7. **Contradictions**: for each pair of items, compare polarity on the same key. `has X` vs `no X` / `without X` / `X is out of scope` → conflict edge both ways. Example fixture: "we need a blog" vs "no blog for now".
8. **Graph**: `dependsOn` from answers ("blog ⇒ needs content owner"), `conflictsWith` from step 7.
9. **Questions**: one per missing decision and one per conflict; priority = count of unblocked items; stable sort by (priority desc, category order, id).
10. **Coverage**: `confirmed / (confirmed + unclear + missing) * 100`, rounded. Labelled "brief completeness", never "project success".

### Rules from the design review (TREE_VIEW_SPEC §7)

- A count match that overlaps a date span is dropped (no `2026` from `2026-01-10`).
- `<count> <plural noun>` in a deliverable clause emits `feature.<noun>` (e.g. `3 sections` → `feature.sections`), not a deliverable.
- A deliverable noun emits `<kind>.<noun>`; a negated mention emits `<kind>.<noun>-exclusion`; the same noun is not emitted twice as deliverable and feature.
- `decision.project-goal` is suppressed when a deliverable noun matched.
- Text with no deliverable match takes the graceful path (message, at most a few items).

## 3. Test fixtures (write these first)

| # | Input | Expected |
|---|---|---|
| 1 | "Build a modern website quickly." | unclear×3 (modern, quickly, no page list); missing: pages, deadline, content owner, acceptance |
| 2 | "Landing page with 3 sections, deadline 2026-01-10, we provide copy." | confirmed: 3 sections, date, responsibility; no invented blog |
| 3 | "We need a blog. Actually no blog for now." | conflict edge between blog items; question "blog in or out?" priority 2 |
| 4 | "Budget is flexible." | unclear (budget), question asks for range |
| 5 | "" / "hello" / 10k chars of lorem | graceful: no crash, message "not a project request" |
| 6 | "ASAP" | vague term, missing deadline |
| 7 | Same request twice | identical JSON (determinism) |

## 4. Non-goals

No LLM call in the core path. No storage beyond local storage. No accounts.
