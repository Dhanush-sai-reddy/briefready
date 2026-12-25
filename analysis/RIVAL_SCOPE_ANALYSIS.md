# Rival Scope Analysis & Superior Implementation Plan

Inspected competitor implementations in `/tmp/opencode/rivals/` (Dhakshin16 `Spec Sense`, John-Varghese `No Receipt No Fact`).

## What competitors built for Scope Drift

### 1. Dhakshin (`Dhakshin16-briefready/src/lib/engine/scope.ts`)
- **Approach:** Compares a later text message against a baseline analysis.
- **Categories:** `new` (added), `changed` (value changed e.g. 5 pages -> 8 pages), `contradicts` (excluded item now requested), `answered` (missing item now resolved).
- **Output:** Findings list + auto-generated polite reply text.
- **Limitation:** Flat finding list; does not integrate with a requirement tree or dependency graph.

### 2. John (`John-Varghese-EH-BriefReady`)
- **Approach:** Scope drift detection tied to share-link versioning and proof links.
- **Limitation:** Relies heavily on hybrid LLM calls rather than deterministic pure rules.

---

## How our R3 Scope-Drift & Change-Order Engine will beat them

We can build a superior, deterministic scope-drift engine that integrates directly into our Requirement Tree and Decision Ledger, without any LLM latency or fragility.

### Architecture (`src/engine/diff.ts`):
1. **Tree Diffing:** Take `Brief` A (agreed brief) and `Brief` B (post-intake or follow-up message).
2. **Structural Change Detection:**
   - **New Deliverables / Features:** Items in B that had no counterpart in A.
   - **Status Flips:** Items that went from `missing` / `unclear` in A to `confirmed` in B.
   - **Value Changes / Contradictions:** Items where the quote changed or a conflict edge was triggered between A's text and B's text.
3. **Ledger Attachment:** Every scope change generates an automatic entry in the Decision Ledger as a "Change Order" item with its exact quote provenance.
4. **Export:** `briefToMarkdown` includes a dedicated "## Change Orders & Scope Drift" section comparing baseline vs current.

### Why this beats competitors:
- Dhakshin's scope check is a separate flat utility. Ours is graph-native: it highlights the exact tree nodes affected by scope drift and links them via dependency/conflict edges.
- 100% deterministic, zero LLM calls, fully tested with Vitest.

*Scheduled for coding inside the R3 window (Sat 26 Dec 23:59 – Tue 29 Dec 23:59 IST).*
