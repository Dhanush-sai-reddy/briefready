# Contracts — engine invariants in requires/ensures form

Inspired by Rattle's contract style (github.com/anthropics/rattle): each
function states what it requires of its input and what it ensures about its
output. These are documentation contracts enforced by the test suite, not
mechanised proofs — BriefReady ships no proof assistant, and we do not claim
otherwise. The point of writing them down: a change that breaks a contract
is visible as a weakened `ensures`, not hidden inside a refactor.

## Assumptions (stated, like Rattle's CLAIM files)

- Input is one client's project request as plain text (any length; empty is
  handled, never throws).
- English lexicon (first pass); romanised Hinglish/Tanglish partially covered
  by vague-term and responsibility patterns. Devanagari script is a known miss.
- Character offsets are UTF-16 code-unit offsets into the (masked) source
  string — the same string the UI renders and exports.

## analyze(request)

- **requires** — `request` is a string (possibly empty). Nothing else: no
  network, no DOM, no clock, no randomness.
- **ensures**
  - deterministic: same input ⇒ byte-identical `Brief` (JSON-equal);
  - never throws;
  - every `confirmed` item has `quote` with `sourceText[quote.start..quote.end] === quote.text`;
  - every `missing` item has no quote and detail "To be confirmed";
  - PII (email/phone/UPI/self-introduced names) and chat-export chrome are
    blanked same-length before analysis, so offsets never shift;
  - contradiction pairs are symmetric in `conflictsWith`.

## demoteUnverified(items, sourceText, normalized)

- **requires** — items produced by `analyze`'s classification stage.
- **ensures** — no item leaves as `confirmed` unless its quote verifies
  byte-for-byte at its offsets AND occurs exactly once (case-insensitive,
  folded) in the source; anything else is demoted to `unclear` with the
  reason recorded. This is the load-bearing invariant of the product.

## maskPII(input) / blankChatPrefixes(input)

- **ensures** — output length === input length; non-matching characters are
  unchanged and at the same offsets. (Same-length is what lets every
  downstream offset stay meaningful.)

## answerQuestion(brief, questionId, option, replyText, span?)

- **requires** — `option` is one of the question's options and
  `replyText[span] === option` byte-for-byte (invariant 1b).
- **ensures** — pure (input never mutated); flipped items carry
  `provenance.source === "reply"` with the reply evidence — never a request
  quote; a `LedgerEntry` with undo snapshots is appended. Invalid input
  returns the brief unchanged.

## challengeLabel(brief, itemId)

- **requires** — item exists.
- **ensures** — pure preview, live brief never mutated. Request-backed:
  mask ALL occurrences of the quoted phrase and re-run analysis. Reply-backed:
  remove the ledger entry and replay the remaining answers. Verdict is
  `depended` iff the label falls or disappears without its evidence —
  dependence, never a truth claim.

## runSelfAudit(brief)

- **ensures** — the summary counts are computed from per-item challenge
  results (`collapsed of total request-backed; independent` never enters
  the numerator). Nothing is pre-printed.

## parseClientReply / applyClientReply (share.ts)

- **ensures** — a question maps only to an option appearing byte-for-byte in
  the pasted reply (longest match wins); free text never maps. Applying a
  reply goes through `answerQuestion`, so provenance rules above hold.

## validateSpec / exportLock (spec.ts)

- **requires** — a `SpecInstance` derived from a brief.
- **ensures** — `exportLock` returns `null` unless every required field is
  defined with an acceptable value; the lock digest is sha256 over the
  canonical (sorted-key) payload of type + folded request + values.
