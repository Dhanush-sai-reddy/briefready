# PS Compliance Matrix — Round 1 Submission ("The Plan")

Coordinator review of `ROUND1_PLAN.md` against the CodeUnited BriefReady problem statement (2026-12-17).

Legend: ✅ covered · ⚠️ thin / needs strengthening · ❌ missing — must add.

## 1. Mandatory Round 1 submission items

| PS requirement (verbatim) | Where in our docs | Status | Fix |
|---|---|---|---|
| "Problem definition and evidence showing that the problem is real." | ROUND1_PLAN §1 + RESEARCH_EVIDENCE.md | ✅ | — (stats added; keep sources) |
| "Target users, their needs and the organisational setting in which the product will be used." | ROUND1_PLAN §2 | ⚠️ | "Organisational setting" is only implied by "Context of use". Add an explicit sub-section: solo freelancer vs 2–5-person studio vs client side (agency-client relationship, who owns scope, no procurement tooling). |
| "Research, interviews, observations, surveys or other supporting evidence." | §3 + RESEARCH_EVIDENCE | ⚠️ | §3 describes only the corpus scan; the surveys sit in §1/RESEARCH_EVIDENCE. Add the survey figures to §3 and state plainly: no primary interviews yet (2° surveys + 495-README corpus scan), primary user tests scheduled per USER_TESTING.md. |
| "Proposed solution, value proposition and end-to-end product workflow." | §4, §5 | ✅ | — |
| "Planned features, technology stack, integrations and data sources." | §6, §7 | ⚠️ | **Integrations are not stated.** Add a line: "Integrations: none — no accounts, no third-party APIs required; everything runs in the browser." Data sources are present. |
| "Responsible-design considerations, including privacy, security and human oversight." | §8 | ✅ | Present; add one line that secrets/keys are never present (no backend) and dependency licences are audited. |
| "Development plan, role allocation and expected impact." | §9, §10 | ⚠️ | Roles are generic labels ("Build lead", "Design + Build", "Whole team") and no team-member names. Rule 14 + R2 requires "clear statement of each team member's contribution". Replace with explicit table: member / role / owned artifacts. Disclose AI agents used (rule 7 + Submission Integrity). |

## 2. Judging criteria — Round 1 (100 pts)

| Criterion | Pts | Evidence we give the judge | Status | Risk / fix |
|---|---|---|---|---|
| Understanding of the problem statement | 25 | §1 problem + §2 users + evidence stats (55% / 86% / 30%) + demo request analysis | ✅ | Strong if the stats stay; add the "organisational setting" paragraph. |
| The proposed solution | 25 | §4 value prop + §5 workflow + §6 features + tree spec | ✅ | Make sure §5 workflow describes the tree/graph visibly (current §5 step 6 mentions graph; good). |
| Technical plan | 20 | §7 stack + ENGINE_SPEC.md + IMPLEMENTATION_PLAN.md | ✅ | Reference ENGINE_SPEC + TREE_VIEW_SPEC in §7 ("see ENGINE_SPEC.md §1 for typed contract; invariants") so judges can find the depth. |
| Originality of approach | 15 | §3 gap table (1/495 tree; 8/495 receipts) + §6 three named improvements | ✅ | Keep the gap table honest: do not claim contradiction/offline as novelty anywhere else in the doc. |
| Feasibility and scope | 15 | §6 out-of-scope + §9 phases + coverage of fixtures | ⚠️ | Add a small "Milestones / timeline" line (plan → engine+fixtures → UI → deploy → user test) and state the time budget. |

## 3. Suggested concrete edits (apply to ROUND1_PLAN.md)

1. §2 add:

   > **Organisational setting.** The tool is used at the boundary between a client and a small delivery team. The requester is usually a non-technical business owner or marketing lead; the receiver is a solo freelancer or a 2–5 person studio with no formal requirements process and no procurement tooling. The brief is created before a quote is sent, then shared with the client as a text/PDF; the client never logs in.

2. §3 add after the method paragraph:

   > External secondary evidence: freelancermap *Freelancer-Kompass 2026* (n > 1,300) — 55% name unclear requirements, 47% delayed feedback, 42% missing decisions; GoodFirms 2026 (100+ firms) — 86% changing client needs, 65.6% scope creep adds 10–25% cost. No primary interviews were conducted in the planning phase; structured user testing (3–5 participants, protocol in USER_TESTING.md) is scheduled for the build phase.

3. §7 add:

   > **Integrations:** none. No accounts, no database, no third-party APIs; the core analysis runs in the browser with no network call. Optional LLM assist is not part of the required path.

   > See `ENGINE_SPEC.md` (typed Brief contract + 6 invariants) and `TREE_VIEW_SPEC.md` (UX) for the detailed technical design.

4. §9 replace generic roles with:

   | Member | Role | Owns |
   |---|---|---|
   | <team member name> | Team lead — design + build | engine, UI, deployment |
   | <team member name> | Research + analysis | ROUND1_PLAN, ENGINE_SPEC, corpus scan, evidence |
   | AI assistant (disclosed) | Pair/research aid | drafting + code assistance, per rule 7 |

   (User must fill the real participant names — rule 17 requires truthful info.)

5. §9 add milestone timeline: R1 plan (done) → R2 engine + fixtures → UI → deploy → user test → R3 report.

## 4. Verdict

Round 1 plan is ~90% compliant. Five edits close the gap: organisational setting, survey figures in §3, explicit "Integrations: none", named role allocation + AI disclosure, and milestone timeline. All five are text additions — no rework.
