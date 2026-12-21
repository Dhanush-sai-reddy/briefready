# Edge Cases — adversarial inputs and expected behaviour

Coordinator, 2026-12-17. Cases `r1–r12` were run against the green engine (`scripts/probe.ts` → `analysis/ENGINE_PROBE.md`); `r13–r20` are specified expectations, not yet run. Model behaviour is defined by `ENGINE_SPEC.md` invariants: no invented facts, confirmed ⇒ offset-verified quote, missing ⇒ no quote + "To be confirmed", conflicts symmetric, deterministic, no network.

Legend: ✅ holds today · ⚠️ wrong/missed today (fix in PROBE) · 📋 specified, untested.

| # | Input (request) | Expected: items / labels | Expected: quotes & receipts | Expected: questions | Today |
|---|---|---|---|---|---|
| r1 | "We need a new e-commerce website for our bakery. It should have a product catalogue, a contact form and maybe online ordering. Our budget is around $2,000 and we'd like it live before Christmas. We'll send photos and text. Payment via Stripe. Also we already have a logo." | website unclear-or-confirmed; catalogue, contact form, online ordering unclear ("maybe"); budget confirmed; deadline confirmed ("before Christmas"); content responsibility confirmed; payment confirmed ("Payment via Stripe"); logo NOT a deliverable; no project-goal item | budget quote = "$2,000" phrase only, not whole sentence; quote for "maybe online ordering" flagged vague | vague question for "maybe"; no project-goal question; payment/tech not asked | ⚠️ P1/P3/P4/P6/P8 |
| r2 | "Hi, we want to redesign our existing WordPress site. It has 12 pages. It should look modern and load fast. Can you share a quote? We can pay hourly or fixed price." | website confirmed (12 pages); feature.pages confirmed ("12 pages"); tech confirmed ("WordPress"); budget unclear ("hourly or fixed price"); look-and-feel unclear ("modern"); deadline missing | "12 pages" quote exactly `12 pages`; vague terms modern/fast flagged | budget question (which model); vague question for modern; no project-goal/deadline-vague mismatch | ⚠️ P1/P2 |
| r3 | "Mujhe ek website banwani hai for my shop. Simple and clean chahiye, budget flexible hai, jaldi ready karna hai." (Hinglish) | website unclear; budget unclear; look-and-feel unclear; decisions missing; never crash | vague quotes short (`"Simple and clean"` not whole paragraph) | vague questions quote term ±30 chars | ⚠️ P5 (quote too long) |
| r4 | "Looking for a React developer to build a dashboard with login, user roles, and 5 charts. Data comes from our REST API. Must be responsive and accessible. Timeline: 3 weeks. Budget: $1,500 fixed. We provide the API docs and design mockups. Deliverables include source code and documentation." | dashboard confirmed; login, 5 charts / chart feature confirmed; deadline confirmed ("3 weeks"); budget confirmed ($1,500); content responsibility confirmed ("We provide the API docs and design mockups"); tech confirmed (React, REST API) | each quote tight; "3 weeks" not misread as count | few open questions (acceptance, look-and-feel, payment) | ⚠️ P1/P4/P7 |
| r5 | "Build a landing page and a blog. The landing page needs a contact form. The blog needs a comments feature. Deadline is 15 March. We will provide all images." | landing-page confirmed; blog confirmed; form confirmed; comments feature confirmed or unclear; deadline confirmed; content responsibility confirmed | "15 March" quote; tree nests form under landing-page and comments under blog (or reports no edge) | acceptance/budget/payment/tech/look | ⚠️ comments feature missed; nested dependsOn missing |
| r6 | "Hi hope this email finds you well. As discussed on our call, we need the website finished. Let me know your availability for a quick call this week. Thanks, Sarah" | website unclear; decisions missing; **no** crash; "quick call" must not be treated as project deadline vague | quote on `website`; quick not on decision.deadline | deadline question not derived from "quick call" | ⚠️ P4 false vague attribution |
| r7 | "You built our site last year. Now we also want a booking system, and can you also add a chat widget? By the way the old designer said it might be quick. We need it ASAP, maybe by next Friday." | booking system + chat widget features; ASAP flagged vague; "next Friday" deadline; existing site not re-listed as new deliverable | quote for "ASAP" preserves case; "maybe" hedge flagged | deadline question quotes "ASAP" and "next Friday" | ⚠️ booking/chat missed; ASAP vague attached to a missing deadline → question quotes label not original text (must quote the original phrase) |
| r8 | "We have 3 branches, 12 staff and 2 product lines. We need a website with 6 pages. Launch before 2027-02-01. Budget around $5000." | **only** 6 pages as feature; 3/12/2 are not deliverables or counts; deadline = 2027-02-01; budget confirmed | quote `6 pages`, `2027-02-01`, `$5000` | minimal questions | ✅ |
| r9 | "We need a login for customers. No login needed, just a simple contact form instead. The site must be done in 2 weeks." | login positive + login-exclusion conflict → both unclear & linked; contact form confirmed (not excluded); "2 weeks" deadline confirmed | conflict quotes "login" and "No login needed"; vague "simple" flagged | contradiction question first (unblocks 2) | ⚠️ P3 (form wrongly excluded, conflict missed) |
| r10 | "Need a website." | website unclear; decisions missing; no crash | quote `website` | deadline + acceptance first | ✅ (but project-goal noise) ⚠️ P2 |
| r11 | "asdf qwer zxcv hjkl" | graceful message "This does not look like a project request yet…"; ≤3 items | no quotes | no questions | ✅ |
| r12 | Client said "it should feel like Apple" and "not look like a template". He wants 5 pages, a booking form and SEO. Pay is 1000 USD. | pages confirmed; booking form (not just "form") confirmed; SEO feature; budget confirmed ("1000 USD"); look-and-feel unclear (quoted words must not be altered) | quotes keep internal double quotes untouched; `1000 USD` budget | vague/look question; acceptance | ⚠️ P1/P4/P9 |
| r13 | Empty string `""` | message "Paste a project request first."; 0 items, 0 questions; not counted as coverage 0 error | none | none | 📋 |
| r14 | Whitespace / newlines only `"   \n\n  "` | same as r13 | none | none | 📋 |
| r15 | CRLF + tabs + double spaces: `"Build a website.\r\n\r\n  3 pages\twith login."` | same labels as LF version; **all offsets valid against the original string** (invariant test must use CRLF input) | `request.slice(start,end) === quote.text` strictly | same | 📋 (fixtures only use LF) |
| r16 | Quote tamper: fixture quote exists but with one char changed/uppercased in the item | verification fails → item demoted to unclear (never shown as confirmed with wrong quote) | receipt says verification failed | question generated | 📋 (invariant covered by unit concept; add explicit test) |
| r17 | XSS / HTML: `<script>alert(1)</script> Build a website with 3 pages` | text rendered escaped, no script execution; "script" not a feature; 3 pages confirmed | quote `<script>…` only as text | normal | 📋 |
| r18 | Long input 10,000 chars (pasted whole proposal) | completes < 200 ms, deterministic, ≤ 40 items (cap), no UI freeze | all offsets valid | sorted by priority desc | 📋 |
| r19 | Huge numbers / currencies: "budget is 2k", "under ₹50,000", "max $5k", "1.5 lakh" | budget recognised as confirmed (any currency/format), quote tight; never a feature count | quote = currency phrase | no budget question | 📋 |
| r20 | Non-English / code-switch: "Necesito una página web con 5 páginas y un formulario de contacto. Presupuesto: 800 euros." | graceful: recognise `5 páginas` only if lexicon includes Spanish noun; otherwise message or generic decisions, **never** false confirmed items | no quote without a verbatim match | no invented questions | 📋 |

## Regression set to add to `fixtures/requests.json`

The six probe cases the coordinator named, with the exact assertions each should carry. (Documented here; fixtures are only edited once the analysis phase closes.)

| Fixture | Probe source | Must assert |
|---|---|---|
| `r1-bakery` | p1-bakery-real | budget quote is the tight amount (`$2,000`), deadline from "before Christmas", payment confirmed from "Payment via Stripe", `noItems: ["deliverable.logo", "decision.project-goal"]`, "maybe online ordering" flagged vague |
| `r2-wordpress` | p2-wordpress-redesign | `feature.pages` confirmed (`12 pages`), tech confirmed (`WordPress`), budget unclear (hourly vs fixed), "modern"/"fast" flagged |
| `r3-scope-creep` | p7-scope-creep | booking + chat feature items, `ASAP` vague with original case, "next Friday" deadline, existing site not re-listed |
| `r4-login-no-login` | p9-login-negation | login + login-exclusion conflict pair, both unclear, `feature.form` NOT excluded, contradiction question first |
| `r5-numbers-everywhere` | p8-numbers | only `6 pages` as a count; `3 branches`, `12 staff`, `2 product lines` produce no items; date `2027-02-01`; budget `$5000` |
| `r6-two-deliverables` | p5-two-deliverables | landing page + blog + form + comments, `15 March` deadline, content responsibility confirmed |

Each also asserts the global invariants: offset-verified quotes, symmetric conflicts, deterministic output.

## Acceptance for the edge-case pass

- At least 18 of 20 cases behave as expected (r13–r20 automated as tests where the expected behaviour is precise).
- Every ⚠️ item in `ENGINE_PROBE.md` P1–P9 fixed or explicitly documented as a known limitation in README.
- No case returns a Confirmed item without an offset-verified quote.

## 6. Test-ready assertions for r13–r20 (subq-savant, 2026-12-17)

These are written as executable expectations so the next engine pass can drop them into `fixtures` / unit tests directly.

```ts
// r13
expect(analyze("").message).toBe("Paste a project request first.");
expect(analyze("").items).toHaveLength(0);
// r14 - do NOT compare full Briefs: request echoes raw input
const b14 = analyze("   \n\n  ");
expect(b14.items).toHaveLength(0);
expect(b14.questions).toHaveLength(0);
expect(b14.message).toBe(analyze("").message);
// r15 - offsets must index the ORIGINAL string, CRLF included
const req15 = "Build a website.\r\n\r\n  3 pages\twith login.";
for (const i of analyze(req15).items.filter((i) => i.quote))
  expect(req15.slice(i.quote!.start, i.quote!.end)).toBe(i.quote!.text);
expect(analyze(req15).items.some((i) => i.id === "feature.pages")).toBe(true);
// r16 - demotion, never a wrong confirmed quote
const tampered = { ...confirmedItem, quote: { ...confirmedItem.quote!, text: confirmedItem.quote!.text.replace(/^./, "X") } };
expect(demoteUnverified([tampered], request)[0].label).toBe("unclear");
expect(demoteUnverified([tampered], request)[0].reason).toBe("quote-not-verified");
// r17 - inert markup
const brief17 = analyze("<script>alert(1)</script> Build a website with 3 pages");
expect(brief17.items.some((i) => i.id.includes("script"))).toBe(false);
expect(brief17.items.some((i) => i.id === "feature.pages")).toBe(true);
// UI: no dangerouslySetInnerHTML anywhere (grep the src)
// r18 - long PROJECT request so the item cap is actually exercised
const long = [
  "We need a website for our shop.",
  ...Array.from({ length: 60 }, (_, i) => `Page ${i + 1} with a contact form. Deadline 2026-0${(i % 9) + 1}-15.`),
].join(" ");
const t0 = performance.now(); const brief18 = analyze(long); const ms = performance.now() - t0;
expect(brief18.items.length).toBeLessThanOrEqual(40);
expect(ms).toBeLessThan(200);
expect(analyze(long)).toEqual(brief18);
// r19 - budget formats, never a feature count
// 'under ₹50,000' and '1.5 lakh' have no budget word today: expected-to-fix under P4.
// Only add those lines to the suite AFTER the extract fix, or the suite goes red.
for (const s of ["budget is 2k", "max $5k"])
  expect(analyze(s).items.some((i) => i.id === "constraint.budget")).toBe(true);
// r20 - nothing invented for a language the lexicon does not know
const spanish = "Necesito una página web con 5 páginas y un formulario de contacto. Presupuesto: 800 euros.";
for (const i of analyze(spanish).items.filter((i) => i.label === "confirmed"))
  expect(spanish).toContain(i.quote!.text);
```

Note on r18: the 200 ms bound should be measured locally, not asserted in CI (shared runners are noisy); assert the item cap and determinism in CI, record the timing in the PR.

**Automatable now (no engine change):** r11, r13, r14, r15, r16 (unit test of `demoteUnverified`), r17, r18 (cap + determinism), r19 (only phrases containing a budget word or currency), r20 (no-invention invariant).
**Automatable after P fixes:** r1, r2, r4, r5, r7, r9, r12, plus the r1-r6 regression fixtures.
**Manual demo only:** r3 (Hinglish quality), r6 (email preamble judgement), r8, r10 (labels are judgement calls, not exact strings).

## 7. Probe issue status after commit 336fee3

| Issue | Status | Note |
|---|---|---|
| P1 decision patterns unused / missed nouns | **Open** | biggest remaining gap |
| P2 project-goal on every request | **Fixed** | suppressed when a deliverable matched |
| P3 sentence-wide negation | Open | needs clause-scoped negation + `login` noun |
| P4 budget/deadline conflation, relative dates | Open | tight amount span, duration patterns |
| P5 vague question quotes whole segment | Open | quote term ±30 chars |
| P6 existing assets counted as deliverables | Open | skip "we already have" clauses |
| P7 hardcoded FEATURE_NOUNS | Open | move to lexicon |
| P8 vague term attached to neighbour item | Open | clause-scoped attribution |
| P9 compound noun spans | Open | "booking form", not "form" |

Design-spec §7 issues 1–8 from `TREE_VIEW_SPEC.md` were re-checked against the shipped engine: 7 were already handled (date/count overlap, `feature.<noun>`, blog ids, case-preserving quotes, lorem cap, original-string offsets, symmetric conflicts + filtered deps) and #4 (project-goal) is now fixed.


## 8. Verified deltas against the current engine (DeepSeek cross-review, 17 Dec 2026)

DeepSeek ran r1-r20 through the engine (no files edited). 9 expectations do not match today's behaviour:

1. r1 - catalogue and contact form are Confirmed, not Unclear; "before Christmas" deadline is Unclear; a missing-tech question IS generated.
2. r3 - "website" is Confirmed ("ek website"), not Unclear.
3. r4 - only the pages question is generated; look-and-feel and acceptance are Confirmed; payment untracked; "5 charts" loses the 5.
4. r5 - landing page and blog are Unclear (multi-match demotion); the comments feature is missed; no page->form/blog nesting.
5. r6 - "quick" is attached to `decision.acceptance` with a vague question instead of being ignored.
6. r7 - "next Friday" is Unclear; the existing site is re-listed as a deliverable.
7. r9 - the contradiction question is priority 2; the pages question (p5) outranks it.
8. r10 - questions start with pages, not deadline/acceptance.
9. r19 - only "2k" and "$5k" are recognised; "under ₹50,000" and "1.5 lakh" are not (contradicts "any currency/format").

Minor: the r18 input is ~2.4k chars, not 10,000; the r13-r20 markers and P1-P9 statuses are stale.

These are recorded as **engine gaps to fix in R2**, not as updated golden expectations - the fixtures should only be changed after the matching fix, otherwise the suite goes red.

## 9. Status refresh (cross-checked by ses_d7c6e85, 17 Dec 2026)

All 9 deltas in §8 reproduced against the current engine. Updates to §1 and §7:

- **P status is stale:** P2 (project-goal), P3 (login/no-login conflict, clause-scoped negation) and P9 (booking form span) are FIXED. P1, P4 and P6 remain partly open (e.g. the existing site is still re-listed as a deliverable).
- **r6 framing:** "quick" is correctly absent from `decision.deadline`, but it IS attached to `decision.acceptance` with a vague question. Either mark the expectation violated or state "quick call must be ignored entirely".
- **r19 framing:** the expected row is a desired future behaviour, not a today claim. Move the four-format check (`₹50,000`, `1.5 lakh`) to after the extraction fix; today only `2k` and `$5k` parse.
- **r18 length:** the generated long input is 3,022 chars (the doc said 10,000; DeepSeek said ~2.4k). Assert the cap and determinism, not the exact length.
- r13-r17 and r19 are covered in `edge-cases.test.ts`; r18 and r20 are not yet named there.
