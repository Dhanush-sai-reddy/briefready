# BriefReady — Feature Gap Matrix

Compiled from `REPO_LANDSCAPE_ONLINE.md` and `COMPETITOR_MATRIX.md` (live sites probed 2026-12-17).
Purpose: identify features BriefReady can claim that competitors do NOT ship, so the demo and README can lead with them.

## Competitors surveyed (live deployed sites)

| Repo | Stars | Stack | Live URL | Key differentiator they claim |
|------|-------|-------|----------|-------------------------------|
| ggoswami777/BriefReady | 11 | Next.js + TS + Postgres (LLM) | vercel | Quote-verified briefs, "nothing invented" |
| Aman-2311/briefready-cybertron | 3 | Next.js + TS | vercel | 5-stage scope lifecycle (Audit → Clarify → Agree → Compare → Deliver) |
| NetRunnerXD/BriefReady | 2 | TS | briefreadygo.cv | Agent emails client, loops until sign-off |
| Utkarshbyte/BriefReady | 3 | Next.js + FastAPI + Gemini | vercel | Scope diff between versions |
| shinchxn/BriefReady | - | - | vercel | 3 privacy modes (AI / PII mask / local offline) |
| shubham392007/CodeAstra | 4 | Vite + TS + Supabase + Python | vercel | WhatsApp/PDF/email ingestion, CONFLICTING state |
| vaishnavi-codes07/BriefReady_Round3 | 3 | Vanilla HTML/JS | netlify | Shareable questionnaire, PII masking, scope-creep check |
| anand-deepankar | 0 | - | vercel | WhatsApp/.eml drop, PII masking, Hinglish, Groq AI |
| abhiyadavj2006 | 2 | - | vercel | 192-tool suite (pricing, proposals, contracts, invoices…) |

## Feature presence matrix

| Feature | BriefReady | ggoswami777 | Aman-2311 | NetRunnerXD | shinchxn | shubham392007 | vaishnavi-codes07 |
|---------|-----------|-------------|-----------|-------------|----------|---------------|-------------------|
| Paste → Confirmed/Unclear/Missing | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Verbatim quote per item | ✅ | ✅ | - | - | - | - | - |
| **Exact char-offset verification** | ✅ | ✅ (claimed) | - | - | - | - | - |
| **Requirement tree/graph (primary view)** | ✅ | - | - | - | - | - | - |
| **Conflict edges between requirements** | ✅ | - | - | - | ✅ (CONFLICTING state) | - | - |
| **Why-receipt per label** | ✅ | - | - | - | - | - | - |
| **Decision/assumption ledger** | ✅ | - | ✅ (baselines) | - | - | - | - |
| **Contradiction-aware question prioritisation** (unblocks N) | ✅ | ✅ (prioritised) | ✅ | - | - | - | - |
| Question cards with **why + suggested answers** | ✅ (shipped; corrected 22 Dec — was marked "planned") | - | ✅ (checklist JSON) | - | - | - | - |
| **Trust strip: N items · M quotes verified · R rejected** | ✅ (shipped; corrected 22 Dec — was marked "planned") | - | - | - | - | - | - |
| Client never logs in | ✅ | ✅ (no-login form) | ✅ | - | ✅ | - | ✅ |
| Copy/download Markdown brief | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Offline-first (no network in core path) | ✅ | ⬜ (LLM core) | - | - | ✅ (one mode) | - | ✅ |
| No AI invention (deterministic engine) | ✅ | ⬜ (LLM + guardrails) | - | ⬜ (LLM agent) | ✅ (one mode) | - | ✅ |
| Multilingual / Hinglish | ⬜ | ✅ | ✅ | - | - | - | - |
| Document ingestion (PDF/WhatsApp/.eml) | - | - | - | - | - | ✅ | - |
| Agentic client follow-up (emails client) | - | - | - | ✅ | - | - | - |
| Scope diff across versions | - | - | ✅ | - | - | - | - |
| Voice notes | - | - | - | - | - | - | - |

⬜ = planned but not yet implemented

## Gaps BriefReady can claim first

### 1. Requirement tree as the primary artifact (confirmed unique)
- **Evidence:** `REPO_LANDSCAPE_ONLINE.md` §4: "No live landing page leads with a requirement tree / graph."
- **Demo hook:** Show the tree hero-first. Every node has `depends on` / `conflicts with` edges. Competitors show flat cards.

### 2. Why-receipt + decision ledger combination (confirmed unique)
- **Evidence:** `COMPETITOR_MATRIX.md`: triple intersection (tree + receipts + ledger) = 0 across 495 READMEs; live sites confirmed none show per-label "why".
- **Demo hook:** Click any Unclear node → shows the exact client span + reason. Accepting an assumption logs it to the ledger ("not from client text").

### 3. Contradiction-aware question pack with "unblocks N" priority
- **Evidence:** No live site renders a question card that says "unblocks 4 items" and highlights those nodes in the tree.
- **Demo hook:** Hover a question card → highlight dependent tree nodes.

### 4. Trust strip with live verification counters
- **Evidence:** ggoswami777 claims exact-substring lock but does not surface a visible counter strip (`N quotes verified · R rejected`).
- **Demo hook:** Top strip reads "12 items · 7 quotes verified at exact offsets · 0 rejected · 1 assumption logged."

### 5. Deterministic + offline as privacy choice (not novelty)
- **Evidence:** shinchxn already sells "100% Local Offline"; do NOT claim novelty.
- **Positioning:** "Client messages never leave your browser — offline by design, not as a gimmick."

## What to AVOID copying (bloat traps)

| Competitor bloat | Why avoid |
|------------------|-----------|
| ggoswami777 monorepo (turbo, 4 packages) | Heavy for a weekend build; LLM-dependent core |
| hridaydedhia marketplace + auth + messaging | Drifts from the PS into a platform |
| abhiyadavj2006 192-tool suite | Scope creep — cautionary example |
| NetRunnerXD email agent + Supabase | Needs email + backend; not private/offline |
| shubham392007 PDF/WhatsApp ingestion | Doubles UI work; not in PS scope |
| AtlantisExoLab voice notes | Off-scope for a paste-first brief tool |

## Recommendation for the demo script

1. **Hero:** tree view (not cards) — real multi-sentence request, not just "modern website quickly".
2. **Proof:** click a Confirmed node → quote highlight at exact offset + trust strip counter updates.
3. **Accountability:** click an Unclear node → why-receipt + span; accept assumption → ledger entry appears.
4. **Differentiation:** hover a question card → tree nodes it unblocks highlight; card shows "unblocks N items".
5. **Close:** copy/download Markdown brief; client never logs in.
