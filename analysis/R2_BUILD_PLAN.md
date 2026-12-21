# R2 Build Plan - official window 19-22 Dec 2026

subq-savant, 2026-12-17. Notes only. Window per Unstop (competition 1817749): **Round 2 Functional Product Development, 19 Dec 10:00 -> 22 Dec 10:01 IST**. Everything below assumes the current repo state: HEAD `e710fec`, 51/51 tests, build clean, S5 engine done, S5 UI not started.

## 1. Day-by-day milestones

| Day | IST | Goal | Exit check |
|---|---|---|---|
| Fri 19 | 10:00-13:00 | Baseline: repo branch for R2, CI skeleton, re-run suite | 51/51 green, CI runs on push |
| Fri 19 | 14:00-20:00 | Lexicon fixes for the 5 worst ENGINE_STRESS failures + fixtures | new fixture tests green, probe improved |
| Sat 20 | 10:00-14:00 | Source panel: original wording + highlighted spans + click item <-> highlight | clicking a node pins its span, hover previews |
| Sat 20 | 14:00-18:00 | Deliverables checklist (confirmed only) + "To be confirmed" in editable brief | unresolved detail lines read To be confirmed |
| Sat 20 | 18:00-21:00 | Inline vague-term suggested replacement | suggestion shown next to each vague term |
| Sun 21 | 10:00-15:00 | S5 SPEC tab UI + lock export + accepted-assumption wiring | INVALID -> define -> valid -> lock downloads |
| Sun 21 | 15:00-17:00 | Golden-set eval harness + CI | accuracy report printed, CI artifact |
| Sun 21 | 17:00-19:00 | GitHub Pages deploy + README/disclosure checks | public URL serves the app |
| Sun 21 | 19:00-22:00 | R2_SUBMISSION.md + USER_TESTING results (if testers ran) | docs complete, no fabricated evidence |
| Mon 22 | 08:00-09:00 | Final verification: tests, build, deployed smoke test | all green |
| Mon 22 | 09:00-09:30 | Submit with buffer (cutoff 10:01) | submission recorded |

Buffer rule: nothing new after **08:00 IST on 22 Dec**. The last 90 minutes are only for verification and submission.

## 1b. Gated addition: "The Honesty Loop" (accepted 17 Dec, hermes-main as plan owner)

Source: /home/dhanushsr/Downloads/hackathons/find/WINNING_EDGE.md (3-agent sprint; self-audit by ses_d7d6eb, answer-loop by DeepSeek, synthesis by ses_d7c6e85e). **Gated: only after named-3 + core workflow are green in-window. Order is forced: S5 SPEC UI -> Self-Audit (standalone fallback) -> answer loop.** Pre-window: planning only; all code in-window.

- Beat arc (60 s demo): paste bakery -> tree/receipts/questions, SPEC INVALID -> judge plays client, answers 2 chips -> nodes flip Confirmed with provenance chip "From client reply" (never a request quote) -> coverage climbs, SPEC VALID, lock unlocks -> challenge a request-backed label (mask ALL quote spans, re-run analyze) -> label collapses "rested on <quote> chars X-Y" -> challenge a reply-backed label (remove answer + ledger entry, recompute via answerQuestion pipeline) -> falls back -> run self-audit: computed counter "X of Y request-backed labels collapsed without their quote; Z independent" (independent = neutral, never in numerator).
- Engine (pure TS): `Provenance` on BriefItem (request/reply/assumption/edit); invariant 1b = reply evidence is byte-verified option text, never free text; `answerQuestion(brief, questionId, option, replyText, span)`; `challengeLabel(brief, itemId)` two paths (request-backed mask-all vs reply-backed ledger-removal); verdicts `depended` | `independent` (never "upheld as true"); ~8 tests.
- UI: answer chips on question cards -> Clarify pane + reply transcript; TreeNode Challenge action + inline verdict + Restore; Trust-strip self-audit button; provenance chips.
- Cut order if time runs out: PII masking -> inline vague-term replacement (tooltip) -> full golden-set report -> **Self-Audit standalone (~4 h, no S5 dependency) is the minimum viable headline**.
- Freeze/revert rules unchanged: one commit per risky change, revert if red >45 min, freeze 08:00 on 22 Dec.

## 2. Scope order (do in this order, stop when time runs out)

1. ~~**Lexicon fixes** from `analysis/ENGINE_STRESS.md` (5 worst)~~ — **DONE 17 Dec (pre-window, disclosed)**: hyphenated counts, client-side responsibility, amount punctuation, decision gating, style reference + `brand guide` deliverable, `jaldi` vague term. 6 regression fixtures `s1-s6` added; 63/63 tests green; build clean. Fri 19 lexicon slot is free — pull S5 UI earlier.
2. **Source panel**: show the original request untouched; highlight every quoted span (colour by label); click a tree item to pin its span, hover to preview; click a span to focus the item.
3. **Deliverables checklist**: confirmed deliverables + features only, with checkboxes; unclear/missing excluded. Editable brief: confirmed detail first, then a visibly separate "To be confirmed" block for missing/unclear details (never display vague wording as settled).
4. **Inline vague-term replacement**: next to each flagged term show the lexicon replacement (e.g. `modern -> name the style or a reference site`).
5. **S5 SPEC tab UI**: chip in the trust strip (`Spec: INVALID (N undefined)` / `Spec valid`), type detection line + override dropdown, required-path tree with status (quote / assumption / edit / undefined), actions per error row (Accept assumption -> ledger, Ask client -> question pack, Edit -> brief), lock export enabled only when valid, draft export always.
6. **Golden-set eval**: extend the fixture runner to report per-case accuracy (items found, labels correct, quotes verified) over a curated set of 20-30 requests; print a summary table; keep it as a CI artifact.
7. **CI**: GitHub Actions `npm ci && npm test && npm run build`.
8. **PII masking**: only if steps 1-7 are done and green (emails/phones before any display/copy).

## 3. GitHub Pages deploy

1. Public repo: `Dhanush-sai-reddy/briefready` (confirm with the user; gh CLI is logged in as Dhanush-sai-reddy).
2. `vite.config.ts`: add `base: "/briefready/"` (project pages URL `https://dhanush-sai-reddy.github.io/briefready/`). If a custom domain is used, `base: "/"` + CNAME.
3. Deploy via GitHub Actions (preferred) or `gh-pages`:
   - Actions: build on push to main, upload `dist`, deploy with `actions/deploy-pages`.
   - gh-pages: `npm run build`, push `dist` to the `gh-pages` branch (`gh-pages -d dist` or `git subtree`).
4. Settings -> Pages -> source: GitHub Actions (or `gh-pages` branch).
5. Smoke test: open the URL, paste the bakery request, export the brief.
6. README/disclosure checks: live link at the top; Vite+React boilerplate disclosed; AI assistance disclosed; no secrets/keys in the repo; `.env` never committed; dependencies licence-audited; contribution table truthful (no placeholder names).

## 4. Out of scope for R2

- LLM-dependent core, accounts/auth, database, document/PDF/email ingestion, voice, shareable client link, version-diff workflow, marketplace/matching, email automation, multi-language, custom domain.
- No new "headline" feature beyond the three named improvements; the spec validator stays the strictness layer of #2.
- No backdating or rewriting history: the pre-window prototype commits stay visible and are disclosed.

## 5. Risks and rollback

| Risk | Likelihood | Mitigation / rollback |
|---|---|---|
| Lexicon fixes break existing fixtures | Med | Fix behind tests, one commit per fix; `git revert` the single commit if red |
| Source-panel sync consumes a day | Med | Ship hover + click on tree only, skip reverse direction first; panel is additive |
| S5 spec UI overruns | Med | Keep it a separate tab; required draft brief + copy never depend on it; ship chip-only version first |
| Deploy fails on Pages (base path, 404 on refresh) | Med | `base` correct, hash-free SPA (single page, no router), fallback `vite preview` + video demo |
| No testers recruited | Med | Never fabricate; report structured self-review and say testing is pending |
| Tests destabilised late | High | Freeze at 08:00 on 22nd; keep the 51-test suite as the gate; revert to last green tag |
| Time lost to docs | Low | R2_SUBMISSION is drafted on day 3, not day 4 |

Rollback policy: every risky change is one commit; if a step is red for >45 min, revert it and continue with the remaining scope. A green smaller product beats a broken bigger one.
