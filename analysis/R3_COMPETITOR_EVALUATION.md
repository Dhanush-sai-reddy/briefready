# R3 Competitor Evaluation + Adopted Gap-Closing Plan (26 Dec 2026, pre-window)

Planning only. Nothing in this document is coded before the R3 window opens
(Sat 26 Dec 23:59 IST). Sources actually read:
- `sweep/` — 5 rival clones: Dhakshin16 (Spec Sense), John-Varghese-EH
  (No Receipt No Fact), venkatasaiaitha-dotcom (Problem Solvers),
  haldkardevansh-76, swiftcoder0 — READMEs, PDFs, engine source.
- Corpus: 1,073 `briefready` repos on GitHub (26 Dec); 6 pushed today cloned
  and inspected (0–59 tests; none with tree/ledger/challenge loop).
- `BriefReady_Problem_Statement.docx.pdf` — official R3 rubric + submission list.
- Our own repo: 157 tests, `lexicon.json`, `chatlog.ts`, engine, UI.

## 1. Scoring basis (official R3 rubric)

| Criterion | Pts |
|---|---|
| Completeness of the product | 25 |
| The three improvements delivered | 20 |
| Reliability under normal use | 20 |
| Usability and real-world fit | 20 |
| Documentation and roadmap | 15 |

Rule 21: the 20 "improvements" points are measured against the three
improvements *our R2 submission named*:
1. Draw conflict/dependency edges as visible connectors between tree nodes +
   keyboard navigation of the tree.
2. Make the ledger exportable with the brief ("Decisions" section in the .md
   export) + surface it in the spec lock.
3. Extend conflict detection beyond polarity to **value conflicts (dates,
   amounts)** + let an answered conflict re-rank the question pack live.

## 2. Projected R3 scorecard (honest, after a clean window)

| Criterion | **Us** | Dhakshin | John | swift | Venkata | haldkar |
|---|---|---|---|---|---|---|
| Completeness /25 | 24 | 24 | 24 | 18 | 20 | 15 |
| Named improvements /20 | 19 | 14 | 13 | 8 | 12 | 8 |
| Reliability normal use /20 | 20 | 18 | 19 | 16 | 15 | 8 |
| Usability + real-world fit /20 | 17 | 19 | 17 | 15 | 15 | 17 |
| Docs + roadmap /15 | 14 | 14 | 14 | 11 | 13 | 8 |
| **Total** | **94** | **89** | **87** | **68** | **75** | **56** |

Why:
- **Named improvements:** only Dhakshin even has a public R3 list; John's README
  has none; swift/venkata/haldkar have none. Dhakshin's three (server-store
  signed baseline, versioned change requests with price/schedule estimates,
  audio transcription + Devanagari/Tamil lexicons) are three new stacks for a
  solo dev in 72h, and F18/F20 were built 22 Dec (rule 01 → must extend).
- **Reliability:** we have 157 tests incl. invariants + golden harness; Dhakshin
  95 unit/bench + 23 e2e; John ~125 `it(` lines / 14 suites; swift 15 test files;
  Venkata 32; haldkar 0.
- **Usability:** Dhakshin leads (tour ?tour=1 + 84s video + axe WCAG AA scan);
  we adopt the tour and a11y scan to close the gap. None of the five has a
  completed human study (Dhakshin "not yet run"; Venkata "Open — not yet
  conducted") — this is winnable with 3 real testers.
- **Completeness:** ours has the unique spec validator + lock + Honesty Loop +
  mentioned panel; missing WA speaker attribution, unmatched-clause tray,
  scope-drift diff (adopted below).

## 3. Feature matrix (what they have vs us)

Legend: ✅ ours, 🔶 partial, ❌ missing, — not applicable.

| Capability | Us | Dhakshin | John | Venkata | haldkar | swift |
|---|---|---|---|---|---|---|
| Deterministic offline engine | ✅ pure TS, no LLM | 🔶 rules + Gemini hybrid | 🔶 scanner + LLM hybrid | ✅ rules | ✅ rules | 🔶 rules + optional AI |
| Requirement tree with edges | ✅ (badges today → drawn in R3) | ❌ card list + conflicts panel | ❌ | ❌ | ❌ | 🔶 ScopeMap graph |
| Why-receipts (reason + triggering span) | ✅ every label | ✅ | ✅ | ✅ rule IDs + modifiers | ✅ | ✅ |
| Decision ledger + accepted assumptions | ✅ + Honesty Loop | 🔶 assumption register w/ quoted approval | 🔶 saved audits | 🔶 override badge | ❌ | 🔶 approvals |
| Honesty Loop (challenge / self-audit / reply provenance) | ✅ **unique** | ❌ | ❌ | ❌ | ❌ | ❌ |
| Spec validator + machine lock | ✅ **unique** | ❌ | ❌ | ❌ | ❌ | ❌ |
| Contradiction detection (polarity) | ✅ | ✅ both quotes paired | ✅ | ✅ | ✅ | ✅ |
| Value conflicts (counts) | ✅ R2 | ✅ timeline change-of-mind | 🔶 heuristics | ✅ | ❌ | ❌ |
| Value conflicts (dates/amounts) | ❌ → R3 P0 | ❌ | ❌ | ❌ | ❌ | ❌ |
| Question pack prioritised by unblocks | ✅ | ✅ | ✅ P0/P1 | ✅ categories | ✅ checklist | ✅ |
| Client answer link (zero-server) | ✅ | ✅ | ✅ `#brief=` proof link | ❌ | ❌ | 🔶 Supabase links |
| WhatsApp chat export: speaker attribution, client-only | ❌ → adopt A1 | ✅ headline | ✅ import | ❌ | ❌ | ❌ |
| Chat chrome blanking (offsets safe) | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Hinglish/Tanglish + Devanagari digits | ✅ | ✅ + gloss; R3 native scripts | ❌ | ❌ | ❌ | ❌ |
| PII masking (same-length) | ✅ email/phone/UPI/names | ✅ | ✅ email/phone/link/address | ❌ | local only | ❌ |
| Unmatched clauses never silently dropped | ❌ → adopt A2 | ❌ | ❌ | ✅ headline | ❌ | 🔶 |
| Guided tour / onboarding | ❌ → adopt A3 | ✅ `?tour=1` + video | 🔶 screenshots + landing | ❌ | ❌ | 🔶 product tour |
| Readiness / "ready to quote?" verdict | 🔶 coverage % → adopt A6 | ✅ ready-to-quote verdict | ✅ 6 pillars score | ✅ | ✅ 38/100 "don't start" | ✅ signals |
| Expanded ambiguity classes + commercial risk | 🔶 8 vague terms → adopt A4 | 🔶 | ✅ 8 classes | 🔶 10 decisions | ✅ | ✅ |
| Relative timelines (tomorrow, eod, this week) | 🔶 missing some → adopt A4 | ✅ | ✅ | ✅ | ✅ | ✅ |
| Typo suggestions | ❌ | ✅ | ✅ | ❌ | ✅ | ❌ |
| Design tokens (hex/fonts) | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Scope drift / change order | ❌ → adopt A7 (P2) | ✅ + R3 versioned | ✅ | ❌ | ❌ | ❌ |
| Browser extensions | ❌ | ❌ | ✅ 4 stores | ❌ | ❌ | ❌ |
| Voice/OCR input | ❌ | R3 promise | ✅ Whisper/Vision | ❌ | ❌ | ❌ |
| Generative visual preview | ❌ | ❌ | ❌ | ❌ | ✅ 6×3 archetypes | ❌ |
| Browser e2e + axe a11y | 🔶 smoke only → adopt A5 | ✅ 23 Playwright + axe AA | 🔶 | ❌ | ❌ | ✅ browser harness |
| Tests | **157** | 95 + 23 e2e | ~125 | 32 | 0 | 15 files |
| Real human tester sessions | ❌ | ❌ not run | ❌ | ❌ not conducted | ❌ | ❌ |

## 4. Per-rival verdict + what we take

### Dhakshin16 — Spec Sense (89): strongest rival, still beatable
Built: evidence-locked rules+Gemini engine, quote firewall, Hinglish/Tanglish
with gloss, WhatsApp Android/iPhone export parser with speaker guess
(`src/lib/engine/chat.ts`), client answer link, scope-creep check, readiness
verdict, tour+video, 23 Playwright e2e incl. axe WCAG AA.
Sloppy: R3 promises are three new infra stacks (server store, rate-based price/
schedule estimation, audio transcription + Tamil/Devanagari lexicons); his own
deployed static build has "AI mode unavailable" and his study kit says "not yet
run"; F18/F20 were 22 Dec pre-window.
**Take from him:**
- **A1 WhatsApp speaker attribution** — his `chat.ts`: Android
  `12/12/24, 10:15 pm - Ramesh: hi` + iPhone `[12/12/24, 10:15:32 PM] Ramesh: hi`,
  speaker guess by ask-words (`need|want|chahiye|venum|website|budget|...`),
  blank non-client message bodies to same-length spaces (offsets stay valid),
  timeline spans with both dates, media/voice/deleted flags.
- **A3 guided tour** (`?tour=1` + first-run steps).
- **A5 axe/Playwright e2e** (a11y scan + mobile 390px).

### John-Varghese-EH — No Receipt No Fact (87): distribution-heavy, LLM-first
Built: Next.js 16 hybrid dual engine (LLM + deterministic scanner), exact
substring verifier, PII scrubber, scope drift + change order, `#brief=` proof
links, 4 browser extensions, voice dictation/Whisper/OCR, design-token
extractor (`src/domain/design-tokens.ts`), rate limiting/SSRF/injection
fencing, ~125 tests.
Sloppy: no public R3 promise list at all (rule 21 mapping impossible); LLM-first
needs keys (fails offline without scanner fallback); huge surface.
**Take from him:**
- **A4 ambiguity classes** — `src/domain/scanner.ts`: 8 categories incl.
  commercial_risk (`revenue share`, `free mockup`, `unlimited revisions`,
  `after we raise`) and relative timelines (`tomorrow`, `this week`, `eod`,
  `end of day`, `right away`). Add as lexicon data.
- **A7 scope drift** (P2) — diff follow-up message vs baseline → new / changed /
  contradicts / answered with quotes + copy-ready change-order reply.
- **A8 design tokens** (P2) — hex/rgb/hsl colors + font families as confirmed
  constraints (website briefs).

### venkatasaiaitha-dotcom — Problem Solvers (75)
Built: rule engine 10 decisions, side-by-side verbatim review with toggleable
highlights, unmatched-clauses tray, human overrides (must cite quote or note),
3 tone presets, invariant check `0 unsupported confirmed`, 32 tests, good docs.
Sloppy: no R3 promise section, no WA/links/tree/ledger; tests thinner.
**Take from him:**
- **A2 unmatched clauses tray** — clauses that match nothing stay visible
  (can be marked out of scope) so nothing is silently dropped. Directly
  strengthens the PS line "without silently inventing/dropping".

### swiftcoder0 (68)
Built: vanilla JS 0-dep, ScopeMap visual graph (`scope-map.mjs`, SVG routes),
optional Supabase cloud accounts + guest localStorage, 15 test files incl.
browser harness/live smoke, product tour. No R3 list. **Take:** visual graph
is what our R3 P0 connectors already deliver → no extra work; keep an eye on
ScopeMap as validation of our drawn-edges direction.

### haldkardevansh-76 (56)
Built: rule analysis + rule-based generative visual previews (6 archetypes × 3
variants), X-ray highlight incl. typo suggestions, readiness "38/100 — don't
start" score, checklist tabs, corrected prompt with `[TO BE CONFIRMED]`,
answers loop, 5 themes. 0 tests. No R3 list.
**Take:** **A6 verdict box** phrasing ("which price-changing decisions are
open" → "not ready to quote yet" done via existing stats/decisions, cheap),
and optionally **A9 typo suggestions** (P2) if time.

## 5. Adoption plan → build inside window (hours estimates)

### P0 — the named three (20-pt contract, non-negotiable): ~11h
| # | Item | Files | Est |
|---|---|---|---|
| P0-1 | **Imp 2:** ledger export + spec lock surfacing. `.md` gets "## Decisions" from `brief.ledger` (option, provenance, timestamp) + accepted assumptions; `digestOf` includes ledger digest so the lock attests decisions; invalid still returns null. Tests: Decisions section iff ledger non-empty; digest changes when ledger changes. | `src/ui/exportBrief.ts`, `src/engine/spec.ts`, `src/engine/__tests__/`, `src/ui/__tests__/` | 2h |
| P0-2 | **Imp 3:** date & amount value conflicts + live re-rank. Two different dates/amounts for the same slot without correction cue → both values quoted, first demoted ambiguous (mirror count logic r33). Conflict question offers both values explicitly; answering a conflict drops/reranks answered cards live (verify import + answer paths). Tests incl. golden unchanged check. | `src/engine/extract.ts`, `src/engine/contradictions.ts`, `src/engine/questions.ts`, `src/engine/analyze.ts`, tests | 4h |
| P0-3 | **Imp 1:** drawn connectors + keyboard nav. SVG overlay between node DOM rects for conflict (rose, solid) and dependsOn (slate, dashed) edges; recompute on resize/scroll/layout; simplify or hide under 390px horizontal scroll; roving tabindex + ArrowUp/Down move nodes, Enter selects/pins (reuse `onSelect`); all existing buttons stay Tab-reachable. Screenshot desktop+390. | `src/engine/graph.ts` (connector helper), `src/ui/components/BriefTree.tsx`, `TreeNode.tsx`, `styles.css`, tests | 5h |

### P1 — adopt to close rival losses (completeness / usability / reliability): ~15h
| # | Item | Source rival | Files | Est |
|---|---|---|---|---|
| A1 | WhatsApp speaker attribution: parse Android+iPhone exports, guess client by ask-words, blank other speakers same-length, timeline with both dates, media/voice/deleted flags; speaker toggle in UI. | Dhakshin `chat.ts` | `src/engine/chatlog.ts`, `analyze.ts`, UI, tests | 4h |
| A2 | Unmatched clauses tray: clauses with no candidate stay visible + mark out-of-scope; nothing silently dropped. | Venkata | `src/engine/extract.ts`/`unmatched.ts`, `types.ts`, UI panel, tests | 2h |
| A3 | Guided tour / 3-step onboarding: `?tour=1`, step overlay on real UI, skip/Esc, first-visit hint; sample chips stay. | Dhakshin/swift | `src/ui/components/Tour.tsx`, `App.tsx`, `styles.css` | 3h |
| A4 | Lexicon gaps: commercial/payment-risk vague terms (`unlimited revisions`, `free mockup`, `revenue share`, `after we raise`, `and more`, `etc.`), relative timeline words (`tomorrow`, `this week`, `eod`, `end of day`, `right away`), maybe `mordern`-style typo map. Verify golden unchanged. | John `scanner.ts` | `lexicon.json`, tests | 2h |
| A5 | A11y + normal-use browser e2e: extend `scripts/smoke.mjs` to full journey (paste→tree→accept→reply→export→clear→reload) at 1280 and 390, zero console errors; automatic a11y checks via axe-core (dev-only) or equivalent; record results in `testing/a11y.md`. | Dhakshin/swift | `scripts/smoke.mjs`, `testing/a11y.md`, package.json | 3h |
| A6 | "Ready to quote?" verdict box: name the open price-changing decisions (from existing items/stats) in plain words; no engine change. | Dhakshin/haldkar | `src/ui/components/*`, `App.tsx`, test | 1h |

### P2 — only if P0+P1 are green and time remains: ~7.5h
| # | Item | Source | Est |
|---|---|---|---|
| A7 | Scope-drift diff: follow-up message vs baseline brief → new/changed/contradicts/answered with verbatim quotes + copy-ready change-order reply. | John + Dhakshin | 4h |
| A8 | Design tokens: hex/rgb/hsl colors + font families as confirmed constraints with quotes (website requests). | John | 2h |
| A9 | Typo suggestions for near-miss vague words inline. | haldkar/Dhakshin | 1.5h |

### Not chasing (out of scope / slop for us)
- Browser extensions (4 stores) — distribution game, not in rubric.
- Voice transcription / OCR — needs API, breaks offline promise.
- Server-store signed baseline / AI mode — violates zero-server offline promise.
- Price/schedule estimates from rates — second product.
- Native-script Tamil/Devanagari lexicons — can't verify in 72h; keep Hinglish/digits.
- Generative visual preview mockups — haldkar's lane, off-brief.
- LLM dependencies.

## 6. 72-hour execution schedule (window opens Sat 26 Dec 23:59 IST)

| When (IST) | Work | Exit check |
|---|---|---|
| Sat 26 23:59–00:30 | Baseline: pull, `npm test` (157), `npm run build`, live check | green |
| Sat 26 00:30–02:00 | P0-1 Imp 2 ledger export + spec lock | tests green |
| Sun 27 08:00–12:00 | P0-2 Imp 3 date/amount value conflicts + re-rank | new tests green |
| Sun 27 13:00–18:00 | P0-3 Imp 1 drawn connectors + keyboard nav | desktop+390 screenshots |
| Sun 27 18:00–19:00 | Smoke + build + push; verify CI/Pages | live 200 |
| Mon 28 08:00–12:00 | A1 WhatsApp speaker attribution | tests green |
| Mon 28 12:00–14:00 | A2 unmatched clauses tray | tests green |
| Mon 28 14:00–17:00 | A3 tour + A6 verdict box | screenshots |
| Mon 28 17:00–19:00 | A4 lexicon + A5 e2e/a11y | all green |
| Mon 28 evening | 3 human tester sessions | sheets recorded |
| Tue 29 08:00–12:00 | Fix top tester friction + P2 (A7 first) if green | tests green |
| Tue 29 12:00–14:00 | Fuzz round 4 + golden precision check | invariants hold |
| Tue 29 14:00–16:00 | `R3_SUBMISSION.md` + PDF (mapping table for named 3) | PDF ≤7pp verified |
| Tue 29 16:00–18:00 | Freeze: final test/build/deploy/smoke | all green |
| Tue 29 18:00–21:00 | File R3 submission (only the user) | filed, 2h59m buffer |

Guardrails: P0 never displaced by P1/P2; every commit keeps existing 157 tests
green (additive); golden totals must stay recall 100% precision 58% labels 97%
quotes 100% unless improved deliberately; revert any red deploy within 45 min.
