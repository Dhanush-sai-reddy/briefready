# BriefReady — Round 1 Submission: The Plan

> **CodeUnited India – National Hackathon (HackWithPune)** · Round 1: PDF Submission  
> Team: CodeUnited · Prepared 17 December 2026 · Deadline 18 December 2026, 18:00 IST  
> Prepared by Team CodeUnited with disclosed AI assistance (see §9).

> **In one paragraph.** BriefReady turns a client's chat message into a requirement tree you can defend: every line is either quoted verbatim from the client or explicitly marked as an open decision. The brief-review workflow is already crowded; in the sample we reviewed, no tool combined a requirement tree, a per-item "why" receipt and a recorded assumption ledger. We do - on a deterministic engine that structurally cannot mark an unverified quote as confirmed.

---

## 1. Problem Definition and Evidence

### The problem

Freelancers and small teams receive project requests as chat messages or emails. Those requests routinely omit the pages, features, content responsibilities, deadline, or definition of done. The builder fills the gaps by guessing; the client never sees the guess. Both sides then expect different results, and the mismatch surfaces only at delivery.

Example: *"Build a modern website quickly."* It states no page count, no functionality, no content owner, no deadline meaning. Every one of those is a decision someone must make before work starts.

### Why it is real (evidence)

- **Freelancers say so directly.** In freelancermap's *Freelancer-Kompass 2026* (wave 1, Nov–Dec 2025, n > 1,300 freelancers), **55%** named unclear requirements or briefings as a top collaboration challenge — ahead of delayed feedback (47%) and missing decisions (42%).
- **It costs real money.** GoodFirms' 2026 cost survey of 100+ software firms found **86%** say changing client needs is a recurring problem and **65.6%** say scope creep typically adds 10–25% to project cost. BCG's 2024 survey found only **30%** of large tech programmes met timeline, budget and scope goals.
- **The convergence is on the same feature set.** Nearly every implementation independently arrived at: paste a request → classify items as Confirmed / Unclear / Missing → highlight the supporting quote → generate client questions → editable brief → export. Independent convergence on the same workflow is what a genuine, well-understood problem looks like.
- **The gaps are consistent too.** Few implementations give the user a *reason* for each Unclear label, and roughly 1-2% show requirements as a linked structure (~8-10 of 495 READMEs after classifying 14 candidates; the top-starred repos do not). The corpus shows the problem is solved at the surface level far more often than at the reasoning level.

### Source request for the demo

> "Build a modern website quickly. We need a landing page and maybe a blog. Content will be ready soon. Budget is flexible."

This single request demonstrates vague terms (*modern*, *quickly*), unclear scope (*maybe a blog*), missing decisions (deadline, acceptance criteria, content ownership), and a flexible constraint that hides a real decision.

---

## 2. Target Users, Needs, and Setting

### Primary users

1. **Freelance developers and designers** (solo, 1–3 person studios) who quote and scope work from client messages. They need to convert a chat message into a defensible scope before committing a price.
2. **Small agencies / hackathon-scale product teams** where one person receives the request and another builds it. They need a shared, unambiguous artifact.

### Secondary users

3. **The client**, who never logs in. They receive the brief and the question list by copy/paste or link.

### Organisational setting

The tool is used at the boundary between a client and a small delivery team. The requester is usually a non-technical business owner or marketing lead; the receiver is a solo freelancer or a 2–5 person studio with no formal requirements process and no procurement tooling. The brief is created before a quote is sent, then shared with the client as text/PDF; the client never logs in.

### Context of use

- Used in the first 15 minutes of a project, usually with the client's raw message pasted in.
- Often on a laptop, often between other tasks; the tool must produce a useful result in one paste, not a multi-turn questionnaire.
- Output must be safe to send to a client: no invented facts, every uncertain point visibly marked.

### Needs

| Need | Consequence if unmet |
|---|---|
| Separate what was said from what was assumed | Builder quotes work the client never asked for |
| Catch vague words and contradictions | "Modern" and "quickly" become arbitrary scope |
| Know which decisions are still open | Deadline and content ownership surface late |
| A question list ready to send | The clarification round never happens |
| An editable, exportable artifact | The analysis does not survive contact with the client |

---

## 3. Research and Supporting Evidence

### Method

Competitor scan of the public BriefReady corpus: 495 READMEs scanned with every candidate match read, 12 deployed competitor apps reviewed live via rendered landing pages (`analysis/REPO_LANDSCAPE_ONLINE.md`), top implementations reviewed in depth (`ggoswami777`, `Aman-2311`, `Utkarshbyte`, `vaishnavi-codes07`, `hridaydedhia`, `shubham392007-sketch`).

External secondary evidence: freelancermap *Freelancer-Kompass 2026* (n > 1,300) — 55% name unclear requirements, 47% delayed feedback, 42% missing decisions; GoodFirms 2026 (100+ firms) — 86% report changing client needs, 65.6% report scope creep adding 10–25% cost; BCG 2024 — only 30% of large tech programmes met timeline, budget and scope. All three figures were verified live on 17 Dec 2026; the freelancermap figures match the primary press-release PDF and an independent heise.de report (`analysis/EVIDENCE_VERIFICATION.md`). No primary interviews were conducted in the planning phase; structured user testing (3–5 participants, protocol in `USER_TESTING.md`) is scheduled for the build phase.

### Field observations (public case reports)

Publicly documented cases show the same failure mode the surveys measure - unclear requirements at the start, silent scope growth mid-project, and rework neither side agreed to:

- An r/webdev freelancer's first $1,500 platform project grew into a multi-sided platform and the client ghosted at 80% completion; the thread's own summary: "the biggest freelancer skill is not coding, it's scope control, because unclear requirements and constant 'small changes' will quietly double a project before you realize it" (ref 6).
- An r/ProductManagement post describes a "Need a simple website" request that expanded through "one more page" additions; the practitioner's fix - splitting the one line into what is clear, what is assumed, and what is missing - is exactly the structure BriefReady enforces (ref 7).
- An agency case report describes two weeks of rework after a client, three weeks in, asked for a dashboard that had only been mentioned in a casual call and was never written down (ref 8).

These are public reports, not our own interviews; they corroborate the survey figures and the corpus scan rather than replacing them.

These corpus findings support the solution's positioning; the survey evidence in §1 is what establishes that the problem is real.

### What is already table stakes (do not claim as novelty)

- Paste → Confirmed / Unclear / Missing cards
- Quote highlighting for evidence
- Vague-term flagging ("modern", "ASAP", "simple")
- Generated client questions
- Editable brief + PDF/text export
- Completeness score (~11+ implementations)

### What is genuinely rare (verified in the corpus)

| Candidate differentiator | Repos with it | Verdict |
|---|---|---|
| Requirement tree / dependency map of the brief | **~8-10 of 495 (≤2%)** | Real gap — rare, not unique |
| Per-item rationale ("why is this Unclear?") | ~28 of 495 (~6%) | Real gap |
| Assumption / decision ledger | ~17 mention a ledger (3 decision, 1 assumption) | Narrow gap - assumption talk is common, a durable per-item ledger is not |
| Contradiction detection | ~129 of 495 | Not a gap |
| Offline / no-API-key deterministic core | 100+ of 495 | Not a gap |
| Coverage / completeness score | ~11-30 of 495 (11 exact phrase) | Not a gap |

Pairwise overlaps exist but are tiny (tree ∩ why-receipts = 1, tree ∩ ledger = 1, why ∩ ledger = 3); across all 495 READMEs the triple intersection is **0** - no scanned repo combines tree + per-item receipts + a recorded ledger.

The scan changed our plan: we will not claim contradiction detection or offline operation as originality. Our originality budget goes to the **structure of the brief** (a requirement graph) and the **accountability of every label** (a receipt for each one). Honest note on closest peers (analysis/COUNTEREXAMPLE_SCAN.md; live check of swiftcoder0's deployed app on 17 Dec 2026): a few corpus repos show graph/tree features. swiftcoder0's live ScopeMap is a real mind map + dependency tree with prerequisite arrows and original-wording receipts, but a live test found no per-item why-receipts, no assumption ledger, and its tree includes an "Inferred" filter of AI-inferred items; Optimus-9 has a decision-graph engine; amancollagejourney has an interactive flowchart editor. None of the top-starred repos show a tree, and no live app we could test combines tree + per-item why-receipts + a recorded assumption ledger under a no-invention invariant.

---

## 4. Proposed Solution and Value Proposition

### One-liner

**BriefReady turns one pasted project request into an editable brief that never blurs facts and assumptions: every requirement is verified against the original wording, labelled, and linked in a requirement graph you can defend to a client.**

### Value proposition

- **For the builder:** a scope you can quote from, with the client's own words attached to every line.
- **For the client:** a short, prioritised question list instead of an interrogation.
- **For both:** no silent invention. Anything not stated is visibly "To be confirmed".

### The differentiator in one sentence

Most tools produce a *flat list of labels*; BriefReady produces a *traceable structure*: each item carries its source quote, its reason, its links to related and conflicting items, and the decision it still blocks.

---

## 5. End-to-End Product Workflow

```
client message
   |
[normalise + segment]   offsets kept against the original text
   |
[extract]               deliverables, counts, dates, responsibilities, budget
   |
[verify]                quote must match the original at its offsets, else demote
   |
[classify]              confirmed | unclear | missing  + why-receipt
   |
[graph]                 depends-on / conflicts-with edges
   |
[questions]             priority = number of items unblocked
   |
[editable brief + checklist + spec check + export]
```

1. **Paste** the project request into one textarea.
2. **Parse** into sentence spans and candidate requirement statements.
3. **Classify** each candidate as **Confirmed**, **Unclear**, or **Missing**, attaching the exact source span.
4. **Verify**: a confirmed item must be backed by a verbatim quote of the required form (e.g. a number for a page count). If the quote does not verify, the item is demoted to Unclear.
5. **Flag** vague terms and **detect contradictions** between positive and negative statements ("has a blog" vs "no blog").
6. **Build the requirement graph**: scope → deliverables → constraints → open decisions, with edges for *depends on*, *conflicts with*, *answers*.
7. **Generate the brief**: editable fields; only confirmed details are filled; everything else says *To be confirmed*.
8. **Generate the question pack**, prioritised by how many unresolved items each question unblocks.
9. **Edit, copy, export.** The user can edit any field, accept an assumption explicitly (which re-labels it), and copy the brief or the questions.

### What a judge sees for the demo request

For the §1 request - *"Build a modern website quickly. We need a landing page and maybe a blog. Content will be ready soon. Budget is flexible."* - the current engine returns **10 items at 30% brief coverage**: 3 confirmed (website, landing page, and that content will be ready - availability, not ownership; each with its verbatim quote), 4 unclear (blog "maybe", budget "flexible", page list, look-and-feel "modern"), 3 missing decisions (deadline, tech, acceptance), and **8 prioritised questions**. One of them: *You said "…Budget is flexible". What does "flexible" mean here - Give a budget range or the ceiling?* The low coverage is the point: the tool shows how much of this request is actually settled, instead of writing a confident-sounding brief.

<figure>
<p class="req">Build a <span class="ok">modern website</span> <span class="vague">quickly</span>. We need a <span class="ok">landing page</span> and <span class="vague">maybe a blog</span>. <span class="ok">Content will be ready</span> <span class="vague">soon</span>. <span class="vague">Budget is flexible</span>.</p>
<table class="nodes">
<tr><td colspan="3"><b>Figure 1 - one request, both views (real engine output).</b> The client's wording is never altered; each extracted span is highlighted by status, and the same item appears as a node with its receipt.</td></tr>
<tr><th>Status</th><th>Item</th><th>Why</th></tr>
<tr><td class="ok">Confirmed</td><td>website</td><td class="why">named deliverable</td></tr>
<tr><td class="ok">Confirmed</td><td>landing page</td><td class="why">named with a concrete noun</td></tr>
<tr><td class="ok">Confirmed</td><td>content timing</td><td class="why">"Content will be ready" - the owner is not stated</td></tr>
<tr><td class="vague">Unclear</td><td>blog</td><td class="why">"maybe" - decide in or out</td></tr>
<tr><td class="vague">Unclear</td><td>budget</td><td class="why">"flexible" - give a range or ceiling</td></tr>
<tr><td class="miss">Missing</td><td>deadline</td><td class="why">"soon" is not a date</td></tr>
<tr><td class="miss">Missing</td><td>definition of done</td><td class="why">not mentioned</td></tr>
</table>
</figure>

<figure>
<p class="req">We need a <span class="ok">blog</span>. Actually <span class="conflict">no blog</span> for now.</p>
<table class="nodes">
<tr><td colspan="3"><b>Figure 2 - a contradiction becomes a question.</b> Both statements are kept, linked, and demoted to Unclear - never silently resolved.</td></tr>
<tr><th>Status</th><th>Item</th><th>Why</th></tr>
<tr><td class="vague">Unclear</td><td>blog</td><td class="why">conflicts with "no blog"</td></tr>
<tr><td class="vague">Unclear</td><td>no blog</td><td class="why">conflicts with "blog"</td></tr>
<tr><td class="conflict">Question</td><td>blog in or out?</td><td class="why">You said "blog", but also "no blog". Which one is correct?</td></tr>
</table>
</figure>

### The 60-second demo

1. **0-10 s** - click the *Bakery website* sample (or paste the §1 request).
2. **10-25 s** - the tree appears: a deliverable, features, an Unclear item, and a why-receipt on every node ("named, but the request does not say what it must contain").
3. **25-40 s** - the question pack: each question shows what it unblocks, why it matters, and 2-4 client-ready answers.
4. **40-50 s** - accept one assumption: it turns Confirmed and the decision ledger records it as *assumption, not from client text*.
5. **50-60 s** - copy the brief or the questions, or download the Markdown draft. The machine-verifiable lock file is a later step.

---

## 6. Planned Features

### Core (must ship)

1. **Paste-and-review** with the original request displayed beside the analysis.
2. **Three-state labelling** (Confirmed / Unclear / Missing) with a verbatim quote for every Confirmed and Unclear item.
3. **Vague-term detector** with a suggested tighter replacement (e.g. "modern" → name the style or a reference site; "ASAP" → a calendar date).
4. **Missing-decision detector** (deadline, content owner, acceptance criteria, page list, budget meaning).
5. **Editable brief** with *To be confirmed* placeholders.
6. **Prioritised client question list**, copyable.

### Differentiators (the three improvements we name)

1. **Requirement graph** (tree + dependency + conflict edges), not just cards. Rare in the corpus (~8-10 of 495, about 2%); absent from the top-starred repos; closest peers noted in §3.
2. **Why-receipts**: every Unclear or Missing label carries a short reason and the span that triggered it, plus a decision ledger so assumptions are tracked, never silent. Rare (~28 of 495, ~6%).
3. **Contradiction-aware question pack**: questions are generated from graph edges ("You said the blog is required and also out of scope — which is it?"), ordered by how many items they unblock.

**Strictness layer (planned):** validates the brief against a typed project spec whose required-field model mirrors the individual-requirement quality characteristics of ISO/IEC/IEEE 29148 (necessary, unambiguous, complete, consistent, verifiable, traceable) (which decisions a website, e-commerce, web app or branding brief must settle); every required field must trace to a verified quote, an accepted assumption or a user edit before a machine-verifiable lock file can be exported. Nothing is silently defaulted, and the draft brief and copy flow always work.

### Explicitly out of scope

- Accounts, databases, payments, integrations (none required).
- Multi-document uploads.
- Client portal with logins (a no-login link is a possible later step, not Round 1).

**Known limitations:** the lexicon is English-only; unseen phrasings degrade to Missing/Unclear, never to an invented requirement.

---

## 7. Technology Stack

- **Frontend:** React + TypeScript + Vite. A single-page app; no backend is needed for the core workflow.
- **Styling:** Tailwind CSS; accessible contrast, keyboard navigable.
- **Analysis engine:** a deterministic TypeScript rules module (sentence segmentation, pattern lexicon, quote verification, contradiction rules, graph builder). No network call required.
- **No LLM dependency:** the complete brief is produced with the network off; no model calls in the required or shipped path.
- **Testing:** Vitest tests for the engine (fixtures of real requests). Browser E2E is a later step.
- **Deployment:** static build on GitHub Pages (Vercel/Netlify as fallback) with a public repository.

### Integrations

None. No accounts, no database, no third-party APIs, no model calls; the core analysis runs in the browser with no network call.

See `ENGINE_SPEC.md` (typed Brief contract + 6 invariants) and `TREE_VIEW_SPEC.md` (UX) for the detailed technical design.

### Architecture at a glance

```
lexicon.json + specs/*.json        data only (no rules hardcoded in the engine)
        |
src/engine/  (pure TypeScript: no DOM, no network, deterministic)
  normalize -> segment -> extract -> verify -> classify -> graph -> questions -> coverage
  spec.ts: brief contract validator (derive instance, validate, lock digest)
        |
src/ui/  React + TypeScript + Vite  (tree, list, editable brief, question pack)
        |
Vitest suite: fixtures, invariants, determinism, edge cases, spec
```

The engine is a pure function (`analyze(request) -> Brief`): the same input always produces byte-identical output, which is why the quote offsets and the brief can be tested without a browser.

### Data sources

- No external datasets. The rule lexicon and decision checklists are authored by the team and shipped as versioned JSON.
- The only input is the text the user pastes; nothing leaves the browser in the core flow.

---

## 8. Responsible Design

- **Privacy:** the core analysis runs entirely in the browser; pasted text is not sent to any server and is kept only in local storage, with a visible "clear" control.
- **No silent invention:** a UI invariant, enforced in the engine, that an item without a verified quote can never render as Confirmed.
- **Human oversight:** the tool drafts; the user edits and approves. Every generated question and field is editable, and accepted assumptions are explicitly recorded in the decision ledger.
- **Security:** no accounts, no secrets in the client, no third-party scripts in the core path; dependency licences audited.
- **Accessibility:** semantic HTML, contrast checked, full keyboard operation, labelled status chips (colour is never the only signal).
- **Honesty in output:** the brief states it is a draft and that unresolved fields are open decisions.

---

## 9. Development Plan and Roles

| Round | Planned work | Intended outcome |
|---|---|---|
| 1 — Plan | Define the problem, users, evidence, workflow, architecture, scope, and responsibilities. | A feasible, reviewable plan with a clear problem/solution fit. |
| 2 — Build | Implement the deterministic engine, quote verification, requirement graph, editable brief, question pack, and core export flow. | A working end-to-end product that turns one pasted request into a traceable draft brief. |
| 3 — Finish | Improve extraction coverage, handle edge cases, refine accessibility and usability, and document testing, limitations, and roadmap. | A more reliable, usable product with the three named improvements completed and demonstrated. |

**Build sequence:** engine and fixtures → core UI → graph and question pack → export → testing and hardening. The exact scope will be adjusted to the time and feedback available in each round.

**Cut order if time runs short:** core workflow → tree, receipts, ledger, questions → spec tab and lock export → stretch (source panel, self-audit). **Rollback:** each risky change is one commit; revert it if it is still red after 45 minutes.

**Roles:**

| Member | Role | Owns |
|---|---|---|
| Dhanush Sai Reddy D | Team lead — research, design + build | Round 1 contribution: ROUND1_PLAN, ENGINE_SPEC, corpus scan, evidence. Planned ownership for later rounds (proposed, not yet built): engine, UI, deployment. |
| AI assistant (disclosed) | Research aid + pair programmer | drafting, analysis, code assistance (rule 7) |

> Participant names and contributions are confirmed as truthful by the team (rules 14, 17).

### Disclosures

- **Templates/boilerplate:** Vite + React starter (disclosed under rule 6).
- **AI assistance:** used for research summarisation, drafting and code assistance (disclosed under rule 7).


---

## 10. Expected Impact

- **Time:** a first-pass brief in under a minute instead of a 30-minute scoping call (expected, not yet measured).
- **Quality:** fewer mid-project scope changes because open decisions are named on day one.
- **Trust:** the client sees their own words quoted back, which lowers the cost of the clarification round.

---

## Proposed work across the three rounds and beyond

*Everything below is proposed future work, not a claim about what exists today.*

### Round 1 - the plan (this submission)

Define the problem, the users, the evidence, the proposed solution, the workflow, the feature set, the stack and the responsible-design considerations.

### Round 2 - proposed: the build

- Paste-and-review with the original wording shown beside the analysis and span highlighting.
- Requirement tree with depends-on and conflicts-with edges, why-receipts and the decision ledger.
- Contradiction-aware question pack with suggested answers.
- Editable brief, deliverables checklist, copy and Markdown export.
- Brief spec validator, with a lock export enabled only when nothing required is undefined.
- Static deployment and a public repository.

### Round 3 - proposed: the finish

- Usability and accessibility pass, including a keyboard-only run.
- User testing with 3-5 freelancers, with documented results.
- Reliability work: edge cases, long input, and non-English text that degrades to Missing/Unclear rather than inventing.
- Documentation, known limitations and the final report.

### After the event - where it could go

- **Client reply loop:** paste the client's answers and watch the brief update, with no login.
- **Self-audit:** challenge any label and see whether it survives without its supporting quote.
- **No-login question link** for the client (would need a small backend; any server-backed sharing would be opt-in, with the user choosing what text to share).
- **Multi-language lexicon** and PDF/email ingestion.
- **Saved projects and team workspaces** for small studios.
- **Optional integrations** (Notion, Slack) only if users ask for them.

Each item is an option, not a commitment; the deterministic core stays the default.

<p style="page-break-before: always;"></p>
## Judging Map

| Criterion (25/25/20/15/15) | Where answered |
|---|---|
| Understanding of the problem (25) | §1–2, source request demo |
| Proposed solution (25) | §4–6 |
| Technical plan (20) | §7, engine architecture |
| Originality (15) | §3 gap table + §6 three named improvements |
| Feasibility and scope (15) | §6 in/out of scope + §9 phases |

---

## Round 1 Submission Checklist (Problem Statement)

| Round 1 required item | Where answered |
|---|---|
| Problem definition and evidence showing the problem is real | §1, §3, References |
| Target users, their needs and the organisational setting | §2 |
| Research, interviews, observations, surveys or other supporting evidence | §3 (`RESEARCH_EVIDENCE.md`): secondary surveys + 495-README corpus scan; no primary interviews in the planning phase — structured user testing is scheduled in the build phase |
| Proposed solution, value proposition and end-to-end product workflow | §4–§5 |
| Planned features, technology stack, integrations and data sources | §6–§7 |
| Responsible-design considerations (privacy, security, human oversight) | §8 |
| Development plan, role allocation and expected impact | §9–§10 |

<p style="page-break-before: always;"></p>
## References

1. freelancermap, *Freelancer-Kompass 2026*, wave 1 (17 Nov – 3 Dec 2025, n > 1,300 freelancers): primary press release PDF, 9 Dec 2025: https://www.freelancermap.ch/media/press_release/2025-12-09-PM-Kompass-Zusammenarbeit-Branchen.pdf · reported by Onpulson, 9 Dec 2025: https://onpulson.de/85011/freelancer-kompass-2026-projektunsicherheit-erreicht-neuen-hoechststand/ · independently restated by heise online: https://www.heise.de/news/Freelancer-Kompass-IT-Branche-mit-23-Prozent-Auftragsrueckgang-11108309.html (all accessed and verified 17 Dec 2026)
2. GoodFirms, *Custom Software Development Cost Survey 2026* (Sep–Oct 2025, 100+ firms): https://goodfirms.co/resources/custom-software-development-cost-survey (accessed and verified 17 Dec 2026)
3. BCG 2024 survey (1,000+ C-suite executives, 59 countries), cited in Hercules.app, *24 software project failure statistics for 2026* (4 Nov 2026, updated 2 Dec 2026): https://hercules.app/software-project-failure-ai-development-statistics (accessed and verified 17 Dec 2026)
4. ISO/IEC/IEEE 29148:2018, *Systems and software engineering - Life cycle processes - Requirements engineering* (Edition 2, 2018; reviewed and confirmed 2024): https://www.iso.org/standard/72089.html (accessed 17 Dec 2026)
5. Public BriefReady corpus, 17 Dec 2026: 495 READMEs scanned, 12 deployed competitor apps reviewed live (see `analysis/`).
6. r/webdev, *Freelancers! How do you prepare to develop a project for a client?* (discussion thread, accessed 17 Dec 2026): https://www.reddit.com/r/webdev/comments/1tddpb3/
7. r/ProductManagement, *How a "simple website" request almost turned into 40% extra work (and what fixed it)* (post, accessed 17 Dec 2026): https://www.reddit.com/r/ProductManagement/comments/1spus3p/
8. AdvizeU, *Freelance Client Onboarding: How to Turn a New Client Into a Smooth Project* (agency case report, accessed 17 Dec 2026): https://advizeu.com/career/freelance-client-onboarding-how-to-turn-a-new-client-into-a-smooth-project
