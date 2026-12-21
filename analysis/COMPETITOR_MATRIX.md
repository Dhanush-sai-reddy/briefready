# Competitor Deep-Dive (R2)

subq-savant, 2026-12-17. Data: `/tmp/opencode/br` (`fresh_search.json`, `top16_trees.json`, `live/*.txt`, `top/` clones) + the 495-README corpus counts. Code-level claims come from the cloned repos, not marketing copy.

Corpus size note: the search now returns **797** BriefReady repositories (was 776 when the scan was run); the 495 README sample and all counts below are unchanged. External stats: GoodFirms (86% / 65.6%) and BCG (30%) verified live by Hermes; freelancermap's 55% is still pending verification - do not treat it as final.

## 1. Top implementations

| Repo | ★ | Stack / size | Deployed | Core workflow | Trust / proof mechanism | Does better than us | Weakness |
|---|---|---|---|---|---|---|---|
| ggoswami777/BriefReady | 11 | Next.js + TS API + Postgres, 1.4 MB | brief-ready-six-beta.vercel.app | Paste -> 10 decisions -> C/U/M -> no-login client form -> exports | LLM output distrusted: Zod schema, exact quote offsets, repair retries, fallback to missing; guardrail counters; immutable snapshots | No-login client form; golden-set eval; counters as first-class output | LLM-dependent (Groq key), heavy monorepo, live "API Offline" badge |
| hridaydedhia/BriefReady_BroWeCooked | 8 | Next.js + Supabase, 78 MB | none | Client/freelancer marketplace: auth, matching, messaging, files, PDF annotation | Rule-based project analysis; auth and roles | Full product surface around the brief | Marketplace, not a brief tool; huge repo; shallow analysis |
| shubham392007-sketch/CodeAstra-BriefReady | 4 | Vite + TS, 50 MB | code-astra-brief-ready.vercel.app | Brief tool (no README) | Not documented | Deployed, large codebase | No docs; hard to evaluate |
| Utkarshbyte/BriefReady | 3 | Next.js + FastAPI + Gemini, 1.3 MB | thebriefready.vercel.app | Paste -> verified items -> questions -> scope diff between versions | Deterministic Python verifier, multi-span evidence, auth + encrypted storage, offline fallback | Scope diff; encryption; multi-span evidence | Backend-dependent core; no tree |
| Aman-2311/briefready-cybertron | 3 | Next.js + TS, 8.8 MB | briefready-cybertron.vercel.app | Audit -> Clarify -> Agree -> Compare -> Deliver lifecycle with baselines | Checklists JSON with why/weight/options; version baselines; CI; verification docs | Lifecycle + version comparison; richest checklist data | No tree; heavy process; no per-item receipt UI |
| vaishnavi-codes07/BriefReady_Round3 | 3 | Vanilla HTML/JS, 110 KB | briefready-upgrade-185105.netlify.app | Paste -> C/U/M -> ranked questions -> questionnaire link -> editable plan | Heuristic only; masking of emails/phones | Shareable client questionnaire; PII masking; scope-creep check; tiny app | No quote verification; no structure |
| NetRunnerXD/BriefReady | 2 | TS, 4.4 MB | briefreadygo.cv | Agent-driven: emails the client and loops until sign-off | LLM + Supabase; conversation state | Closing the loop with the client | Needs email, Supabase, LLM; not private/offline |
| shinchxn/BriefReady | - | - | live site | Brief workflow with privacy modes | Three privacy modes (AI, PII mask, local offline) | Privacy options are explicit | Extra complexity; privacy is table stakes |

## 2. Rarity claims - confirmed or challenged

Counts are files out of 495 READMEs containing the term (case-insensitive), 2026-12-17.

| Claim | Evidence | Verdict | Honest wording to use |
|---|---|---|---|
| Requirement tree is rare | literal `tree view` 0, `mind map` 1, `hierarch` 2; synonym set (dependency graph/tree, react-flow) yields ~8-10 distinct repos | **Confirmed, undercount fixed** (~8-10/495, ~2%) | "~8-10 of 495 claim a requirement/decision graph or tree; none combines it with receipts + ledger." |
| Why-receipts are rare | literal `rationale` 8; classified candidates 28; but per-item evidence/verbatim quote language appears in 271-331 files | **Narrowed** | "Per-item quotes are common; the rare part is quote + label reason + a recorded decision (~28 of 495 by our classification)." |
| Decision ledger is rare | `ledger` 17, `decision ledger` 3, `assumption ledger` 1; `assumption` 165, `snapshot` 62, `version history` 36 | **Narrowed** | Assumption-awareness and version tracking are common; claim only a durable per-item accepted-decision ledger. Do not cite ~22/495. |
| Contradiction detection is not a gap | `contradict` 129, `conflict` 146 | **Challenged** | Do not claim it as originality. |
| Offline is not a gap | `offline` 112, `no api key` 43 | **Challenged** | Call it privacy, not novelty. |
| Coverage score is not a gap | `completeness score` 11 exact, `completeness` 34, `coverage` 73, `readiness score` 49 | **Challenged** | Score features are common; do not claim it. |

## 3. Where competitors are genuinely ahead of us

1. **ggoswami777** - a no-login client form and a golden-set accuracy eval. The form is out of scope for R2 (no backend); the golden set is cheap and we already have a fixture suite to grow.
2. **Aman-2311** - version baselines and a CI pipeline. We deliberately skip versions for R2, but CI is a cheap credibility win.
3. **Utkarshbyte** - scope diff between two brief versions and field encryption. Roadmap items, not R2.
4. **vaishnavi-codes07** - shareable questionnaire and PII masking. Masking is a cheap responsible-design win if time allows.
5. **NetRunnerXD** - actually closing the loop with the client. Our answer is the copyable question pack, not email automation.

## 4. What this means for our positioning

- Lead with the one thing the field does not: **structure** (tree + conflict edges) and **accountability** (receipts + ledger), backed by exact-offset verification.
- Borrow table stakes that judges expect: source panel with highlighted spans, deliverables checklist, inline vague-term replacement, guardrail counters (done), why/options on questions (done).
- Do not borrow the bloat: LLM-only core, auth/DB, document ingestion, marketplace, email loop, 192-tool suites.
