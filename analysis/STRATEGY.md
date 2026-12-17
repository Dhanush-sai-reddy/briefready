# Better Strategy — after reading the top competitor repos + live sites

Coordinator, 2026-12-17. Based on code reads of `ggoswami777` (★11), `Aman-2311` (★3), `Utkarshbyte` (★3), `vaishnavi-codes07` (★3) and the live-site sweep (`REPO_LANDSCAPE_ONLINE.md`).

## 1. What reading the actual code showed

| Repo | Idea worth taking | What it costs them |
|---|---|---|
| **ggoswami777** ★11 | `quoteVerifier.ts`: normalises curly quotes/dashes/zero-width + NFC **with an offset map back to the raw string**; failed quote → item demoted to missing (never shown as confirmed); guardrail counters (`quotesChecked`, `quotesRejected`, `itemsDegraded`) exist as first-class output; golden-set eval with accuracy rates | LLM-dependent core (Groq key), Next.js + Postgres API monorepo, "API Offline" badge visible on the live site |
| **Utkarshbyte** ★3 | `evidence_validator.py`: finds **all** occurrences of a quote; if a quote appears **more than once** → confirmed is demoted to unclear ("quoted phrase appears multiple times"); evidence spans stored with `multiple_matches`; verified/manual/out-of-scope badges in the brief | FastAPI + auth + DB + Gemini; backend failure points |
| **Aman-2311** ★3 | `data/checklists.json`: each decision has **why it matters**, weight/priority, keywords, a natural `ask` line and **2–4 concrete answer options**; `projectTypes` + `featureTriggers` make the checklist adapt to the project type (bakery vs app) and to features (commerce → payment questions) | Next.js + scope-change workflow, unbounded scope, 8 MB repo |
| **vaishnavi-codes07** ★3 | lean 6-file static app, scope-creep check, shareable question link | no tests; static only |
| **NetRunnerXD** (live) | the agent emails the client and loops to sign-off | requires email + Supabase + LLM; not doable offline |
| **shinchxn** (live) | three privacy modes (AI, PII mask, local offline) | extra complexity; privacy is table stakes |

**The pattern:** the top of the field is converging on LLM + guardrails. Their trust story is *claims* ("exact substring lock") plus a few checks; almost none expose a **per-item, human-readable proof**. Our deterministic engine already has real offset-verified quotes, and our tree + receipts + ledger is still unique online — but we are leaving three cheap wins on the table that top repos already ship.

## 2. The strategy: "Proof, not promises" — three upgrades that are cheap, visible, and defensible

Keep the build lean (no backend, no auth, no LLM, no doc ingestion). Do these instead, in order:

### S1 — Trust strip + quote hardening (borrow ggoswami777 + Utkarshbyte)
- Extend `normalize.ts`: NFC, curly→straight quotes, en/em dash→hyphen, zero-width strip, **with offset map back to the original string** (ggoswami's exact approach). Verify quotes on the normalised text and emit original offsets → survives smart quotes pasted from WhatsApp/Word.
- In `verify.ts`: if the same verified quote occurs more than once in the request, mark the item `unclear` with reason "quoted phrase appears more than once — confirm which one" (Utkarsh rule). Store all match spans.
- Add a **Trust strip** at the top of the results: `12 items · 7 quotes verified at exact offsets · 0 quotes rejected · 1 assumption logged`. Counters come free from the engine (add `stats.quotesVerified`, `quotesRejected`, `multipleMatchDemotions`).
- Why: every competitor *says* "nothing invented"; we show the count. Directly strengthens R1 "no invented facts" + R2 reliability.

### S2 — Question cards with why + options (borrow Aman-2311)
- Extend each `decisionCategories[]` entry in `lexicon.json` with: `why` (one line why this decision matters), `options` (2–4 short client-ready answers, e.g. deadline: "Within 1–2 weeks / 3–4 weeks / fixed date / flexible"; budget: "fixed budget / hourly / open"; acceptance: "client sign-off / checklist / staged review").
- Render each question card as: `[priority badge "Unblocks N items"] question` + `Why: …` + `Suggested answers: chip-chip-chip` + copy button. Copy-all stays Markdown.
- `featureTriggers` (light version): suppress `decision.payment` unless the text mentions shop/payment/sell/cart/checkout/booking/donation; suppress `decision.tech` on trivial requests? (keep tech last, always).
- Why: makes the question pack **ready to send** (R1 need: "a question list ready to send"), distinguishes from 500 open-ended question lists, and is a data-only change in `lexicon.json` + `QuestionPack.tsx` — no engine architecture change.

### S3 — "Unblocks" preview in the tree (our own lane, 1 screen)
- When a user hovers a question card (or node), highlight in the tree every node it unblocks; when they `Accept assumption`, animate/show the dependent nodes that become answered (`dependsOn` edges driven).
- Add a small `Show why this node exists` toggle? No — receipts are already always visible.
- Why: turns the requirement tree from a static diagram into the one interactive thing no competitor has. 20–30 min of React; pure data from `graph.ts`.

### S4 — Demo & submission framing (free)
- Sample chips (3): **"Bakery website (real client request)"** = our r1 probe (gives content responsibility, payment, "maybe online ordering" hedge, budget), **"Blog: yes then no"** = f3 contradiction, **"Concrete request"** = f2. Drop "modern website quickly" as the first chip (judges have seen it 500 times; keep it third or under a "Classic" label).
- Landing headline: *"Not a card list. A requirement tree where every line quotes your client."* Three proof bullets: tree with conflict edges · why-receipt + decision ledger · exact-offset quote verification (with count).
- README leads with the live gap numbers (tree 6/495 READMEs; no live app leads with tree/receipts per `REPO_LANDSCAPE_ONLINE.md`), then the 3 upgrades above.

## 3. What NOT to do (read from the field)
- Do not add LLM-only features, auth, DB, doc ingestion (PDF/WhatsApp), voice, or a 192-tool suite — these are the top repos' bloat and failure surface (abhiyadavj2006, shubham392007, hridaydedhia).
- Do not claim offline/deterministic as novelty — shinchxn already sells a 100% Local Offline mode; call it "private by design".
- Do not chase scope diff / version history in R2 (Utkarshbyte + Aman-2311 own it; it doubles UI work). Mention as roadmap only.
- Do not touch `git` from both agents (I reset my own commit; SUBQ commits are fine).

## 4. Execution order (when user says go)
1. S1 quote hardening + Trust strip (engine + test: smart quotes, multiple-occurrence demotion; ~20 min).
2. S2 lexicon `why` + `options` + question cards (+ payment trigger) (~25 min).
3. S4 landing copy/sample order + README framing (~10 min).
4. S3 unblocks preview in the tree if time (~25 min).
5. Deploy static (Vercel or `vite preview` fallback), run USER_TESTING.md with 3 people, record results.
