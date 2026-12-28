# BriefReady — Round 3 Submission Report

> Team: CodeUnited (solo member: Dhanush Sai Reddy D) · Event: CodeUnited India National Hackathon (HackWithPune, Unstop)
> Repo: https://github.com/Dhanush-sai-reddy/briefready (public, branch `master`) · Live demo: https://dhanush-sai-reddy.github.io/briefready/ (open, no login)
> R3 window: Sat 26 Dec 23:59 IST → Tue 29 Dec 23:59 IST. All R3 work below was committed inside this window; the window-start baseline was 157 tests at R2 tip `34115c5` (earlier R2/R1 work is history, not claimed as R3).

**Where each R3 rubric line is verified:** Completeness of the product (25) → §3 + §4 + live demo · The three named R2 improvements delivered (20) → §5 with commit ids and tests · Reliability under normal use (20) → §6 (300 tests incl. a 60-case adversarial benchmark, golden totals unchanged, browser journey at 1280 and 390, 0 console errors) · Usability and real-world fit (20) → §3, §8 (guided tour, verdict box, axe 0 violations, mobile no overflow; human testers PENDING and stated) · Documentation and roadmap (15) → §10 + repo docs (`README.md`, `DESIGN.md`, `docs/CONTRACTS.md`, `docs/THREAT_MODEL.md`, `testing/E2E.md`, `testing/a11y.md`, `analysis/R3_PLAN.md`).

---

## 1. Problem (one paragraph)

Freelancers and small teams receive project requests as chat messages: "Build a modern website quickly." It states no page count, functionality, content owner, deadline meaning or definition of done. The builder fills gaps by guessing; the client never sees the guess; the mismatch surfaces at delivery as scope creep, unpaid extra work or a rejected invoice. Our R2 evidence base stands: freelancermap's *Freelancer-Kompass 2026* (n > 1,300) reports 55% of freelancers naming unclear requirements as their top collaboration challenge; GoodFirms' 2026 software-firm survey reports 65.6% saying scope creep adds 10–25% to project cost; PMI's *Pulse 2021* (n = 3,950) ranks poor requirements gathering #2 cause of project failure (40%). Each figure and its population is labelled in `RESEARCH_EVIDENCE.md`; none is re-used as a claim about BriefReady's own traction. The market signal held through R3: a 26 Dec GitHub scan found **1,073 public repos** named `briefready`; of 6 pushed that day and cloned, tests ranged 0–59 and **none showed a tree + ledger + challenge loop combination** (`analysis/R3_COMPETITOR_EVALUATION.md`).

## 2. Target users and setting

- **Primary:** freelance developers/designers and 1–5 person studios quoting from client chat messages. They need a defensible scope *before* committing a price.
- **Secondary:** the client, who never logs in — they receive a Markdown brief and a zero-server `#client=` answer link whose questions travel in the URL fragment.
- **Setting:** the first 15 minutes of a project, on a laptop or phone browser, between other tasks. One paste must produce a useful result; no multi-turn questionnaire.

## 3. Solution and end-to-end workflow

**BriefReady turns one pasted project request into an editable brief where nothing is blurred between fact and assumption: every requirement is verified against the original wording, labelled, drawn in a requirement tree, and exported with the decisions it rests on.**

1. **Start** — paste a message or click a sample. `?tour=1` (or the header "Take the 60s tour") walks six spotlit steps over the real UI; first visit shows a dismissible hint. No login; runs offline in the browser.
2. **Review** — every extracted item is **Confirmed / Unclear / Missing** with a why-receipt; confirmed and unclear items carry the client's verbatim quote at exact character offsets; missing items read "To be confirmed", never an invented fact. PII (email, phone, UPI, self-introduced names) is masked on-device first. Hinglish and Indian-format requests are parsed on the same path: `₹65,000` / `Rs 65,000` / `50 hazaar` / `1.5 lakh` / `dedh lakh` / `₹1,50,000` canonicalise to one value (restatements are not conflicts), `15/03/2026` equals `15 March 2026`, `kal tak` / `parso` become calendar-date questions, and `aap dekh lo` / `thoda sasta` / `wagera` / `lagbhag` / `swiggy jaisa` are flagged (scheduling talk like "Kal baat karte hain" is excluded). Clauses that match no item stay visible in a **Not captured as items** tray — mark out of scope or restore, never silently dropped.
3. **Requirement tree** (primary view) — deliverables, features/constraints, dates, responsibilities, open decisions, with **drawn SVG connectors**: red conflict arcs out to the right margin, dashed depends-on arcs into the left margin. **Keyboard:** one roving tab stop; Arrow keys move between nodes (wrapping disabled), Home/End jump, Enter pins the quoted source span in the source panel. Legend: "Arrows move between nodes · Enter pins the source span". Resize-aware; 390px-safe.
4. **"Ready to quote?" verdict** — plain-language box naming the open price-changing decisions (Budget, Page count, Key features, Delivery date, Definition of done, Payment terms); updates as chips are answered or assumptions accepted; a rejected conflict alternative is not counted as open.
5. **Why-receipts + decision ledger** — every Unclear/Missing label carries its reason and triggering span. Accepting an assumption, editing a field, answering a chip or importing a client reply is recorded.
6. **Contradiction-aware question pack** — contradictions include **value conflicts**: two different dates, amounts or counts (e.g. "$2,000" vs "$5,000") become a conflict pair naming both values; correction cues ("Actually…") still supersede; answering re-ranks the pack live (unresolved items first, answered cards sink). Relative timelines ("tomorrow", "this week", "eod", "end of day", "right away") ask for an exact calendar date; call-scheduling talk ("call me tomorrow") is excluded. Commercial-risk ("unlimited revisions", "free mockup", "revenue share", "after we raise") and elastic-scope ("etc", "and more") phrases are flagged.
7. **Honesty Loop** — answer a chip or import a numbered client reply: labels flip to Confirmed with "From client reply" provenance (byte-verified reply evidence, never a request quote); Challenge shows what collapses without its evidence; Run self-audit prints a computed counter.
8. **Editable brief** — every field editable; confirmed deliverables checklist; unresolved fields stay visibly "To be confirmed".
9. **Spec lock** — the brief is checked against a per-project-type schema; a valid brief exports a lock whose **SHA-256 digest covers the values and the decision ledger**, and the lock lists the decisions it rests on. Pending spec questions are answerable like any card.
10. **Export** — Copy brief / Copy questions / Download `.md`; the Markdown always contains `## Decisions` (Client answers with reply quotes, Accepted assumptions, Spec assumptions, Your edits) and, when any, `## Clauses not captured` with out-of-scope status. **Copy client answer link** packs questions into `#client=`; the client taps answers, copies back a numbered reply; import flips labels.

Everything runs with **no network call**; state lives in one localStorage key; Clear wipes it.

## 4. R3 changes at a glance (all in-window, additive)

| Commit | Item |
|---|---|
| `52ffc2e` | P0-1 / Imp 2: export decision ledger as `## Decisions`; spec lock carries decisions + digest attests ledger |
| `117c9b1` | P0-2 / Imp 3: value conflicts for dates/amounts/counts; conflict questions name both values; live re-rank |
| `305bec6` | P0-3 / Imp 1: drawn tree connectors (SVG overlay, resize-aware, 390px-safe) + roving-tabindex keyboard nav, Enter pins span |
| `38c6ada` | P1-A2: unmatched clauses tray + out-of-scope marks + export section |
| `fda2414` | P1-A3: guided tour `?tour=1`, 6 steps, Esc/Done/Skip, header re-open, first-visit hint |
| `594d9c3` | P1-A4: lexicon gaps — relative timelines get exact-date questions; commercial/elastic-scope terms; orphan vague terms attach to same-sentence/nearest items |
| `2590f33` | P1-A5: normal-use browser journey at 1280/390 + axe-core WCAG 2.1 A/AA audit (0 violations after fixing 43 contrast failures + favicon 404) |
| `7d3419c` | R3 report (Markdown + PDF), README refresh, smoke script Chrome default |
| `b60c85c` | P1-A5 completion: 44x44 touch targets on coarse pointers (64 undersized → 0 at 390px), `prefers-reduced-motion` neutralises transitions + smooth scroll (both asserted in the journey) |
| `33c65f6` | Late competitor parity (27 Dec): Hinglish/Indian-format engine support (currency, lakh/crore/dedh lakh, dd/mm/yyyy + dd-mm-yyyy canonicalisation, kal/parso deadlines, Hinglish risk/defer/elastic/style/ref terms), 60-case adversarial benchmark, Hinglish browser journey step |
| `55c108c` | P1-A6: "Ready to quote?" verdict box |
| `dc85611` + `96d2c6e` | Cleanup pass (27 Dec): dead engine fields/paths removed (`Candidate.ambiguous`/`meta`, dead segment chain), shared helpers deduped (`escapeRegExp`, `overlaps`, `slug`); UI stops leaking internal item ids. No behaviour change — 277 tests green throughout |
| `cae3ba9` | Engine probe fixes (27 Dec): 36 messy real-world inputs probed; fixed month-name hijack ("Maybe 8" → deadline), `dollars`-prose amounts, `$8,000 m` quote theft, comma-clause budget filter, missing-decision question self-linkage, unclear-budget questions, nested vague-term dedupe, `feature.payment` noun. 9 regression tests |

P1 items were adopted after a rubric audit of rival builds (`analysis/R3_COMPETITOR_EVALUATION.md` §2b): only items tied to a rubric line or PS wording were kept; WhatsApp speaker attribution, scope-drift diff, design tokens, typo suggestions, extensions, voice/OCR, server store, rate-based estimates, Tamil/Devanagari lexicons and generative previews were cut. No R2 promise was displaced. Late in the window rival John-Varghese-EH pushed a Hinglish lexical pack and a 52-case benchmark (27 Dec 06:13 IST, `43c1758`); we answered with real engine support for Hinglish/Indian number and date formats plus a 60-case adversarial benchmark (`analysis/R3_LATE_COMPETITOR_DELTA.md`) — his PDF/OCR, PM push, extension and sign-off additions stayed cut or already covered by our `#client=` answer link + ledger + spec lock.

## 5. The three named R2 improvements — R3 delivery (rule 21)

The words in our R2 report §4 that rule 21 measures us against, and what was built:

| R2 promise (verbatim gist) | R3 delivery | Where + proof |
|---|---|---|
| **1. Tree with edges** — "draw the conflict/dependency edges as visible connectors between nodes, and add keyboard navigation of the tree" | SVG overlay draws conflict (red, right margin) and depends-on (dashed, left margin, arrow marker) cubic connectors between measured node boxes; ResizeObserver + window resize re-measure; active node thickens incident edges; 390px keeps connectors inside container. Roving tabindex: one node `tabindex=0`, rest `-1`; arrows/Home/End move focus + selection; Enter/Space pins the source span; inner buttons keep their own Enter/Space. Legend line + focus ring. | `src/ui/treeLayout.ts` (`collectTreeEdges`, `connectorPath`, `orderedTreeIds`, `nextNodeIndex`), `src/ui/components/BriefTree.tsx`, `TreeNode.tsx`; 8 tests in `src/ui/__tests__/treeNav.test.ts`; browser-verified 1 conflict + 5 depends edges inside bounds at 1280/390, Enter → 1 pinned span; screenshots `docs/r3-tree-desktop.png`, `docs/r3-tree-mobile.png`. |
| **2. Why-receipts + decision ledger** — "make the ledger exportable with the brief (a 'Decisions' section in the .md export) and surface it in the spec lock" | `briefToMarkdown` always emits `## Decisions` with subsections Client answers (question, option, byte-verified reply quote, timestamp, confirms), Accepted assumptions, Spec assumptions, Your edits. Spec result exposes `decisions: SpecDecision[]`; the digest is computed over values + `SpecDecision[]`, `exportLock` carries `decisions`, and the Spec tab shows the ledger list + includes it in the draft JSON. | `src/ui/exportBrief.ts`, `src/engine/spec.ts`, `SpecPanel`; tests `exportBrief.test.ts` + `spec.test.ts` (lock digest changes when a decision changes, export contains ledger); journey asserts the downloaded `.md` contains `## Decisions`, `### Client answers`, both answers and the edit. |
| **3. Contradiction-aware question pack** — "extend conflict detection beyond polarity to value conflicts (counts, dates, amounts) and let an answered conflict re-rank the pack live" | Dates, amounts and counts use canonical keys (`dateKey`, `amountKey`, `countKey`, `wordAmount`); two different values for the same base id keep both items (primary + `-alt`, both quoted) as an unclear conflict pair; correction cues still supersede; same value restated is not a conflict. Question text names both values: `Two different values are stated ("$2,000" and "$5,000") - confirm which.` Answering ("Keep the first/second statement", "Neither") confirms the kept primary; `rerankQuestions` re-ranks on every answer (priority = still-unresolved unblocks, answered cards sink); spec picks the kept/confirmed value. | `src/engine/extract.ts`, `contradictions.ts` (`baseId`), `analyze.ts`, `questions.ts` (`rerankQuestions`), `honesty.ts`, `spec.ts` (`pickConfirmed`, `valueFor`); 10 tests in `value-conflicts.test.ts` (dates, amounts, counts, same-value restated, cue-supersede no regression, re-rank, replay, spec value). |

## 6. Testing and reliability evidence (300 tests, all in-window additions listed)

Run on 27 Dec 2026 against the built app and source: `npm test` → **24 test files, 300 tests passed** (window baseline 157; +143 in-window: 4 exportBrief + 1 spec-lock in `52ffc2e`, 10 value-conflicts in `117c9b1`, 8 treeNav in `305bec6`, 7 unmatched in `38c6ada`, 3 tour in `fda2414`, 7 lexicon-gaps in `594d9c3`, 5 verdict in `55c108c`, 15 Hinglish/Indian-format + 60 adversarial benchmark in `33c65f6`, 9 probe-regression tests in `cae3ba9`, 1 employment-duration regression in `4ab63a4`, 1 real-brief noun regression in `d4afb1b`, 5 negation/plural regression tests in `90aa881`, 3 range/commission/negation-adjacency regression tests in `a21edb4`, 2 polish regression tests in `b5618c2`, 1 empty-state regression test in `61d854f`, 1 chat/software regression test in `53065d1`). A public-corpus run over 172 real job-post and proposal texts from public HuggingFace datasets (27 Dec) recorded 0 crashes, 0 quote violations and 0 nondeterminism (median 1.8ms/input, max 55ms); off-domain posts are declined or cautiously itemised - a control sample, not brief evidence. The same engine over 200 real Upwork client briefs sampled from the public Kaggle corpus (ahmedmyalo/upwork-freelance-jobs-60k, Apache-2.0; brief texts not committed) also recorded 0 crashes, 0 quote violations and 0 nondeterminism; 87% of web briefs produced items (19/150 declined), and the remaining declines were read-verified as hiring ads, a contest invite and marketing posts stating no buildable deliverable; every brief's engine output was read against its full text, which surfaced and fixed spurious-exclusion and plural-matching bugs (`90aa881`). A further 1,729 downloaded texts (HuggingFace pake-freelancer, Naukri and lang-uk samples plus 120 live-scraped Freelancer.com briefs via Apify) ran with the same zero violations; the live-scrape stratum produced items for 120/120 briefs. The 299-brief Kaggle devastator sample (Jan 2022 Upwork) was run and read end-to-end (0 violations; declines read-verified as hiring/writing/map-art gigs with no buildable deliverable stated), surfacing one blank-workspace edge, fixed and pinned. `npm run build` → clean (tsc + Vite). CI (`.github/workflows/ci.yml`: `npm ci`, `npm test`, `npm run build`) green on the public repo, including commit `33c65f6`.

- **Adversarial benchmark (`npm run benchmark`, 60 cases, `src/engine/__tests__/adversarial-benchmark.test.ts`):** 60 hostile/malformed/unicode/chat-log/Hinglish/conflict/empty inputs; each checks no throw, deterministic JSON, valid labels, byte-exact quote offsets, unique item ids, valid conflict targets, non-empty question options, unblocks only existing items and no `NaN`/`undefined` in user-facing text. **60/60 pass.**
- **Hinglish/Indian formats (`hinglish.test.ts`, 15 tests):** `kal tak` / `parso` deadlines and scheduling exclusion, `turant`/`fatafat`, `aap dekh lo`, `thoda sasta`, `wagera`, `lagbhag`, `swiggy jaisa`, `₹` / `Rs.` / `INR` / `rupees` / `hazaar` / `lakh` / `dedh lakh` equivalence and conflict, slash/dash date canonicalisation.
- **Golden set unchanged:** `TOTAL recall=100% precision=57% labels=97% quotes=100%` — no regression from the lexicon or question changes; golden output printed by `golden.test.ts` in CI.
- **Invariants:** every confirmed item's quote slices the request byte-for-byte (`quoteSlices`); reply provenance evidence === option text and slices the reply (invariant 1b); honesty sweep over all fixtures; determinism (same input ⇒ identical JSON); security suite (9 tests: forged share payloads cannot inject labels, oversized/hostile inputs stay graceful and deterministic); 34 edge-case tests; 22 fixture cases with stress regressions; spec tests (10); share tests; journey tests.
- **Normal-use browser journey (`npm run journey`, `scripts/journey.mjs`, Playwright + Chromium):** full path at **1280x900 and 390x844** — fresh load → dismiss hint → paste a request with a real $2,000/$5,000 value conflict and a relative deadline → Review → verdict box open → 11 tree nodes, 1 roving tabindex, 1 conflict + 5 depends connectors inside bounds, no horizontal overflow → ArrowDown moves focus, Enter pins the source span → answer "Keep the first statement" + "Give a calendar date for delivery" → transcript shows 2 answers → edit a field → Download `.md` contains `## Decisions`, `### Client answers`, both answers, the edit and both conflicting amounts → Copy client answer link opens `#client=…` view with no errors → reload keeps answers + edit → Clear, reload clean → paste a Hinglish request (`Budget ₹50,000. Budget 60 hazaar. Website kal tak chahiye.`): conflict question + calendar-date question render with no overflow → mobile touch-target pass (0 controls under 44px) → reduced-motion pass. **All checks pass, 0 console/page errors, 0 axe violations** (see `testing/E2E.md`).
- **Accessibility — axe-core 4.14.1, WCAG 2.1 A/AA tags:** first run found 43 colour-contrast failures (muted text 2.3–4.44:1 on paper/white/tinted chips) and a favicon 404. Fixed: muted classes moved to `text-slate-600` / `text-stone-600`, inline SVG favicon, meta description. Re-run: **0 violations** on the loaded workspace and on the client view, desktop and mobile. Details + still-manual items in `testing/a11y.md`.
- **Browser smoke (`npm run smoke`):** live URL renders trust strip, spec chip, tree nodes, client-link button; screenshot `docs/smoke.png`.

## 7. Privacy, security, accessibility, responsible design

- **Privacy:** zero network calls; PII masked on-device before analysis (emails, Indian phone formats, UPI handles, self-introduced names) with same-length tokens so offsets stay byte-exact; state only in one localStorage key; Clear wipes it; no accounts, no telemetry, no third-party scripts.
- **Security:** client text is untrusted — Markdown export escapes `& < >`; `#client=` share payloads are validated (forged payloads cannot inject labels; tested); oversized/hostile inputs degrade gracefully and deterministically (9 security tests); no API keys or server to leak.
- **Accessibility:** semantic buttons/labels, visible focus ring on tree nodes and controls, roving-tabindex keyboard tree navigation (Arrow/Home/End/Enter), text status chips (not colour alone), contrast fixed to >= 4.5:1, 390px no horizontal overflow; axe 0 violations. Touch targets: on coarse pointers every visible control is at least 44x44 (WCAG 2.5.5) — 0 undersized targets measured in the journey after the fix (64 before). `prefers-reduced-motion: reduce` neutralises transitions in CSS and switches smooth scrolling to instant (asserted in the journey). Still pending manual check (not claimed): screen-reader announcement order.
- **Responsible design:** deterministic engine, no LLM: invented facts are structurally impossible because every label is checkable against the source text; "Brief completeness" is explicitly not "project success"; assumptions are logged decisions, never silent; client-rejected values are marked rejected in the verdict; unmatched clauses stay visible instead of being dropped; no dark patterns or fake urgency.

## 8. Usability and real-world fit

- **60-second judge path:** open live link (no login) → sample chip or paste → tour if wanted → tree with connectors and keyboard nav → answer a card → verdict box → export. Everything above is one scroll-free flow on desktop and fits 390px with no horizontal scroll.
- **Friction reduced in-window:** first-visit hint + guided tour (`?tour=1` auto-loads the bakery sample), plain-language "Ready to quote?" box, "Not captured as items" tray with one-click out-of-scope, relative timelines turned into exact-date questions, contrast raised across the UI.
- **Human testers:** **PENDING — no human participant sessions have been run; no participant quotes or scores are claimed or fabricated.** The kit is ready at `testing/TESTER_INVITE.md` / `USER_TESTING_KIT.md`; sessions are scheduled for the evening of Mon 28 Dec if testers are available before the freeze. R3 submission evidence here is automated only (300 tests + browser journey + axe), stated as such.

## 9. APIs, models, datasets, libraries, templates, external services

- **Runtime APIs / AI models / external services: none.** Product makes no network call.
- **Datasets: none external.** `lexicon.json` (now incl. relative timeline, commercial-risk and elastic-scope entries) and `specs/*.json` are authored in-repo.
- **npm libraries (from `package.json`):** runtime `react` ^19.1.0, `react-dom` ^19.1.0; build/test `vite` ^7.0.0, `@vitejs/plugin-react` ^5.0.0, `typescript` ^5.8.0, `vitest` ^3.2.0, `tailwindcss` ^4.1.0 + `@tailwindcss/vite` ^4.1.0, `@types/react`, `@types/react-dom`, `playwright-core` ^1.66.1, and **`axe-core` ^4.14.1 (dev-only, added in-window)**. All MIT/Apache-2.0.
- **Templates:** Vite + React starter used as scaffolding (disclosed).
- **AI assistance (disclosed per rules):** AI agents used for research summarisation, competitor-corpus analysis, drafting and pair-programming during the build windows. All product code is original work committed in-window; history is not backdated.

## 10. Known limitations and realistic roadmap

**Known limitations (stated honestly):**

1. **No human tester sessions yet.** Automated evidence only (300 tests, browser journey, axe); the manual screen-reader announcement-order pass has not been run.
2. **Lexicon is a rules/data layer, English-first** with a Hinglish/Indian-format pack (pattern/data coverage, not semantic understanding; other Indian languages are not covered); unseen phrasings fall to asks/missing (never to invented facts); golden precision is **57%** (recall 100%) — extra decision items are intentionally shown rather than hidden.
3. **Value-conflict detection is deterministic pattern matching**, not semantic reasoning: same-base value pairs only; it can miss paraphrased conflicts or flag a genuine re-statement if values differ in form.
4. **Spec lock is a SHA-256 digest of local content** (values + decision ledger), not a qualified e-signature and not server-timestamped; blockchain/notary anchoring is out of scope.
5. **Single-browser local state only:** no accounts, team sharing, project history or version diffs; multiple devices do not sync; Markdown is the only export format.
6. **Mobile polish:** no horizontal overflow at 390px and touch targets meet 44x44 on coarse pointers, but mobile layout is single-column and hand-held ergonomics have not been tested with people.
7. **Accessibility manual audit partly pending** (screen-reader announcement order); automated axe, touch-target and reduced-motion checks are clean but not a substitute for a screen-reader pass.

**Realistic roadmap:**

- **Next 2 weeks:** run 3 human tester sessions with the kit and fix the top friction; complete the manual screen-reader pass; add labelled examples to lift golden precision toward 70% without losing recall.
- **Next 1–2 months:** versioned briefs + scope-drift diff built on the existing ledger; opt-in LLM-assisted extraction *behind* the deterministic quote-verification gate (verification never delegated); native-speaker-reviewed expansion of the Hinglish pack and one more Indian language.
- **3–6 months:** optional end-to-end-encrypted sync for teams (server store only when users ask), contract/invoice export templates from the same confirmed items, and integrations (e.g. email/WhatsApp paste) only after tester evidence shows they are the bottleneck.

## 11. Participant and contribution details

| Member | Role | Contribution |
|---|---|---|
| Dhanush Sai Reddy D (solo) | Product / Research; Design / UI-UX; Frontend; Testing | Defined the problem and workflow, researched and documented evidence, designed and built the engine and React UI, wrote tests + browser journey + accessibility audit, and deployed the demo. All R3 commits above are his. |
| AI agents (disclosed per rule 7) | Research aid + pair programmer | Competitor-corpus analysis, drafting, pair-programming and test authoring assistance; product code is original team work from the build window, committed in-window. |

No other participants contributed; no human testers have participated at submission time (see §8).

## 12. Rubric mapping (self-assessment, evidence-first)

| Criterion | Pts | Where evidenced | Self-check |
|---|---|---|---|
| Completeness of the product | 25 | §3 ten-step workflow; live demo; unmatched tray; tour; verdict; spec lock; client link | Complete end-to-end, no login, offline, 390px |
| The three improvements delivered | 20 | §5 table; commits `52ffc2e`, `117c9b1`, `305bec6`; tests + browser checks | All three R2 promises delivered in-window |
| Reliability under normal use | 20 | §6: 300 tests incl. 60-case adversarial benchmark, golden unchanged, journey 1280/390 all pass, 0 console errors, CI green, security/determinism/invariants | Automated evidence strong; human testers pending |
| Usability and real-world fit | 20 | §3, §8, `testing/E2E.md`, `testing/a11y.md`; tour, verdict, exact-date questions, Hinglish/Indian formats, axe 0 violations, 44px targets, reduced motion | Strong guided path; manual screen-reader pass pending |
| Documentation and roadmap | 15 | §10; `README.md`, `DESIGN.md`, `docs/CONTRACTS.md`, `docs/THREAT_MODEL.md`, `ENGINE_SPEC.md`, `TREE_VIEW_SPEC.md`, `testing/E2E.md`, `testing/a11y.md`, `analysis/R3_*.md` | Honest limits + dated, costed roadmap |
