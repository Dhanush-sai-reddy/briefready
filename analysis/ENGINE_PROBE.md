# Engine Probe — real-world request analysis

Coordinator, 2026-12-17. Ran the green engine (`npx vitest run`: 21/21 pass) against 12 realistic requests with `scripts/probe.ts` to see where the deterministic core breaks outside the fixtures.

Reproduce: `npx vite-node scripts/probe.ts` (in `codeunited/`).

## What works

- Quote offsets always verify against the original string (invariants test).
- Deterministic, pure, no network.
- Graceful path: gibberish → `message`, 0 items; empty; very short.
- Dates not confused with counts (`2026-01-10` vs `3 sections`); "12 pages", "5 pages" → `feature.pages` confirmed.
- Contradiction on fixtures (blog/no blog) demotes both and links `conflictsWith`.

## Findings, ranked

### P1 (High) — `decisionCategories[].patterns` are never used
`lexicon.json` defines patterns for all 10 decisions; `extract.ts`/`analyze.ts` never apply them. Consequence on p1: "Payment via Stripe." → `decision.payment` is still **missing**. p2: "existing WordPress site" → `decision.tech` still **missing**. p1: "maybe online ordering", p4: "login, user roles, 5 charts", p7: "booking system", "chat widget", p12: "SEO" are **all missed**.
**Fix:** for each `decision.*` not covered, if any category pattern matches the text, emit it as `confirmed` with a tight quote of the match (e.g. `"Payment via Stripe"`) instead of `missing`. Add `login`, `chart(s)`, `booking`, `ordering`, `chat`, `seo`, `catalogue` to deliverable/feature nouns.

### P2 (High) — `decision.project-goal` missing on every request
Spec §7 #4 said suppress it when a deliverable exists; it is still emitted (p1: "We need a new e-commerce website for our bakery." → "You did not mention project type and goal."). This is the single loudest false-positive question.
**Fix:** `if (hasDeliverable) covered.add("decision.project-goal")`; or mark confirmed with quoted verb phrase.

### P3 (High) — negation leaks to the whole sentence
p9: "We need a login for customers. No login needed, just a simple contact form instead." → `contact form` became `deliverable.form-exclusion` (**wrong**), and the login/no-login contradiction was **not detected** (login is not a deliverable noun).
**Fix:** negation matches only the clause it is in (split on `,` / `but` / `instead` / `.`), or the noun directly adjacent to the negation. Add `login` to nouns/features so polarity pairing can fire.

### P4 (Medium) — budget/deadline conflated, relative dates missed
p1: quote for `constraint.budget` is the whole sentence `"Our budget is around $2,000 and we'd like it live before Christmas"`; `decision.deadline` stays **missing** though "before Christmas" is a deadline. p12: "Pay is 1000 USD" missed (budget extraction only looks for budget|price|cost).
**Fix:** budget span = tight amount phrase (`$2,000`, `1000 USD`, `Budget around $5000`); add relative-date patterns (`before Christmas`, `by next Friday`, `in 2 weeks`, `3 weeks`); split underlying segment on ` and ` for attribution.

### P5 (Medium) — vague-term questions quote the whole segment
p3: `You said "Simple and clean chahiye, budget flexible hai, jaldi ready karna hai". What does "clean" mean…` — too long, hard to read in the question pack.
**Fix:** quote span = the term ± up to ~30 chars of clause, not the whole segment.

### P6 (Medium) — existing assets counted as deliverables
p1: "Also we already have a logo." → `deliverable.logo` **confirmed**. It is not something we build.
**Fix:** skip deliverables in clauses matching `(we )?(already )?have`.

### P7 (Medium) — hardcoded feature nouns and missing durations
`extract.ts` hardcodes `FEATURE_NOUNS = ["sections", "pages", "screens", "forms", "products", "posts", "images", "users"]` — violates "data only, engine loads lexicon". Misses "charts", "branches", "weeks". "3 weeks" not parsed as a date.
**Fix:** move list to `lexicon.json`; add `durationPatterns`.

### P8 (Low) — vague term attached to neighbour item
p1: "a contact form and maybe online ordering" → `contact form` is confirmed but carries vague term `maybe` and a vague question about it. Vague terms should attach to the item whose span is in the same clause (and "maybe" before an un-extracted noun should produce an `unclear` feature, not a question on the form).

### P9 (Low) — compound noun spans
p12: "a booking form" → item `deliverable.form` with quote `"form"` only. Include leading adjective/noun token when adjacent (`booking form`).

## Fix order for the next engine pass

1. P2 (project-goal suppression) — one line, removes the worst noise.
2. P1 (use decision patterns + add missed nouns).
3. P3 (clause-scoped negation + login).
4. P4 (tight budget span + relative dates + `pay … USD`).
5. P5/P8 (tight vague spans, clause-scoped vague attribution).
6. P6/P7/P9.

Add the best 6 of these probes to `fixtures/requests.json` as regression fixtures (`r1-bakery`, `r2-wordpress`, `r3-scope-creep`, `r4-login-no-login`, `r5-numbers-everywhere`, `r6-two-deliverables`) so they stay fixed.
