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

## The loop (adapted from the Rattle skill's loop)

1. Read this file, then `ENGINE_SPEC.md`, `docs/CONTRACTS.md`, and
   `docs/THREAT_MODEL.md`. Our layout mirrors a Rattle crate: `src/engine/`
   is code+contracts, `specs/*.json` + `lexicon.json` are the spec
   definitions, the test suite is the proof checker.
2. Write the failing case first: a fixture in `fixtures/requests.json` or a
   numbered test in `edge-cases.test.ts` (r20+ pattern). Watch it fail.
3. Fix one goal at a time. Run `npm test` after each edit — 115+ green is
   the gate, and the golden-set summary (recall/precision/labels/quotes)
   prints in the run; a regression in any column means stop and look.
4. Never get a pass by weakening a contract: do not relax an `ensures` in
   `docs/CONTRACTS.md`, skip/delete a failing test, or loosen
   `demoteUnverified` to make a fixture pass (Rattle's skill bans the exact
   analogue: weakening a contract, strengthening a `requires`, or adding
   `proved = False`). If a claim can't be proved from the evidence, leave
   the goal open and say why — in this codebase that means: label it
   Unclear with the reason, and file the probe as a fixture.
5. Break the body on purpose: for invariant changes, include a mutation
   check (tampered quote, masked evidence, duplicate quote — see
   `docs/CONTRACTS.md` "Proofs") and confirm the suite refuses it.
6. Done when `npm test` and `npm run build` both exit 0 — the build is the
   verdict; a local skim is not.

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
