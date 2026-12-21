# Competitor Delta — 21 Dec 2026 (pre-submission scan)

VERDICT: Combination gap (tree ∩ receipts ∩ ledger) STILL HOLDS. No new repo claims it.
But 3 new entrants are deployed, polished, and overlap 2 of 3 pillars — judge risk is real.

## 1. New entrants since 829-repo baseline (all counts via gh API, 21 Dec)

- `briefready` token search total: **908** (baseline 829 → net +79; some Dec-20 creations may be in baseline).
- Created ≥ 2026-12-20: **91** new repos. Pushed ≥ 2026-12-20: **99**.
- `"brief ready"` created ≥ 20 Dec: 64 (mostly overlaps briefready set).
- `requirement tree` created ≥ 19 Dec: 3 — all unrelated (Flint verifier language, 2× hospital DSA projects).
- Targeted probes: `briefready ledger` = 0, `briefready "requirement tree"` = 0, `briefready honesty` = 0. **No new entrant claims tree+receipts+ledger.**

## 2. Gap-closers / new threats (ranked by judge-risk)

1. **Dhakshin16/briefready ("Spec Sense", Team IntelliBuild)** — https://github.com/Dhakshin16/briefready
   SAME HACKATHON (CodeUnited India 2026, Round 2, per README). Created 20 Dec, pushed 21 Dec.
   LIVE: https://dhakshin16.github.io/briefready/ (HTTP 200). Overlaps: assumption register where each
   approval must be quoted (ledger-adjacent), contradiction detector pairing both verified quotes,
   "AI proposes, code decides" quote-verification with auto-downgrade, "Firewall test" self-audit,
   deterministic offline engine fallback, Hinglish/Tanglish, WhatsApp chat-export ingestion. NO explicit tree.
2. **John-Varghese-EH/BriefReady** — https://github.com/John-Varghese-EH/BriefReady
   "No Receipt, No Fact". Stage-3 verifier does **exact-offset matching + auto-downgrade** (our core mechanic),
   offline deterministic scanner, contradiction alerts, scope-drift diffs, 82/82 tests.
   LIVE app https://briefready.zekoylabs.cv (200) + **Chrome MV3 extension** (we lack this). Hybrid LLM, not pure-deterministic. Created 19 Dec, pushed 21 Dec.
3. **venkatasaiaitha-dotcom/briefready (Team Unvague)** — https://github.com/venkatasaiaitha-dotcom/briefready
   Zero-AI client-side rules; per-label receipts show **rule IDs + character offsets + reasoning** ("Why this label?");
   contradiction modifier; unmatched-clause tray; 32/32 Vitest. NO tree, NO ledger. Created 20 Dec.
4. **haldkardevansh-76/briefready** — https://github.com/haldkardevansh-76/briefready
   "Project scoping, made honest"; LIVE https://briefready-blush.vercel.app (200); readiness score, answers loop,
   offline rule-based, PNG preview export. Created 21 Dec. No offsets/tree/ledger.
5. jkrish907-cell/Briefready (SCOPELENS) — description mentions "decision ownership and contradiction" but README is
   scaffolding only (health-check). Low risk today; watch.

## 3. Named-peer activity (commits since 2026-12-19, gh api)

- **swiftcoder0/briefReady** (https://github.com/swiftcoder0/briefReady): 2 commits 19 Dec — "improved ui and
  weighted readiness score", "login added as guest". UI/login only. **Gap NOT closed.**
- Optimus-9/CodeAstra---BriefReady: last push 14 Dec — inactive.
- amancollagejourney-gif/BriefReady: last push 6 Dec — inactive.
- MG782469/Briefready: last push 14 Dec — inactive.
- Aaru-Jain07/BriefReady-: last push 14 Dec — inactive.

## 4. What judges could raise against BriefReady

- **Deployment gap**: 3 rivals are live URLs (verified 200); if BriefReady has no deployed demo, that is the #1 attack.
- Chrome extension in-chat capture (John-Varghese) and Hinglish/Tanglish + WhatsApp export (Dhakshin16) are
  differentiators we lack.
- Test-count badges (82/82, 32/32) used as trust evidence — cite our own test numbers in the pitch.

METHOD: gh CLI (authenticated), 21 Dec ~08:00 UTC. Network was flaky (IPv6/NAT64 timeouts); all numbers above
came from successful API calls, retries logged. Search total_count fluctuates ±few; treat +79 as approximate.