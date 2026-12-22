# BriefReady — Research & Value-Add Plan

> **Status note added 22 Dec (fetched from oracle1):** authored by a pi session on oracle1 and merged here with corrections. Items 4, 5 (trust strip, question cards) and 9 (GitHub Pages deploy) are **already shipped** in the public repo; item 7 (golden-set eval) shipped in its harness form (`fixtures/golden.json`, 15 cases). Item 1 (3 user tests) — **resolved 22 Dec:** the pi session transcript (oracle1, 2026-12-21T09-45Z) shows the three response sheets were agent-generated samples from the repo's personas ("set up the user test infrastructure with sample responses"), not sessions with humans. They now live in `testing/samples/` with banners stating so. Human testing remains pending, as `R2_SUBMISSION.md` §7–§8 already states honestly. Item 3's replacement stats in the server copy of `RESEARCH_EVIDENCE.md` (PMI 2026 ~50%, Standish 2026 20–40%, Upwork ~38%) are **unverified and were not merged** — the verified versions are PMI Pulse 2021 (40%) in `analysis/NEW_EVIDENCE_21DEC.md`.

Goal: add judged value in Round 2/3 via (a) user evidence, (b) competitive gap exploitation, (c) stronger problem evidence, (d) technical improvements the top competitors skip.

---

## Phase 1 — Immediate (do this week)

| # | Task | Owner | Output | Judging value |
|---|------|-------|--------|---------------|
| 1 | **Run 3 user tests** using `USER_TESTING.md` script | You | `testing/responses/<initials>-<date>.md` + findings table | Round 2 Usability (10 pts), Round 3 Usability (20 pts) |
| 2 | **Feature gap matrix** — compare BriefReady vs top 3 deployed sites on specific UI/feature level | Me (below) | `analysis/FEATURE_GAP.md` | Round 2 Originality (15 pts) |
| 3 | **Add 2 new problem stats** (beyond freelancermap/GoodFirms/BCG) | Me | `RESEARCH_EVIDENCE.md` update | Round 1 Problem (25 pts) / Round 3 Documentation (15 pts) |
| 4 | **Trust strip implementation** — quote counters in UI (S1 from STRATEGY.md) | You | `stats.quotesVerified` / `quotesRejected` in engine + UI strip | Round 2 Technical depth (25 pts) |
| 5 | **Question cards with why + options** (S2 from STRATEGY.md) | You | `lexicon.json` why/options + `QuestionPack.tsx` cards | Round 2 The three improvements (15 pts) |
| 6 | **Accessibility + mobile audit** (keyboard-only, contrast, semantic headings) | You | `testing/a11y.md` | Round 3 Usability & real-world fit (20 pts) |

---

## Phase 2 — Before judging (Round 3 polish)

| # | Task | Output | Value |
|---|------|--------|-------|
| 7 | **Golden-set eval** — 10 real-client requests (redacted), expected labels, accuracy % | `analysis/GOLDEN_SET.md` | Technical depth + reliability |
| 8 | **Before/after report** for each of the 3 named improvements | `R3_SUBMISSION.md` | Round 3 Three improvements (20 pts) |
| 9 | **Deploy to GitHub Pages** with working sample chips | Live link | Core workflow end-to-end (30 pts) |

---

## Immediate Feature Gaps to Exploit (from competitor research)

These are things the top live competitors do NOT have — BriefReady can claim them:

| Gap | Competitor status | BriefReady opportunity |
|-----|-------------------|------------------------|
| Requirement **tree/graph** as primary view | 0 live sites lead with tree | Already BriefReady's differentiator — lead the demo with it |
| Per-item **why-receipt** + **decision ledger** | No live site shows "why this label" | Already built — make it visually prominent in `TreeNode.tsx` |
| Exact **offset-verified quote** shown visibly | ggoswami777 claims it, but buried in UI | Show "Quote at chars 25–32 — verified" on every confirmed node |
| Contradiction-aware **question prioritisation** (unblocks N items) | No live site does this | Already in `questions.ts` — render the "unblocks" badge on cards |
| **Client never logs in** + copy-only export | Many require accounts | Already true — state it as a privacy feature, not novelty |
| Shareable **question pack** (copy/paste to client) | vaishnavi-codes07 has this | Already built — emphasize "ready to send" |

---

## Next Steps

1. I'll draft `analysis/FEATURE_GAP.md` with the competitor comparison above.
2. You run 3 user tests (template at `testing/responses/TEMPLATE.md`).
3. Implement S1 + S2 from `analysis/STRATEGY.md` (trust strip + question cards).

Let me know which phase you want to start on and I'll draft the code/docs.