# Decision Model Audit — the 10 decision categories

Coordinator, 2026-12-17. Source: `lexicon.json` (`decisionCategories`, `priorityOrder`), `ENGINE_SPEC.md`, `analysis/ENGINE_PROBE.md`.

## 1. What the model is for

Before a fixed-price quote can be sent, a request has to settle a small set of **decisions**. BriefReady's model is the checklist of decisions that are usually missing from a client message. A decision is a good category if:

1. **Answerable by the client** (the builder cannot settle it alone without assuming).
2. **Changes price, timeline or accept/reject** — otherwise it is small talk.
3. **Mutually exclusive at the item level** — one answer should map to one category, no double-counting in coverage or priorities.
4. **Non-inventing** — absence of a mention means "missing", never a guessed default.

## 2. The 10 categories as specified

| # (priority) | id | Label | Depends on | Question | Verdict |
|---|---|---|---|---|---|
| 1 | `decision.deadline` | Timeline | project-goal | Delivery date, fixed or target? | Keep |
| 2 | `decision.acceptance` | Definition of done | pages, features | How decide the work is done? | Keep — highest value in practice |
| 3 | `decision.pages` | Deliverables and page count | project-goal | Which pages/screens, how many? | **Rename** to "Page/screen count"; "Deliverables" duplicates project-goal & deliverable items |
| 4 | `decision.content-owner` | Content and assets ownership | pages | Who provides content/images, by when? | Keep |
| 5 | `decision.budget` | Budget | project-goal | Budget range/ceiling, fixed or hourly? | Keep — but should be low-frequency in priority when a price is already stated (covered suppression) |
| 6 | `decision.features` | Key features | project-goal, pages | Which features in v1, which later? | Keep, but must not fire when a concrete feature is already named (covered suppression rules incomplete — see PROBE P1) |
| 7 | `decision.project-goal` | Project type and goal | — | Project type and the one goal? | **Split/Suppress** — two questions in one. Should be auto-covered when a deliverable noun is present ("website for a bakery" answers it); only missing if no deliverable found |
| 8 | `decision.look-and-feel` | Look and feel | pages | Style / reference site? | Keep; fires only if a vague style word present or no style at all |
| 9 | `decision.tech` | Domain, hosting and tech | project-goal | Domain/hosting/required tech? | Keep; nearly always missing for brochure sites and low impact — should be last and optional |
| 10 | `decision.payment` | Payment setup | features | Does money change hands on the site, and via which provider? | Keep; **conditional** — should be suppressed/answered for non-commerce requests (e.g. "contact form only") or marked confirmed when "Payment via Stripe" appears |

## 3. Findings

### Complete?
Yes for a small-project scoping boundary. No category exists for: legal/privacy (GDPR, cookie consent), accessibility requirements, language/localisation, SEO, maintenance/handover. **Recommendation: do NOT add them in v1** — they are usually optional and adding them makes every request look 30% missing. Document as "known limitations / roadmap" instead.

### Non-overlapping?
Two real overlaps:
1. **`decision.pages` label "Deliverables and page count"** — "deliverables" belongs to `deliverable.*` items and to `project-goal`. Rename to "Page and screen count" and change its question text to "Which pages or screens are in scope, and how many?" (currently reads "You did not mention deliverables and page count" — wrong when a deliverable is present).
2. **`decision.features` vs `decision.pages`** — both can capture "3 sections". Rule: a counted noun is a `feature.*` item (covers `decision.features`), and covers `decision.pages` only for `pages|screens`.
3. **`decision.project-goal`** — should not be asked when the request names what is to be built.

### Ordering vs dependency
`priorityOrder` is fixed (deadline → acceptance → pages → content-owner → budget → features → project-goal → look-and-feel → tech → payment). `dependsOn` says pages/features/deadline depend on project-goal, which is **ranked 7th**. Two options:
- Keep priority as impact-on-price (deadline, acceptance first) and use dependency edges only for graph display — **recommended**, because a client will answer "deadline" before "project type" anyway and priority = number of unblocked items is what the question pack sorts on.
- Or move project-goal up — not needed if it is auto-covered by a deliverable (see above).

## 4. Recommendation summary (fold into lexicon + engine)

| # | Change | Where |
|---|---|---|
| R1 | `decision.project-goal` is auto-covered (confirmed or suppressed) whenever a deliverable noun matched; question only if no deliverable found | `analyze.ts` covered set |
| R2 | Rename `decision.pages` label → "Page and screen count"; change question text accordingly | `lexicon.json` |
| R3 | Apply `decisionCategories[].patterns` before emitting missing, **three-state** (amended after SUBQ cross-review, adopts invariant 1): pattern + concrete value (amount, date, count, provider) → **confirmed** with tight quote (e.g. "Payment via Stripe"); pattern but no concrete value ("deadline is TBD") → **unclear**; no pattern → **missing** | `analyze.ts` / `extract.ts` |
| R4 | `decision.deadline` should also match relative dates/durations. **Caveat:** a relative date with no year ("before Christmas", "next Friday") → **unclear** (concrete value missing), not confirmed; explicit calendar dates (`2027-02-01`) or durations (`3 weeks`) → confirmed | `lexicon.json` date/duration patterns |
| R5 | `decision.content-owner` covered when responsibility patterns match; fix pattern to catch "We'll send photos and text" (contraction `we'll`) | `lexicon.json` resp patterns |
| R6 | `decision.payment` only emitted when site sells or a payment word appears; when "Payment via Stripe" appears → confirmed (via R3) | `lexicon.json` |
| R7 | `decision.tech` keep last; optional. | — |
| R8 | Do not add legal/a11y/SEO/localisation categories in v1; list in roadmap | plan |

## 5. Why the model is a differentiator (not just a checklist)

The categories are exposed as **nodes in the requirement tree**, each with: what the request said (quote), why the label (receipt), what it blocks (depends-on), and which question unblocks it (priority = number of items it unblocks). That links decision model → graph → question pack: the top question is the one that unblocks the most open decisions, not the first in a static list.

## 6. Implementation status (verified against the engine, 2026-12-17)

| Rec | Status | Evidence |
|---|---|---|
| R1 project-goal auto-covered | **Done** | `analyze.ts` skips it when a deliverable matched; f1 asserts `noItems`; commit 336fee3 |
| R2 rename `decision.pages` | Open | `lexicon.json` still says "Deliverables and page count" |
| R3 use category patterns as confirmed | Open | `ENGINE_PROBE.md` P1: "Payment via Stripe" still yields missing |
| R4 relative dates | Open | P4: "before Christmas", "3 weeks" missed |
| R5 contracted responsibility ("we'll send") | Open | P4/P5 |
| R6 payment conditional | Open | P1 |
| R7 tech stays last | Done as specified | `priorityOrder` index 9 |
| R8 no new categories in v1 | Accepted | documented as roadmap in ROUND1_PLAN |

The model itself is sound; the open items are extraction coverage (P1, P4), not category design. Non-overlap is enforced at runtime by the `covered` set in `analyze.ts` (a concrete item suppresses the matching decision), which is why f2 does not emit `decision.deadline` next to `date.deadline`.
