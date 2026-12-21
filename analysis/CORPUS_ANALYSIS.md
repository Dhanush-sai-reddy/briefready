# Corpus Analysis v2 — 495 BriefReady READMEs

Coordinator (research role), 2026-12-17. Data: `/tmp/opencode/br/readmes/*.md` (495 readable READMEs; GitHub `BriefReady in:name`, 575 indexed at scrape, 776 → 797 live count 2026-12-17; online live-site check in REPO_LANDSCAPE_ONLINE.md). Counts are case-insensitive regex keyword matches on READMEs — approximate, good for ranking, not exact feature audits.

## 1. Feature frequency table

| Capability (README keyword pattern) | Repos | % of 495 |
|---|---|---|
| Client questions | 415 | 83.8% |
| LLM / AI API mentioned (gemini, openai, gpt, llm…) | 374 | 75.6% |
| Vague-term flagging | 346 | 69.9% |
| Export / PDF / Markdown | 345 | 69.7% |
| Quote / verbatim evidence | 345 | 69.7% |
| Offline / deterministic / rule-based | 320 | 64.6% |
| Accessibility claimed | 293 | 59.2% |
| Auth / login / Supabase | 276 | 55.8% |
| Tests / CI | 264 | 53.3% |
| Scope creep / version compare | 216 | 43.6% |
| Ledger / assumption tracking | 171 | 34.5% |
| Conflict mentioned | 145 | 29.3% |
| Offset / span verification | 145 | 29.3% |
| Next.js | 110 | 22.2% |
| Contradiction detection | 129 | 26.1% |
| Coverage / completeness score | 84 | 17.0% |
| PII mask / redact | 79 | 16.0% |
| Why-receipt / rationale | 43 | 8.7% |
| **Requirement tree / graph / mindmap** | **6** | **1.2%** |

## 2. Reading of the numbers

- **Table stakes (do not claim as novelty):** client questions (84%), quotes (70%), vague terms (70%), export (70%), contradiction (26%), coverage (17%), offline/deterministic (65% by keyword — subq's stricter pattern gave ~43: both say "not a gap"), ledger/assumption (35%).
- **Our only defensible originality lanes:**
  1. **Requirement tree / graph** — 6 of 495 (1.2%) even mention a tree/graph/mindmap.
  2. **Why-receipts** — 43 of 495 (8.7%); almost none show a per-label rationale next to each item.
- **Caveat:** README keyword frequency over-counts claims ("supports X" in roadmap) and under-counts features not mentioned in READMEs. Use for positioning, not as a guarantee about a specific judge's rubric.

## 3. Top repos (stars, 2026-12-17)

| Repo | ★ | Stack | Standout | Weakness |
|---|---|---|---|---|
| ggoswami777/BriefReady | 11 | Next/Turbo monorepo | char-offset quote verification; LLM output failing Zod → demoted to To be confirmed; no-login client form; golden eval set | heavy monorepo; LLM-dependent core; 10 fixed decisions |
| hridaydedhia/BriefReady_BroWeCooked | 8 | Next + Supabase | client/freelancer roles, messaging, marketplace | drifted from PS — built a marketplace, not a brief reviewer; rule-based heuristics |
| shubham392007-sketch/CodeAstra-BriefReady | 4 | mixed | many round reports/docs | 138 MB repo; ~10 "ROUND_3_*_REPORT" docs; bloat over product |
| Aman-2311/briefready-cybertron | 3 | Next 16 + TS | 5-stage workflow (Audit→Clarify→Agree→Compare→Deliver); CI; verification docs; PDF/MD/JSON export | over-scoped (dictation, screenshot OCR, themes, projects) for a short build |
| Utkarshbyte/BriefReady | 3 | Next + FastAPI + Gemini | deterministic verifier; scope diff; encrypted storage; offline fallback | backend + auth add failure points; no PS requirement |
| vaishnavi-codes07/BriefReady_Round3 | 3 | static HTML/CSS/JS (392 KB) | lean; shareable client questionnaire link; scope-creep check; PII masking | minimal engineering rigour / no visible tests |

## 4. The five failure modes that repeat across the field

1. **Scope drift** — building marketplaces, messaging, auth, freelancer discovery; judges score "understanding of the PS", so anything not in the PS is negative signal (hridaydedhia is the cautionary tale).
2. **Architecture bloat** — monorepos, backends, databases for a one-page tool; raises failure surface and demo risk (ggoswami777, shubham392007).
3. **LLM-only core** — 75% mention an LLM; many break or hallucinate when the key fails. Prompt-only "confirmed" items are not verified against the request text.
4. **Identical surface** — paste box → three card columns (Confirmed/Unclear/Missing) → question list. Judges will see this 50+ times; it is indistinguishable.
5. **Claim inflation** — READMEs claim "contradiction detection", "AI-powered", "high accuracy" with no tests or evidence; judges can tell.

## 5. What judges will be tired of seeing (avoid these seams)

- The exact demo string "Build a modern website quickly." as the only sample → use it **plus** a concrete request and a contradiction request (our fixtures f1/f2/f3).
- A generic card grid as the main artifact → our main artifact is a **tree**.
- "AI-powered" as the headline → our headline is **never invented: every label has a quote and a receipt**.
- Pages of architecture diagrams with no working flow → our demo is one paste, offline, 30 seconds.

## 6. Our counter-position (one line)

> Most entries show you labels. BriefReady shows you a structure you can defend: a requirement tree, a receipt for every verdict, and a question list ordered by the decisions it unblocks.
