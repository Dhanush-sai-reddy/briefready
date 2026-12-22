# Feature Gap Matrix — BriefReady vs Top Live Competitors

Compiled 22 Dec from `RESEARCH_SWEEP_22DEC.md` (GitHub API, Parallel, Exa, Firecrawl) and live-site scans. "Top competitors" = repos/sites surfaced in the Round 1 corpus scan (821 repos, 495 READMEs read) plus the two named closest peers.

| Feature | BriefReady | Dhakshin16/briefready ("Spec Sense") | John-Varghese-EH/BriefReady | Typical live rivals |
|---|---|---|---|---|
| **Requirement tree as primary view** (scope → deliverables → features → dates → decisions) | ✅ **BriefReady's core differentiator** — `BriefTree.tsx` + `graph.ts`, leads the demo | ❌ No tree (flat register) | ❌ No tree | ❌ 0 of ~495 live sites lead with tree |
| **Depends-on / conflicts-with edges** | ✅ Paired reference badges per node | ❌ Contradiction detector exists but not tree-structured | ❌ Polarity detection only | ❌ Rarely drives questions |
| **Per-item why-receipt** (reason + triggering span on every label) | ✅ Every Unclear/Missing has reason + span | ⚠️ Quoted-approval register, no per-item receipts | ⚠️ Exact-offset matching, no receipts | ❌ ~28 of 495 carry per-item quote (~6%) |
| **Decision ledger** (accepted assumptions recorded, durable, exportable) | ✅ Ledger count in trust strip; R3: exportable "Decisions" section | ❌ No recorded ledger | ❌ No ledger | ❌ ~17 ledger mentions, none durable |
| **Offset-verified quotes** (byte-for-byte at character offsets) | ✅ `demoteUnverified`; quotes rejected/demoted if not byte-match | ⚠️ Quote-verification firewall claimed | ✅ Exact-offset matching with auto-downgrade | ⚠️ ggoswami777 claims it, buried in UI |
| **Honesty Loop** (challenge any label → watch what collapses without its evidence) | ✅ `challengeLabel` + mask-all challenge + self-audit counter | ❌ No challenge flow | ❌ No challenge flow | ❌ None found |
| **PII masking before analysis** (same-length blanking; offsets never shift) | ✅ `pii.ts` + `chatlog.ts`; emails/phones/UPI/names masked | ❌ Addresses not masked (per threat model) | ✅ Masks addresses | ❌ Varies |
| **Client never logs in** (zero-server `#client=` answer link via URL fragment) | ✅ Copy-only export; client taps answers on phone | ❌ Unknown | ❌ Unknown | ❌ Many require accounts |
| **Shareable question pack** (copy/paste to client; reply import flips labels) | ✅ `ImportReply.tsx` + `share.ts`; longest byte-match option mapping | ❌ No shareable pack | ❌ No shareable pack | ⚠️ vaishnavi-codes07 has this |
| **Deterministic, no LLM in trust path** (pure TS; no network; no clock; no randomness) | ✅ Engine never throws; same input ⇒ byte-identical brief | ❌ Hybrid LLM core | ❌ Hybrid LLM core | ❌ Most use LLM extraction |
| **Live demo deployed** | ✅ GitHub Pages (this repo) | ✅ Deployed | ✅ Deployed | Mixed |

## The gap BriefReady owns

No single competitor holds the combination: **tree + per-item why-receipts + recorded decision ledger + offset-verified quotes + Honesty Loop + zero-login client flow**. Pairwise overlaps are 1–3 repos each.

**Our originality budget** (per R2_SUBMISSION §4): structure and accountability, not contradiction detection or offline operation (both common in the corpus).

## Where rivals are moving (22 Dec)

- Dhakshin16/briefready: pushing video + card-control UI changes (presentation polish).
- John-Varghese-EH: bug fixes + browser extension push.
- haldkardevansh-76: UI entrance-sequence polish.
- swiftcoder0, venkatasaiaitha: no commits since 21 Dec.

**Our counter-assets:** live tree demo + screenshot in README + Honesty Loop differentiator + verified problem stats (Ignition 57% unbilled loss; Magesh 17–33% hallucination; freelancermap 55% unclear briefings).
