# BriefReady

Not a card list. A requirement tree where every line quotes your client, and every decision is recorded.

Live demo: https://dhanush-sai-reddy.github.io/briefready/ (open, no login)

## Judge quick-start (60 seconds, no walkthrough needed)

1. Open the live link — the app loads offline-capable, no login, no network call. Click **Take the 60s tour** or open `?tour=1` for six spotlit steps over the real UI.
2. Click the **"Bakery website (real client request)"** sample chip.
3. Expect: a requirement tree with Confirmed / Unclear / Missing labels; every confirmed line carries the client's verbatim quote with character offsets and a why-receipt; the trust strip reads "12 items · 6 quotes verified at exact offsets · 0 rejected".
4. Look at the tree: **red conflict connectors** arc out on the right, **dashed depends-on connectors** arc in on the left. Focus a node and press **ArrowDown / ArrowUp / Home / End** to move; **Enter** pins the quoted source span in the source panel.
5. Read the **"Not ready to quote yet"** verdict box — it names the price-changing decisions still open (Budget, Page count, Key features, Delivery date, Definition of done, Payment terms). It updates as cards are answered.
6. Hover a question card — the tree nodes it unblocks highlight; questions are ordered by impact and **re-rank live as answers arrive**. Value conflicts name both values (try pasting `We need a website. Budget is $2,000. Budget is $5,000.` — then answer the card). Relative deadlines like "tomorrow" or "eod" ask for an exact calendar date; "etc / and more" and "unlimited revisions / revenue share" are flagged.
7. Click an option chip on a question — the label flips to Confirmed with "From client reply" provenance and the answer is logged. Click **Accept as confirmed** on an unclear node — the assumption is logged in the decision ledger, never silent. **Run self-audit** re-runs every request-backed label without its quote and reports what collapses.
8. Export with **Copy brief** / **Download .md** — the Markdown always contains a **`## Decisions`** section (Client answers, Accepted assumptions, Spec assumptions, Your edits) and **`## Clauses not captured`** for clauses that matched no item (mark them out of scope or restore them in the tray).
9. Or click **Copy client answer link** and send it to the client: they tap answers on their phone (no login, questions travel inside the link itself) and copy back a numbered reply. Paste it into **Import client reply** — matched labels flip to Confirmed with "From client reply" provenance. Client contact details (email/phone/UPI) in any pasted request are hidden on your device before analysis.
10. Open the **spec** tab: the spec lock lists the decisions it rests on and its SHA-256 digest covers them.

![BriefReady analysing the bakery sample: requirement tree with verified quotes, why-receipts, and the source panel](docs/bakery-demo.png)

R3 tree screenshots: `docs/r3-tree-desktop.png`, `docs/r3-tree-mobile.png`.

Offline fallback: `npm ci && npm run build && npm run preview` — everything above works with the network unplugged (that is the privacy story, not a limitation).

## The three improvements this build is judged on

1. **Requirement tree with drawn edges + keyboard navigation** — the primary view is a tree (deliverables → features / constraints → dates → responsibilities → open decisions) with SVG connectors between measured node boxes: conflict arcs in red on the right, dashed depends-on arcs on the left, resize-aware and 390px-safe. Roving tabindex gives one tab stop; arrows/Home/End move focus and selection; Enter pins the source span.
2. **Why-receipts + decision ledger** — every Unclear or Missing label carries a reason and the span that triggered it; accepting an assumption, editing a field, answering a chip, importing a reply or assuming a spec value is recorded. The ledger is exported as `## Decisions` in the `.md` brief and surfaced in the spec lock (`decisions` in the lock payload, covered by the digest).
3. **Contradiction-aware question pack** — questions are generated from conflict edges (polarity **and value conflicts**: two different dates, amounts or counts keep both values and name both in the question), ordered by how many items they unblock, and **re-ranked live** after every answer. Unclear relative timelines get an exact-date question.

Also shipped: unmatched-clauses tray (nothing silently dropped), "Ready to quote?" verdict box, guided tour (`?tour=1`), value conflicts for dates/amounts/counts, commercial-risk and elastic-scope vague-term entries, **Hinglish/Indian-format support** (`₹65,000` / `Rs 65,000` / `50 hazaar` / `1.5 lakh` / `dedh lakh` / `₹1,50,000` canonicalised; `15/03/2026` == `15 March 2026`; `kal tak`, `parso`, `turant`, `aap dekh lo`, `thoda sasta`, `wagera`, `lagbhag`, `swiggy jaisa` flagged; Hinglish scheduling talk excluded), exact-offset quote verification with a trust strip, the Honesty Loop (answer chips, byte-verified reply provenance, challenge/restore preview, computed self-audit), zero-server client answer link, spec validator + lock, PII masking on-device, smart-quote/dash folding with an offset map.

Offline operation is a **privacy choice**, not a novelty claim: client messages stay in the browser.

## Privacy

The analysis runs entirely in your browser with no network call. This is a **privacy choice** (client messages stay on your machine), not a novelty claim. Pasted text is kept only in local storage, and the Clear button removes it. PII (email, Indian and international phone formats, UPI handles, self-introduced names) is masked on-device before analysis with same-length tokens so quote offsets stay byte-exact. Markdown export escapes HTML metacharacters; forged `#client=` payloads are rejected.

## Testing and reliability

- `npm test` — Vitest, **323 tests in 26 files**: fixtures (22 cases), invariants, edge cases, determinism, golden-set harness (15 labelled cases; prints `TOTAL recall=100% precision=92% labels=100% quotes=100%` (precision over asserted items; all-item incl. missing-decision checklist 59%)), honesty loop + invariant sweep, value conflicts, lexicon gaps, Hinglish/Indian formats (18 tests), adversarial benchmark (60 cases), probe regressions (29 tests), unmatched clauses, tree layout/navigation, tour, verdict, spec lock, share payloads, security suite (9 tests: forged share payloads, oversized/hostile inputs), international PII masking (11 tests), decision ledger UI (2 tests) and export completeness (1 test).
- `analysis/GOLDEN_SET.md` — labelled cases, scoring definition, and the 28 Dec precision repair (real FPs fixed, g7 annotation aligned, precision denominator excludes the missing-decision checklist; residual extras documented).
- `analysis/TERM_AUDIT.md` — term audit over 2,265 pasted texts across every corpus/fixture: what each deliverable/feature term means, the job-ad gate and context ignores that cut non-decision matches 3,342 → 1,983 (−40.7%), and the remaining known noise.
- `npm run benchmark` — the 60-case adversarial benchmark alone (hostile/malformed/unicode/Hinglish inputs; no throw, deterministic, byte-exact quote offsets, valid labels, no NaN/undefined leaks).
- `npm run journey` — Playwright normal-use browser journey + **axe-core WCAG 2.1 A/AA audit** at 1280x900 and 390x844: paste → review → tree connectors + keyboard nav → answer chips → edit → download `.md` with `## Decisions` → client answer link → reload persists → clear → reload clean → Hinglish request (conflict + calendar-date question). Result on 27 Dec 2026: all checks pass, 0 console/page errors, **0 axe violations** on the loaded workspace and client view, 0 touch targets under 44px at 390px, reduced-motion honoured (`testing/E2E.md`, `testing/a11y.md`).
- `npm run tour` — Playwright guided-tour check at 1280x900 and 390x844: 6 steps, Next/Back/Done/Escape/Skip, spotlight/card bounded and non-overlapping, 0 console errors (122 checks).
- `npm run smoke` — quick live-build smoke check (`docs/smoke.png`).
- `npm run build` — TypeScript typecheck + production build.

## How it works

- `src/engine/` — pure TypeScript, no DOM, no network. Normalises the request, segments it, extracts candidates with `lexicon.json`, verifies every quote against the original text, classifies, detects contradictions and value conflicts, builds the graph, then questions, spec validation and coverage.
- `src/ui/` — React + Tailwind single page. Tree view with SVG connectors (primary), list view, source panel, question pack, editable brief, verdict box, spec tab, export bar, guided tour, client answer view.
- `fixtures/requests.json` — the fixture suite the engine is tested against.
- `lexicon.json` — rules as data: vague terms (style, speed, hedges, relative timelines, commercial risk, elastic scope), deliverable nouns, decision categories.
- `specs/*.json` — per-project-type spec schemas.
- `docs/CONTRACTS.md`, `docs/THREAT_MODEL.md`, `ENGINE_SPEC.md`, `TREE_VIEW_SPEC.md` — invariants, threat model and design contracts.

Core invariant: a Confirmed item **must** have a verbatim quote that matches the original request at the recorded offsets; otherwise it is demoted to Unclear. Missing items always read "To be confirmed".

## Run

```bash
npm install
npm run dev      # app
npm test         # engine + UI tests
npm run build    # typecheck + production build
npm run benchmark # 60-case adversarial benchmark
npm run journey  # Playwright journey + axe audit against a preview build (BASE_URL default http://localhost:4173/)
npm run smoke    # smoke test against live URL or BASE_URL
```

## Disclosures

- Vite + React starter boilerplate was used as scaffolding.
- AI assistance was used for research summarisation, competitor-corpus analysis, drafting and pair-programming during the build windows (disclosed per rules).
- No integrations and no datasets ship with the app; the only runtime input is the text you paste (public corpora were used only for offline evaluation). `axe-core` is a dev-only dependency used by the journey script.
- Known limits: no human tester sessions yet (automated evidence only); the lexicon is English-first with a Hinglish/Indian-format pack (pattern/data coverage, not semantic understanding; other Indian languages are not covered); golden precision is 92% on asserted items (recall 100%, labels 100%; all-item 59% when the structural missing-decision checklist is counted as output); the spec lock is a local SHA-256 digest, not a qualified e-signature; local single-browser state only; the manual screen-reader announcement-order pass is pending (automated axe, touch-target and reduced-motion checks are clean). Full list and roadmap: `R3_SUBMISSION.md` §10.
