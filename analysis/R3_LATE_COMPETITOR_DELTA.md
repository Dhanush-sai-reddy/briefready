# R3 late competitor delta — 27 Dec 2026 (in-window)

Checked all 5 rival clones in `sweep/` (`git fetch origin`). Four were unchanged
since 19–22 Dec. **John-Varghese-EH pushed `43c1758` on 27 Dec 06:13 IST**
(merged PR from shivansh189, `5aa9db8`): ~2,975 insertions, 21 files. His README
now claims **173 tests / 17 suites** including a 52-case adversarial benchmark.

## What John added

| Item | What it is | Our read |
|---|---|---|
| Hinglish offline pack | regexes for `kal tak`, `parso`, `fatafat`, `lagbhag`, `wagera`, `thoda sasta`, `aap dekh lo`, `swiggy jaisa`, `paisa baad mein`, Indian currency formats | **Rubric-mapped to usability / real-world fit (India)** — adopt as real engine support, not regex copy |
| PDF & multi-screenshot ingestion | client-side PDF text + Gemini Vision OCR | Cut earlier (OCR); stays cut — text paste is the normal path |
| Client sign-off dialog + share-link.ts | sign-off proof link | We already have zero-server `#client=` answer link + byte-verified reply import + decision ledger + spec lock digest; not adopting a second signing flow |
| PM push route | Jira/Linear-style push via server route | Cut (server + integrations); not rubric-mapped |
| 52-case adversarial benchmark | 52 static inputs asserting invariants | **Reliability under normal use** — answer with a larger benchmark of our own |
| Extension sidepanel changes | Chrome/Firefox extensions | Cut earlier (extensions) |

## What we shipped in response

1. **Hinglish + Indian-format engine support** (lexicon data + parser, no regex in engine code):
   - Vague/risk groups: `vague.hinglish-approx` (`lagbhag`, `kareeb`, `motamoti`…),
     `vague.hinglish-elastic` (`wagera`, `baki sab`…), `vague.hinglish-defer`
     (`aap dekh lo`, `baad me dekhenge`…), `vague.hinglish-cheap`
     (`thoda sasta`, `paisa baad mein`, `free sample`…), `vague.hinglish-style`
     (`mast`, `badiya`, `ekdum modern`…), `vague.hinglish-ref`
     (`swiggy jaisa`, `same to same`…), plus `turant` / `fatafat` / `jaldi se`
     in `vague.asap` and `kal tak`, `kal shaam`, `aaj hi`, `parso tak`,
     `is hafte`, `agle hafte` in `vague.relative`.
   - Deadlines: `date.hinglish-day` (`kal`, `aaj`, `parso`) → unclear date →
     calendar-date question; Hinglish scheduling talk (`baat`, `milte`, `phone`)
     is excluded so "Kal baat karte hain" is not a deadline.
   - Money: `Rs.` / `Rs` / `INR` prefixes, `1.5 lakh`, `50 hazaar`, `dedh lakh`,
     `2 crore`, `65,000 rupees`, Indian grouping `₹1,50,000` — canonicalised so
     `₹1,50,000` == `1.5 lakh` == `dedh lakh` restated is **not** a conflict,
     while `1.5 lakh` vs `₹2,00,000` **is** a value conflict naming both.
   - Dates: `date.dash` (`15-03-2026`), and `dateKey` now canonicalises
     `15/03/2026` / `15-03-2026` / `15.03.26` to the same day as
     `15 March 2026`, so same-day restatements are equal and different days
     become a value conflict.
2. **Adversarial benchmark: 60 cases** (`src/engine/__tests__/adversarial-benchmark.test.ts`,
   `npm run benchmark`) — hostile, malformed, unicode, chat logs, Hinglish,
   conflicts, empty states. Each asserts: no throw, deterministic JSON, valid
   labels, byte-exact quote offsets, unique item ids, valid conflict targets,
   question options non-empty, unblocks only existing items, no `NaN`/`undefined`
   in user-facing text. **60/60 pass.**
3. **Hinglish browser step** in `scripts/journey.mjs` at 1280 and 390:
   `Budget ₹50,000. Budget 60 hazaar. Website kal tak chahiye.` renders the
   amount conflict question and calendar-date question with no console errors
   and no horizontal overflow.
4. **Honest limit kept:** lexical Hinglish is pattern/data coverage (not
   semantic understanding); unseen phrasings still fall to asks/missing, never
   invented facts. No claim of native-speaker testing yet.

## Scoreboard after the response (27 Dec 08:xx IST)

| | Tests | Browser / a11y evidence | Tree + connectors + keyboard | Decision ledger + spec lock | Value-conflict questions + re-rank |
|---|---|---|---|---|---|
| **Us** | **277 in 23 files** + 60-case benchmark | journey 2 viewports + axe 0 + touch targets + reduced motion | ✅ | ✅ | ✅ (dates, amounts, counts, Indian formats) |
| John | claims 173 in 17 suites (52-case benchmark) | not re-run by us | ❌ | partial (proof/sign-off link) | polarity + dates/amounts claim |
| Dhakshin | 95 + 23 browser e2e (22 Dec) | yes (video) | ❌ | partial | partial |
| Venkata | 18 | — | ❌ | ❌ | ❌ |
| swiftcoder0 | 0 | — | ❌ | ❌ | ❌ |
| haldkar | 0 | — | ❌ | ❌ | ❌ |
