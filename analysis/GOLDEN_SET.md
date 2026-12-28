# Golden Set — labelled requests for the eval harness

subq-savant, 2026-12-17. Notes only; no code. Feeds the `runGoldenSet`-style eval planned for Round 2 (`analysis/R2_BUILD_PLAN.md` queue item 6).

Purpose: measure extraction quality over time, not just "tests pass". Each case is a real-world request with the items a careful human would extract. The engine is scored on precision and recall against these, plus the invariant checks that already exist.

## Scoring

For each case:

- **Item recall** = expected ids found / expected ids.
- **Item precision** = asserted found ids that are expected / asserted found ids (confirmed/unclear items). Unexpected asserted decision.* items count against it; `missing` decision prompts are the brief's open-questions checklist, not extraction claims, and are excluded from precision (they remain in recall when listed). The summary also prints all-item precision (incl. missing) for transparency.
- **Label accuracy** = matching ids with the expected label / matching ids.
- **Quote rate** = confirmed items with an offset-verified quote / confirmed items (must be 100%).
- **Question sanity** = contradiction cases must produce a contradiction question that quotes both phrases.

Report a per-case row and a total. A regression is any case whose total drops by more than 5 points.

## Cases

| # | Request (short) | Must extract | Must NOT extract | Notes |
|---|---|---|---|---|
| g1 | "Build a modern website quickly." | deliverable.website (unclear); decision.deadline, decision.acceptance, decision.budget, decision.pages, decision.content-owner (missing) | feature.blog | vague: modern, quickly |
| g2 | "Landing page with 3 sections, deadline 2026-01-10, we provide copy." | deliverable.landing-page (confirmed); feature.sections (confirmed); date.deadline (confirmed); responsibility.content (confirmed) | feature.blog | quote for sections = "3 sections" |
| g3 | "We need a blog. Actually no blog for now." | feature.blog (unclear); feature.blog-exclusion (unclear); conflict pair | any deliverable.blog | contradiction question quotes both |
| g4 | "Budget is flexible." | constraint.budget (unclear) | decision.budget | vague: flexible |
| g5 | "ASAP" | decision.deadline (missing) | deliverable.website | vague: ASAP, original case preserved |
| g6 | "We need a login for customers. No login needed, just a simple contact form instead. The site must be done in 2 weeks." | feature.login (unclear); feature.login-exclusion (unclear); deliverable.form (confirmed, not excluded); date.deadline (confirmed) | deliverable.form-exclusion | conflict pair required |
| g7 | "We need a new e-commerce website for our bakery. It should have a product catalogue, a contact form and maybe online ordering. Our budget is around $2,000 and we'd like it live before Christmas. We'll send photos and text. Payment via Stripe. Also we already have a logo." | deliverable.website (confirmed); feature.catalogue (confirmed); deliverable.form (confirmed); feature.ordering (unclear); constraint.budget (confirmed, quote "$2,000"); responsibility.content (confirmed); decision.payment (confirmed) | deliverable.logo; decision.project-goal | budget quote tight; deadline unclear (relative) |
| g8 | "We have 3 branches, 12 staff and 2 product lines. We need a website with 6 pages. Launch before 2027-02-01. Budget around $5000." | deliverable.website (confirmed); feature.pages (confirmed, "6 pages"); date.deadline (confirmed); constraint.budget (confirmed, "$5000") | feature.branches; feature.staff; feature.lines | numbers that are not deliverables |
| g9 | "Looking for a React developer to build a dashboard with login, user roles, and 5 charts. Data comes from our REST API. Must be responsive and accessible. Timeline: 3 weeks. Budget: $1,500 fixed. We provide the API docs and design mockups." | deliverable.dashboard (confirmed); feature.login (confirmed); feature.roles (confirmed); feature.charts (confirmed); date.deadline (confirmed, "3 weeks"); constraint.budget (confirmed, "$1,500"); responsibility.content (confirmed); decision.tech (confirmed) | feature.weeks | "5 charts" is a count, not a page |
| g10 | "Hi hope this email finds you well. As discussed on our call, we need the website finished. Let me know your availability for a quick call this week. Thanks, Sarah" | deliverable.website (unclear) | date.deadline | "quick call" is not a deadline |
| g11 | "Mujhe ek website banwani hai for my shop. Simple and clean chahiye, budget flexible hai, jaldi ready karna hai." | deliverable.website (unclear); constraint.budget (unclear); vague: simple, clean, flexible | any confirmed item beyond website | Hinglish: document as a known limit |
| g12 | "You built our site last year. Now we also want a booking system, and can you also add a chat widget? We need it ASAP, maybe by next Friday." | feature.booking (confirmed); feature.chat (confirmed); date.deadline (unclear, relative); vague: ASAP, maybe | deliverable.site as a new build | existing site is not a new deliverable |
| g13 | "" / "hello" / 10,000 chars of lorem | nothing | any item | graceful message, <= 3 items |
| g14 | "We want a site like Apple. 5 pages, booking form and SEO. Pay is 1000 USD." | deliverable.website (confirmed); feature.pages (confirmed, "5 pages"); deliverable.form (confirmed, "booking form"); feature.seo (confirmed); constraint.budget (confirmed, "1000 USD") | decision.look-and-feel as confirmed | "like Apple" is a reference, not a settled style |
| g15 | "Deadline is 15 March. Budget 5000." | date.deadline (confirmed); constraint.budget (confirmed) | decision.pages etc. (no deliverable -> no decision wall) | no project request: keep output small |

## 2. Known engine deltas at the time of writing (e710fec + notes)

These are the cases the current engine would fail, kept on purpose so the eval shows progress:

- g2: "5-page" hyphenated count missed (only "N pages" works).
- g7: client-side responsibility "We'll send photos and text" works after P-fixes; check "client provides content" separately (missed).
- g9: "5 charts" works via countNouns; "user roles" works.
- g11: Hinglish words ("jaldi", "chahiye") are not in the lexicon.
- g14: "like Apple" is not flagged as a style reference; "brand guide" wrongly confirms look-and-feel (see ENGINE_STRESS).
- g15: emits items with a graceful message - the eval should assert "no decision wall" rather than exact counts.


## 3. Precision repair — 28 Dec 2026 (`2d6446b`)

**Root cause of the printed 57%:** the old precision denominator counted all `found`
items, and 60 of 115 golden found items were `decision.* [missing]` prompts — the
structural open-questions checklist emitted for every project brief. The golden
expectations only enumerate some of those prompts, so the old metric measured
annotation coverage as if it were extraction noise. Asserted-item precision
(confirmed/unclear) was 87% before repairs, not 57%.

**Real extra-item issues found and fixed:**

| Case | Old extra | Root cause | Fix |
|---|---|---|---|
| g8 | `feature.products` "2 product" | Count noun matched "2 product lines" company background | Skip "product(s) line(s)" after a count in `extract.ts` |
| g9 | `deliverable.api` "REST API" | "Data comes from our REST API" is an existing integration, not an API to build | `deliverable.api` ignore patterns for `our/their/existing ... API`, `API docs/keys/...`, `data comes from ... API` |
| g12 | `deliverable.website` "site" | "You built our site last year" is an existing asset | `isPreexisting` skips past-build clauses with a time marker unless they are a `like/similar to/clone` reference |
| g6 | `decision.acceptance [unclear]` "must be done in" | "must be done in 2 weeks" is deadline wording | Acceptance mention `done` ignored before `in/within/by/before/on/...` |
| g9 | `decision.look-and-feel [unclear]` "design mockups" | Client-provided mockups settle style; old rule treated all mockup mentions as non-concrete | `providedMockup` confirms mockups the client provides; "reference sites dekho" stays unclear (now a confirmed annotation-gap extra below) |
| g11 | `deliverable.website [confirmed]` | Vague-only `budget flexible` counted as a concrete constraint | Concrete-constraint check requires an amount, not a hedge word |

**Annotation alignment:** `fixtures/golden.json` g7 now lists `date.deadline` (unclear)
— both this document's g7 row ("deadline unclear (relative)") and `fixtures/requests.json`
r1-bakery already said so; the fixture had omitted it.

**Result:** `TOTAL recall=100% precision=92% labels=100% quotes=100%`
(asserted-item average; all-item incl. missing-decision checklist 59%).
Non-decision precision is 99%.

**Residual asserted extras (5 across 4 cases) — documented annotation gaps, all true
positives by the problem statement, left un-added so the metric stays honest:**

- g1 `decision.look-and-feel [unclear]` — problem statement's own example ("modern").
- g6 `deliverable.website [confirmed]` — "The site must be done in 2 weeks" names the site.
- g9 `decision.acceptance [confirmed]` ("Must be responsive and accessible") and
  `decision.look-and-feel [confirmed]` ("We provide ... design mockups").
- g11 `decision.look-and-feel [unclear]` — vague "clean chahiye".

Regression coverage: 1 grouped test in `src/engine/__tests__/probe-fixes.test.ts`
(29 probe regressions total; 306 tests in 24 files).
