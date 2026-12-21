# Live Repo Landscape — online check (2026-12-17, ~12:50 UTC)

Coordinator. Fresh GitHub API searches + Playwright render of deployed competitor sites. This is the "online" companion to `analysis/CORPUS_ANALYSIS.md` (which was the 495-README keyword scan) and `RESEARCH_EVIDENCE.md` (competitor teardown).

Reproduce: `/tmp/opencode/br/fresh_search.json`, `/tmp/opencode/br/live/*.txt`, `/tmp/opencode/br/live_sites.json`.

## 1. Fresh GitHub counts (today)

| Metric | Value |
|---|---|
| `BriefReady in:name` total repos | **797** at re-check (776 at first scan the same day; was 774 at scrape; 575 collected in the first pass) |
| Top-100 by stars: with a live homepage URL | **60** |
| Top-100 by stars: total forks | 24 |
| Top-100 languages | TypeScript 46 · JavaScript 19 · Python 18 · HTML 10 · none 5 |
| Top-100 created range | 2026-12-03 → 2026-12-15 |
| Star distribution (top 100) | 11★:1 · 8★:1 · 4★:1 · 3★:3 · 2★:11 · 1★:52 · 0★:31 |

Read: the field is **still live and growing** (new repos pushed today, 2026-12-17), the average entry has ~1 star, and top entries are thin on stars/forks — nothing has traction. 60% of the top 100 ship a deployed URL, so judges will see many live Vercel/Netlify sites, not just repos.

## 2. Live deployed sites — rendered landing pages (Playwright)

Twelve deployed URLs were probed; rendered visible text was read for each. (One — vaishnavi-codes07 — blocked headless navigation; its HTML was still read. sazzitt is a JS-only shell that never finished loading.)

| Site (repo) | Landing headline / promise | What the live app actually offers | Notable |
|---|---|---|---|
| **ggoswami777** ★11 (vercel) | "From vague chats to quote-verified briefs… nothing is ever invented" | Workspaces, quote check, "exact substring lock", Confirmed/Unclear/Missing per item with quote, "To be confirmed", Deliverables checklist, Prioritised questions, Hinglish + Devanagari, **"API Offline" indicator** (LLM-backed with guardrail) | Strongest claim is quote verification; frontier is LLM + guardrail |
| **Aman-2311** ★3 (vercel) | "Know what you're building before you start building" | 5-stage scope management: evidence-backed briefs → resolve missing → scope-change review; multilingual; no account; rule-based local preview | Scope-change review is its differentiator; broad workflow product |
| **NetRunnerXD** ★2 (briefreadygo.cv) | "Turn vague requests into signed-off specs" | **AI agent emails the client, reads replies, folds answers back into the brief until the client signs off**; 4 autonomy levels; brief + ranked questions + quotable scope | Most original live feature seen — agentic client follow-up |
| **Utkarshbyte** ★3 (vercel) | "Trace requirements to the client's words and see what changed between versions" | AI model ("scans words"), quotes linked to exact words, projects, login/signup, scope diff between versions | Scope diff across versions is its differentiator |
| **shinchxn** ★2 (vercel) | "Source-grounded scope brief before you quote" | 3 privacy modes: Quick AI (external), **Privacy Mask** (hides names/emails/phones/amounts), **100% Local Offline** (rule-based, 0 network); trigger detection; 10–10,000 chars; question generation | Privacy-mode choice is its differentiator |
| **sudipseth416** ★2 (vercel) | "Vague requests → approval-ready project briefs" | Two flows: Freelancer brief + Client studio; "confirmed / fuzzy / decision needed"; approval framing | Client-side studio flow |
| **shubham392007** ★4 (vercel) | "Messy chats, PDFs and emails → evidence-backed briefs" | **Ingests WhatsApp/PDF/email**; four states incl. **CONFLICTING**; evidence panel with file + paragraph; GST invoice sample | Document ingestion + conflicting-evidence states |
| **anand-deepankar** ★0 (vercel) | "Paste the request in English, Hinglish or Hindi… never fills a gap with a guess" | WhatsApp `.txt` / `.eml` drop (read in browser), PII masking, Groq AI, shared history, 8 example types incl. contradictory + hidden-instructions | Strong example variety + PII masking |
| **abhiyadavj2006** ★2 (vercel) | "An honest, advanced brief" | Demo mode rule-based, **192 tools in six groups** (pricing, proposals, contracts, invoices, delivery, growth), localStorage versions, share link, Hinglish, quote + confirmed/unclear/missing | Massive scope creep — a cautionary example |
| **AtlantisExoLab** ★2 (vercel) | "Zero-Hallucination Client Brief & Scope Verifier" | Voice notes, tone-matched clarifying questions, quote-grounded | Voice input |
| **vaishnavi-codes07** ★3 (netlify) | "Vague Requests. Clear Briefs." | Static, shareable questions, scope you can stick to | Lean static app |
| **sazzitt** ★1 (vercel) | (JS shell never rendered) | — | — |

## 3. What changed in the live field vs our README scan

Table stakes have risen since the README snapshot:
- **Quote-verified / "nothing invented" / "To be confirmed"** is now the standard headline (ggoswami777, AtlantisExoLab, anand-deepankar, shinchxn, sudipseth416). It is no longer enough to say "no invented facts" — we must **show** the quote + offset receipt on each label.
- **Multilingual / Hinglish** appears in 3 live apps (ggoswami777, anand-deepankar, abhiyadavj2006) — ggoswami777 even accepts Devanagari.
- **Privacy modes** (PII masking / local-only) appear in 2 (shinchxn, anand-deepankar) — our "nothing leaves the browser" claim must be stated as a privacy choice, never as novelty.
- **Document ingestion** (WhatsApp .txt, PDF, .eml) appears in 2 (shubham392007, anand-deepankar).
- **Conflicting / Contradictory state** is explicit in shubham392007 (4-state model) and used as an example in anand-deepankar — confirms contradiction detection is table stakes.
- **Differentiators competitors are pushing**: agentic client follow-up (NetRunnerXD), scope diff across versions (Utkarshbyte, Aman-2311), privacy-mode choice (shinchxn), doc ingestion (shubham392007), voice notes (AtlantisExoLab), 192-tool suite (abhiyadavj2006).

## 4. What nobody is still doing

- **No live landing page leads with a requirement tree / graph** (the 6/495 README finding holds on the deployed sites; abhiyadavj2006 has no tree either).
- **No live landing page shows a per-label why-receipt / decision ledger**; only ggoswami777 has "prioritised questions" and "To be confirmed", nobody shows "why this label".
- **No live site shows a dependency edge** between requirements ("pages depend on project type", "payment depends on features").

## 5. Positioning consequence for BriefReady (one screen)

1. **Lead the landing screen with the artifact**: "Most tools give you cards. BriefReady gives you a requirement tree where every node carries its quote, its receipt and what it blocks." Show the tree as the hero, not a card grid.
2. **Prove non-invention with the quote + offset**, the way ggoswami777 claims it — but visibly: "Quote found at chars 25–32 — verified against your text".
3. **Keep the ledger**: "Accept assumption → logged as Assumption — not from client text". Nobody live has this; it directly answers "did you invent this?".
4. **Match table stakes without over-scoping**: Confirmed/Unclear/Missing, vague flag, contradict + link, questions + copy, editable brief + `.md` export, sample chips (incl. Hinglish-style and contradiction samples — our fixtures f1/f2/f3), no login. Do NOT add doc ingestion, voice, PII masking modes, auth, 192 tools.
5. **Demo honesty**: on the standard "modern website quickly" sample we will look similar to 500 other entries; the demo must paste a **real multi-sentence request** (our r1/r4 probes) to show the tree, the receipts, the conflict edge and the ledger doing something the others don't.

## 6. Open items / limits of this check

- Live bundle keyword checks are noisy (framework runtime strings inflate "tree" / "conflict" hit counts); this table uses rendered visible text, not keyword counts.
- Only deployed URLs listed on GitHub were probed; private/unlisted submissions are invisible.
- Render snapshot taken 2026-12-17 ~12:50 UTC; entries may change before judging.

## 7. Code-level teardown — top 16 repos by stars (GitHub git-trees API, 2026-12-17)

Source: `/tmp/opencode/br/top16_trees.json` (recursive trees + metadata for the top 16 by stars). Sizes are blob sums, source = non-lock `.ts/.tsx/.js/.jsx/.py/.html/.css` files.

| Repo | ★ | Files | Repo KB | Src KB | Src files | Tests | CI | Licence | Stack / notes |
|---|---|---|---|---|---|---|---|---|---|
| ggoswami777/BriefReady | 11 | 109 | 1625 | 372 | 57 | 10 | n | n | TS monorepo (turbo, 4 packages): schema, ui, app; golden eval set; 12 md docs |
| hridaydedhia/BriefReady_BroWeCooked | 8 | 320 | 7334 | 1401 | 225 | 1 | n | n | TS + Supabase (marketplace + auth drift) |
| shubham392007-sketch/CodeAstra-BriefReady | 4 | 2380 | 90553 | 10926 | 477 | 43 | n | n | Next.js + Supabase + Python; **90 MB repo**; 23 md reports — massive bloat |
| Aman-2311/briefready-cybertron | 3 | 179 | 8325 | 770 | 105 | 26 | **Y** | n | Next.js TS; only top repo with CI; 5-stage workflow |
| Utkarshbyte/BriefReady | 3 | 69 | 1294 | 534 | 43 | 6 | n | **Y** | Next.js + FastAPI (Python); 6 tests |
| vaishnavi-codes07/BriefReady_Round3 | 3 | 9 | 172 | 92 | 6 | 0 | n | n | static HTML/CSS/JS, 6 source files — leanest, zero tests |
| NetRunnerXD/BriefReady | 2 | 364 | 5582 | 1620 | 255 | 41 | **Y** | n | TS + Supabase; agent loop; 41 tests, CI, 6 md docs |
| shinchxn/briefready | 2 | 100 | 5608 | 328 | 51 | 7 | n | n | Next.js TS; 3 privacy modes; 19 md docs |
| rahulbangar-17/BriefReady | 2 | 77 | 1999 | 301 | 39 | 2 | n | n | Python + frontend |
| sudipseth416-cmyk/briefready | 2 | 61 | 1531 | 374 | 33 | 0 | n | n | Next.js TS; two flows (freelancer / client) |
| rohitbuildsdev/BriefReady | 2 | 60 | 14597 | 162 | 19 | 5 | n | n | TS; **14.6 MB** repo for 162 KB source (assets) |
| orewaxshashwat/BriefReady | 2 | 58 | 1166 | 329 | 35 | 4 | n | n | Python; mirrors Utkarshbyte's deployed site |
| Shreyaskr06/BriefReady | 2 | 43 | 1614 | 139 | 27 | 5 | n | n | TS presentation deck, no deployed app |
| aniruddha1321/BriefReady | 2 | 33 | 1850 | 200 | 17 | 1 | n | n | TS |
| abhiyadavj2006-del/briefready | 2 | 5 | 1265 | 1035 | 1 | 0 | n | Y | single-file HTML SPA (1 MB bundle) — 192-tool suite |
| AtlantisExoLab/BriefReady | 2 | 4 | 4365 | 0 | 0 | 0 | n | Y | 4 files, no source in repo — only built assets (no auditable code) |

**Reading:**
- **Only 2 of 16 have CI** (Aman-2311, NetRunnerXD); only **2 have a licence file** (Utkarshbyte, AtlantisExoLab) plus the single-file ones. Engineering rigour is thin across the field — our tests + clean git history + licence are cheap differentiators.
- **Bloat is the norm**: 90 MB / 2380 files (shubham392007), 14.6 MB (rohitbuildsdev), 7.3 MB (hridaydedhia). Lean entries (vaishnavi-codes07, 172 KB; our app ~250 KB bundle) stand out visually and in repo review.
- **The two strongest live entries both run CI + tests**: NetRunnerXD (41 tests, CI, Supabase) and Aman-2311 (26 tests, CI). Next.js dominates TS stacks (7/16); two Python backends.
- **No repo has a real test suite for the deterministic engine not backed by an LLM except ggoswami777's 10 tests** — our 21-test fixture/invariant/determinism suite + probe regressions (aim ~40 tests) will be the strongest verification story in the field.
