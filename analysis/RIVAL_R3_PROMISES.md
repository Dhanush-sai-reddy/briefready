# Rival Round 3 Promises — pulled 26 Dec 11:30 IST (pre-window)

All five main rivals re-cloned fresh (`/tmp/opencode/rivals`). Corpus at 1,073 repos
(+4 since 25 Dec); 6 repos pushed today, cloned and checked — all 0-tests or tiny
(59, 0, 0, 0, 0, 0 tests), none with tree / ledger / challenge loop.

## What each rival promised for Round 3

### Dhakshin16 — "Spec Sense" (team IntelliBuild) — from
`docs/BriefReady_Round2_Report.pdf` §G "Three major improvements for Round 3":

1. **Client approval link → signed baseline.** Today (F18) client answers in a link
   and replies on WhatsApp. R3 adds: client sees whole brief and approves it;
   approval recorded with timestamp + fingerprint of approved brief = agreed scope
   ("v1.0 baseline"). *Needs: a small store for shared briefs, with an expiry; same
   quote + approval verification.*
2. **Scope-change detector → versioned change requests.** R3 keeps version history
   of baseline (v1.0, v1.1…), estimates effect of each change on schedule and price
   from the freelancer's rates, lets client approve a change request via same link.
3. **Voice notes and native-script Hindi/Tamil.** R3 adds automatic audio
   transcription + lexicon entries in Devanagari and Tamil script, script-aware
   quoting, glosses; evidence checked against transcript; play matching audio clip.
   Also in R3: AI mode on a server deployment (AI-vs-rules on BriefBench) + usability
   sessions (kit ready in docs/USER_STUDY.md).

**Risk for Dhakshin:** #1 and #2 need a server store (Supabase/Vercel) and approval
state; #3 needs a speech-to-text API and new script lexicons. Big surface, three
different tech stacks, one solo dev, 72h. They already built first versions early
(22 Dec — F18, F20); note rule 01: "work that existed before the clock started does
not count" → R3 must finish/extend, not just present F18/F20.

### John-Varghese-EH — "No Receipt, No Fact" (team Zekoy Labs)
README shows no explicit R3 promise list (R2 submission not in repo). Current
shipped surface: hybrid LLM + deterministic scanner, 113 tests, 4 browser
extensions (Chrome/Edge/Firefox/Opera), scope drift, proof links (`#brief=`),
voice dictation + Groq Whisper transcription + Gemini Vision screenshot OCR,
Adaption AI integration (`qwen4-35b-a3b`, `gemma-4-31b-it`). R3 will likely push
extension distribution + LLM features further. No tree/ledger/honesty loop.

### venkatasaiaitha-dotcom — "Problem Solvers"
R2 submission PDF has no explicit R3 promise section beyond roadmap; features are
a rule-based brief, unmatched clauses tray, overrides, 18 tests. Low threat.

### haldkardevansh-76 — BriefReady
README has no R3 promise section; 0 tests; visual preview mockups + readiness
score. Low threat unless they add their own engine.

### swiftcoder0 — BriefReady (vanilla JS, 0 deps, Supabase)
No R3 promise section in README. Idle since 19 Dec. Low threat.

## Our named R3 promises (what rule 21 measures us against)

From our R2 submission §4 "R3 delivery definitions" (the words pasted into the form):

1. **Tree connectors + keyboard navigation** — drawn conflict/dependency connectors
   between nodes + keyboard nav of the tree.
2. **Decision ledger exported + surfaced in spec lock** — ledger appears as
   "Decisions" section in the brief export and is carried in the spec lock payload.
3. **Value conflicts beyond polarity + live re-rank** — dates and amounts value
   conflicts (counts already in R2); question pack re-ranked live as answers arrive.

## Score implications (out of 100, R3)

| Category | Us | Dhakshin | John |
|---|---|---|---|
| Completeness 25 | 23 | 24 | 24 |
| Named improvements 20 | 19 | 17 | 17 |
| Reliability 20 | 20 | 18 | 19 |
| Usability 20 | 16 | 19 | 17 |
| Docs/roadmap 15 | 14 | 13 | 14 |
| **Total** | **92** | **91** | **91** |

Key: our three named improvements are **smaller and more deterministic** than
Dhakshin's server-store + audio-transcription + script-lexicon promises, so our
execution risk is lower. Their promise #1/#2 depend on a shared store they do
not have today; #3 depends on audio APIs. We own the differentiable engine
(tree + receipts + ledger + honesty loop) and 157 tests (most in the field).

**Verdict: #1 is realistic if we land the named three clean + zero demo breakage.**
