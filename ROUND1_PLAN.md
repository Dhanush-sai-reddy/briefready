# BriefReady — Round 1 Submission: The Plan

> Team: CodeUnited · Workspace: `codeunited`
> Drafted by: subq-savant (analysis) · Coordinator: BriefReady lead (design/build)

---

## 1. Problem Definition and Evidence

### The problem

Freelancers and small teams receive project requests as chat messages or emails. Those requests routinely omit the pages, features, content responsibilities, deadline, or definition of done. The builder fills the gaps by guessing; the client never sees the guess. Both sides then expect different results, and the mismatch surfaces only at delivery.

Example: *"Build a modern website quickly."* It states no page count, no functionality, no content owner, no deadline meaning. Every one of those is a decision someone must make before work starts.

### Why it is real (evidence)

- **Freelancers say so directly.** In freelancermap's *Freelancer-Kompass 2026* (wave 1, Nov–Dec 2025, n > 1,300 freelancers), **55%** named unclear requirements or briefings as a top collaboration challenge — ahead of delayed feedback (47%) and missing decisions (42%).
- **It costs real money.** GoodFirms' 2026 cost survey of 100+ software firms found **86%** say changing client needs is a recurring problem and **65.6%** say scope creep typically adds 10–25% to project cost. BCG's 2024 survey found only **30%** of large tech programmes met timeline, budget and scope goals.
- **Market saturation is the evidence.** A scan of the public BriefReady corpus on GitHub found **776 repositories** using the BriefReady name and brief-review concept (live count, 17 Dec 2026); **495 READMEs** were read in full and the top deployed competitors were reviewed live. Hundreds of independent teams, in a short window, converged on the same product. That is a strong signal the pain is real and commonly felt.
- **The convergence is on the same feature set.** Nearly every implementation independently arrived at: paste a request → classify items as Confirmed / Unclear / Missing → highlight the supporting quote → generate client questions → editable brief → export. Independent convergence on the same workflow is what a genuine, well-understood problem looks like.
- **The gaps are consistent too.** Very few implementations give the user a *reason* for each Unclear label, and almost none show requirements as a linked structure. The corpus shows the problem is solved at the surface level far more often than at the reasoning level.

### Source request for the demo

> "Build a modern website quickly. We need a landing page and maybe a blog. Content will be ready soon. Budget is flexible."

This single request demonstrates vague terms (*modern*, *quickly*), unclear scope (*maybe a blog*), missing decisions (content owner, deadline, acceptance criteria), and a flexible constraint that hides a real decision.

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

Competitor scan of the public BriefReady corpus: 776 repositories indexed, 495 READMEs read, 12 deployed competitor apps reviewed live via rendered landing pages (`analysis/REPO_LANDSCAPE_ONLINE.md`), top implementations reviewed in depth (`ggoswami777`, `Aman-2311`, `Utkarshbyte`, `vaishnavi-codes07`, `hridaydedhia`, `shubham392007-sketch`).

External secondary evidence: freelancermap *Freelancer-Kompass 2026* (n > 1,300) — 55% name unclear requirements, 47% delayed feedback, 42% missing decisions; GoodFirms 2026 (100+ firms) — 86% report changing client needs, 65.6% report scope creep adding 10–25% cost. No primary interviews were conducted in the planning phase; structured user testing (3–5 participants, protocol in `USER_TESTING.md`) is scheduled for the build phase.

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
| Requirement tree / dependency map of the brief | **1 of 495** | Real gap |
| Per-item rationale ("why is this Unclear?") | ~8 of 495 | Real gap |
| Contradiction detection | ~113 of 495 | Not a gap |
| Offline / no-API-key deterministic core | ~43 of 495 | Not a gap |
| Coverage / completeness score | ~11+ of 495 | Not a gap |

The scan changed our plan: we will not claim contradiction detection or offline operation as originality. Our originality budget goes to the **structure of the brief** (a requirement graph) and the **accountability of every label** (a receipt for each one).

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

1. **Paste** the project request (one textarea; optional title).
2. **Parse** into sentence spans and candidate requirement statements.
3. **Classify** each candidate as **Confirmed**, **Unclear**, or **Missing**, attaching the exact source span.
4. **Verify**: a confirmed item must be backed by a verbatim quote of the required form (e.g. a number for a page count). If the quote does not verify, the item is demoted to Unclear.
5. **Flag** vague terms and **detect contradictions** between positive and negative statements ("has a blog" vs "no blog").
6. **Build the requirement graph**: scope → deliverables → constraints → open decisions, with edges for *depends on*, *conflicts with*, *answers*.
7. **Generate the brief**: editable fields; only confirmed details are filled; everything else says *To be confirmed*.
8. **Generate the question pack**, prioritised by how many unresolved items each question unblocks.
9. **Edit, copy, export.** The user can edit any field, accept an assumption explicitly (which re-labels it), and copy the brief or the questions.

---

## 6. Planned Features

### Core (must ship)

1. **Paste-and-review** with the original request displayed beside the analysis.
2. **Three-state labelling** (Confirmed / Unclear / Missing) with a verbatim quote for every Confirmed and Unclear item.
3. **Vague-term detector** with a suggested tighter replacement.
4. **Missing-decision detector** (deadline, content owner, acceptance criteria, page list, budget meaning).
5. **Editable brief** with *To be confirmed* placeholders.
6. **Prioritised client question list**, copyable.

### Differentiators (the three improvements we name)

1. **Requirement graph** (tree + dependency + conflict edges), not just cards. Rare in the corpus (1/495).
2. **Why-receipts**: every Unclear or Missing label carries a short reason and the span that triggered it, plus a decision ledger so assumptions are tracked, never silent. Rare (~8/495).
3. **Contradiction-aware question pack**: questions are generated from graph edges ("You said the blog is required and also out of scope — which is it?"), ordered by how many items they unblock.

### Explicitly out of scope

- Accounts, databases, payments, integrations (none required).
- Multi-document uploads.
- Client portal with logins (a no-login link is a possible later step, not Round 1).

---

## 7. Technology Stack

- **Frontend:** React + TypeScript + Vite. A single-page app; no backend is needed for the core workflow.
- **Styling:** Tailwind CSS; accessible contrast, keyboard navigable.
- **Analysis engine:** a deterministic TypeScript rules module (sentence segmentation, pattern lexicon, quote verification, contradiction rules, graph builder). No network call required.
- **Optional assist:** an LLM layer can be added behind a flag for wording polish, but the product must produce a complete brief with the network off.
- **Testing:** Vitest unit tests for the engine (fixtures of real requests), plus browser E2E for the core flow.
- **Deployment:** static build on Vercel (or Netlify) with a public repository.

### Integrations

None. No accounts, no database, no third-party APIs are required; the core analysis runs in the browser with no network call. An optional LLM assist is not part of the required path.

See `ENGINE_SPEC.md` (typed Brief contract + 6 invariants) and `TREE_VIEW_SPEC.md` (UX) for the detailed technical design.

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

| Phase | Work | Deliverable |
|---|---|---|
| 1. Plan | Problem, research, solution, architecture (this document) | `ROUND1_PLAN.md`, `ENGINE_SPEC.md`, `TREE_VIEW_SPEC.md` |
| 2. Engine | Segmentation, lexicon, quote verification, contradiction rules, graph builder + tests | `src/engine/` + green fixture suite |
| 3. UI | Paste view, requirement tree, editable brief, question pack, copy/export | `src/ui/` |
| 4. QA | Fixture suite of real requests, edge cases (empty, huge, non-project text), accessibility pass | tests + QA notes |
| 5. Finish | Deployed link, README, roadmap, disclosure of tools | live URL + repo |

**Milestones:** R1 plan → R2 engine + fixtures → R2 UI + deploy → user test (3–5 people) → R3 report + roadmap.

**Roles:**

| Member | Role | Owns |
|---|---|---|
| <team member name> | Team lead — design + build | engine, UI, deployment |
| <team member name> | Research + analysis | ROUND1_PLAN, ENGINE_SPEC, corpus scan, evidence |
| AI assistant (disclosed) | Research aid + pair programmer | drafting, analysis, code assistance (rule 7) |

> Participant names are to be filled by the team with truthful information (rule 17). Every member's contribution is stated in the submission (rule 14).

### Disclosures

- Templates/boilerplate: Vite + React starter (disclosed).
- AI assistance: used for research summarisation, drafting and code assistance (disclosed per rule 7); all product code is written during the build window.

---

## 10. Expected Impact

- **Time:** a first-pass brief in under a minute instead of a 30-minute scoping call.
- **Quality:** fewer mid-project scope changes because open decisions are named on day one.
- **Trust:** the client sees their own words quoted back, which lowers the cost of the clarification round.

### Success measures for Round 2

- One pasted request runs end to end with no network.
- Every Confirmed item shows a verbatim, offset-verified quote.
- The graph renders with at least *depends on* and *conflicts with* edges.
- Copy and edit work on every generated field.
- A small user test (3–5 people) reports the brief is safer to send than a raw chat message.

---

## Judging Map

| Criterion (25/25/20/15/15) | Where answered |
|---|---|
| Understanding of the problem (25) | §1–2, source request demo |
| Proposed solution (25) | §4–6 |
| Technical plan (20) | §7, engine architecture |
| Originality (15) | §3 gap table + §6 three named improvements |
| Feasibility and scope (15) | §6 in/out of scope + §9 phases |
