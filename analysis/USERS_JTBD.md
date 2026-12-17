# Users & Jobs-to-be-Done

Coordinator, 2026-12-17. Companion to `ROUND1_PLAN.md` §2 and §5.

## 1. Personas

**Organisational setting:** the tool is used inside a 1-3 person service business (solo freelancer or small studio) that prices fixed-scope work from client messages, with a non-technical small-business client on the other side who never logs in.

### Persona A — Priya, solo freelance web developer (primary)

- **Who:** 29, freelance web developer, 3 years solo, takes 2–4 client projects a month from WhatsApp, email and Upwork.
- **Context:** No project manager, no requirements template, no procurement tooling. Quotes fixed price from memory of "what such sites cost".
- **Trigger:** A message arrives — *"Hi, need a website for my bakery, modern and quick, can you do it?"* — and she has to reply with a price and a date.
- **What she does today (workaround):** Reads the message, guesses the scope, replies with "sure, I can do that for $X". Maybe sends a list of questions in chat. Scope gaps surface when the client says "wait, I thought the shop would take payments" at delivery.
- **Job story:** *When a vague project request arrives and I need to send a quote, I want to know exactly what the client did and did not commit to, so I can price the work and ask only the questions that change the price.*
- **What "done" looks like:** a one-page scope with the client's own words, the gaps marked "to confirm", and a short question list she can paste into the reply.
- **What she does not want:** another account, another dashboard, another AI that invents requirements.

### Persona B — Arjun, lead of a 3-person design/build studio (primary)

- **Who:** 34, runs a 3-person studio (designer, developer, him). Takes 4–6 projects at a time.
- **Context:** He scopes the deal, then hands the kickoff to a designer and developer. Handoff is a Notion page pasted from the client chat.
- **Trigger:** Client request comes in; he needs an internal brief the team can build from, before the designer wastes days on the wrong thing.
- **Job story:** *When I hand a client request to my team, I want a single shared brief that links each requirement to the client's wording and flags open decisions, so the team stops re-litigating the scope in Slack.*
- **What "done" looks like:** a Markdown brief with Confirmed / Unclear / Missing per item, a receipt for every label, and a prioritised question list he can send to the client before kickoff.
- **What he does not want:** a freemium template marketplace, or a tool that requires the client to create an account.

### Secondary — Sarah, the client

- Business owner, non-technical. Never logs in. Receives the question list (copy/paste or text). Her job: answer 5–8 short questions instead of a 60-message chat.

## 2. Current workflow and where it fails

| Step | What happens today | Failure point | BriefReady role |
|---|---|---|---|
| 1. Request arrives | WhatsApp / email / marketplace message, 1–5 sentences, mixed signals | Vague words ("modern", "quickly") and missing decisions are invisible | Paste it unchanged |
| 2. Builder reads it | Skims, mentally fills gaps from experience | **Silent assumptions** become scope (the #1 failure) | Label each item Confirmed / Unclear / Missing; mark gaps explicitly |
| 3. Price & reply | Fixed-price quote from guesswork; maybe 1–2 questions in chat | Price anchored before scope is clear; questions are random not prioritised | Prioritised question pack ordered by decisions unblocked |
| 4. Kickoff / handoff | Restates the brief from memory or a Notion copy | Scope drifts; conflicts ("no blog" vs "blog") go unnoticed | Requirement tree with depends-on / conflicts-with edges |
| 5. Delivery | Client disputes what was agreed | No shared artifact; "I never said that" | Editable brief; quotes stay attached to every label; assumptions in the decision ledger |

**The core failure:** between step 1 and step 3 the builder replaces the client's words with their own assumptions, and nothing on screen distinguishes the two.

## 3. Needs → product requirement map

| Need | Product requirement | Where it lives |
|---|---|---|
| Separate what was said from what was assumed | Every Confirmed item must carry a verbatim quote whose offsets verify against the original text; nothing Confirmed without a quote | `verify.ts`, invariants test, `BriefItem.quote` |
| Catch vague words and contradictions | Vague-term flagging with a replacement suggestion; polarity-based conflict detection demotes both sides | `vague.ts`, `contradictions.ts` |
| Know which decisions are still open | 10 decision categories, priority-ordered, suppressed when already answered | `lexicon.json`, `analyze.ts` |
| A question list ready to send | One question per vague term / conflict / missing decision, priority = number of items it unblocks | `questions.ts` |
| An editable artifact that survives the client | Editable brief; edits/assumptions logged as "not from client" | `EditableBrief.tsx`, decision ledger in `briefStore.ts` |
| Trust in the labels | Why-receipt on every item: the reason for its label | `BriefItem.reason`, `TreeNode.tsx` |
| Work offline / in privacy | No network in the core path; optional only | engine is pure TS |
| Not be another card grid | Requirement tree is the primary view | `BriefTree.tsx` |

## 4. Client-side journey (Sarah)

1. Receives the question list (5–8 questions, most impactful first) from Priya.
2. Answers in one message: date, pages, content owner, acceptance.
3. Priya pastes answers into BriefReady → new items become Confirmed; assumptions already in the ledger stay flagged as assumptions.

No account, no link-based form in v1 (deliberately out of scope — see `ROUND1_PLAN.md` §6).

## 5. Job map and current alternatives (subq-savant review, 2026-12-17)

The job, decomposed - each step is a place the tool can help or get in the way:

| Job step | What Priya/Arjun actually does | Current alternative | BriefReady's part |
|---|---|---|---|
| Prepare | Reads the message, opens old quotes for "similar" projects | Memory, old WhatsApp threads | Paste once, see the request untouched |
| Define | Decides what the client actually committed to | Mental model, often wrong | Label each item Confirmed / Unclear / Missing with a quote |
| Locate | Finds the gaps that change the price | Ad hoc, depends on mood | Open decisions list + why-receipts |
| Confirm | Asks the client the fewest questions that matter | Random questions in chat | Question pack ordered by items unblocked |
| Execute | Builds, with scope drifting | No shared artifact | Tree with depends-on / conflicts-with edges |
| Verify | Argues at delivery about what was agreed | "I never said that" | Editable brief; quotes stay attached; ledger marks assumptions |

**Hiring triggers:** an inbound request that sounds clear but is not; a price that must be sent today; a handoff to a second person.

**Firing triggers (why users abandon these tools):** an account wall, a chat UI that answers instead of auditing, invented requirements, and output that cannot be pasted into the client thread. BriefReady's design answers all four: no account, no chat, quote-or-demote, Markdown out.

## 6. Client-side journey friction (Sarah)

| Friction | Today | BriefReady target |
|---|---|---|
| Effort | 60-message back and forth | 5-8 numbered questions |
| Trust | "Are these your words or mine?" | Her own phrases quoted back |
| Commitment | Feels like signing a contract | Answers are inputs; the brief is the builder's draft |
| No account | Most tools force a login | Copy/paste text; no login in v1 |


## 7. What this means for the build

- **Primary view must be the brief/tree, not a dashboard** — both personas want one artifact to send, not a workspace.
- **Copy/paste beats accounts** — the client never logs in; the artifact must work as Markdown text.
- **Never invent** — Persona A's trust breaks the moment the tool states a requirement the client never said. This is why every Confirmed item has an offset-verified quote and "To be confirmed" is visible everywhere.
- **Prioritise the question list by what it unblocks** — Priya will only send 5–8 questions; the first ones must be the deadline, acceptance and page count.
