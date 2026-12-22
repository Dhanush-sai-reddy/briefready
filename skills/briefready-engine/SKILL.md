---
name: briefready-engine
description: Work on the BriefReady deterministic engine (src/engine). Use for extraction, quote verification, labels, contradictions, Honesty Loop, PII masking, or any change that could weaken the no-invented-facts invariant.
---

# BriefReady engine

BriefReady turns a vague client request into labelled requirements. The engine
is pure TypeScript: no DOM, no network, deterministic. Its whole value is one
invariant — **nothing is Confirmed unless it is quoted, byte-for-byte, from
the client's own words at the recorded offsets** (replies: from the client's
byte-verified answer option, never the request quote).

This skill follows the Agent Skills format used by Anthropic's Rattle repo
(github.com/anthropics/rattle, Apache-2.0). Our content is our own; the
format and the discipline below are the borrowed subparts.

## The loop

1. Read this file, then `ENGINE_SPEC.md` and `docs/CONTRACTS.md`.
2. Run `npm test` before and after every change. 115+ tests green is the gate;
   the golden-set summary (recall/precision/labels/quotes) prints in the run —
   a regression in any column means stop and look.
3. Probe before you patch: write the failing request as a fixture first
   (`fixtures/requests.json` / `edge-cases.test.ts`), watch it fail, then fix.
4. Contracts, not vibes: every engine function carries `requires`/`ensures`
   in `docs/CONTRACTS.md`. If your change needs a weaker contract, you are
   probably weakening the invariant — say so out loud instead of shipping it.

## Rules that matter most

- **Never get a pass by weakening an invariant.** Do not relax
  `demoteUnverified`, drop the duplicate-quote demotion, or let a Confirmed
  item exist without an offset-verified quote. If a claim can't be labelled
  Confirmed, it is Unclear with a reason — that is the product working.
- **Never invent a fact to fill a gap.** Missing stays "To be confirmed".
  Lexicon misses degrade to Missing, never to a guess (see `lexicon.json`:
  rules are data, reviewed separately from logic).
- **Offsets are sacred.** Normalisation folds smart quotes/dashes via an
  offset map (`normalize.ts`); PII masking and chat-prefix blanking are
  same-length, so offsets never shift. Any transform must preserve length
  or provide a map back to the original string.
- **Provenance is permanent.** Request-backed labels cite the request span;
  reply-backed labels cite the reply option (invariant 1b); assumptions and
  edits are recorded, never silent. `challengeLabel` must still collapse a
  label when its evidence is masked/removed — if it doesn't, you broke the
  Honesty Loop.
- **Bugs found by probing become fixtures.** Count corrections
  ("5 pages. Actually 3 pages."), date corrections, WhatsApp chat chrome,
  self-introduced names: each started as an adversarial probe, ended as a
  numbered test (r20+, s7, r28–r30). Keep that habit.

## Where things live

| Area | Files |
|---|---|
| Pipeline | `analyze.ts` (orchestrates), `normalize.ts`, `segment.ts`, `extract.ts` |
| Rules as data | `lexicon.json` + `lexicon.ts`, `specs/*.json` |
| Trust core | `verify.ts` (demotion), `pii.ts` (masking), `chatlog.ts` (chrome blanking) |
| Reasoning | `contradictions.ts`, `graph.ts`, `questions.ts`, `coverage.ts` |
| Honesty Loop | `honesty.ts` (`answerQuestion`, `challengeLabel`, `runSelfAudit`) |
| Strictness | `spec.ts` (schema validator + lock), `sha256.ts` |
| Sharing | `share.ts` (#client= answer links, reply import) |

## Done means

`npm test` green, `npm run build` clean, golden-set row unchanged or
better, and the new behaviour covered by a fixture named in the commit.
