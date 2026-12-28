# Threat model — what a green test run does and does not guarantee

Structure follows Anthropic's Rattle threat model (github.com/anthropics/rattle):
state what the verified artefact guarantees, what you must trust anyway, and
the known holes — in the open. Ours is a 115-test suite, not a proof
assistant; the discipline is the same shape, the strength is not, and this
page says exactly where the strength ends.

## What a green build guarantees

Given the trusted base below, every run of `analyze()`:

- Never throws, and is deterministic: same request ⇒ byte-identical brief.
- Never labels an item `confirmed` without a quote that matches the
  (masked) source byte-for-byte at its recorded offsets — enforced by
  `demoteUnverified` and checked by the invariant tests on every fixture.
- Never presents an assumption as a fact: accepted assumptions, edits and
  client replies carry distinct provenance, and `challengeLabel` proves
  (by re-running without the evidence) which labels depend on which quote.
- Never emits private contact details it recognised: emails, phones, UPI
  handles and self-introduced names are masked before analysis and stay
  masked in the stored request and every export.

## What is trusted

- **The lexicon** (`lexicon.json`, `specs/*.json`): authored data. A wrong
  pattern silently changes labels — no checker can tell a wrong rule from a
  right one. Review lexicon diffs like code.
- **The offset map** (`normalize.ts`): smart-quote/dash folding is trusted
  to map every normalised offset back to the original character. A bug here
  voids quote verification while looking identical in the UI.
- **The fixtures** (`fixtures/*.json`): expected labels are human judgement
  frozen in JSON. Golden-set precision (92% on asserted items, 28 Dec
  precision repair) measures extra confirmed/unclear items against those
  expectations; if expectations are wrong, the metric punishes right answers
  (five such annotation-gap extras are documented in analysis/GOLDEN_SET.md).
- **The test runner**: Vitest + CI. A stale cache or a skipped file would
  report green over unrun tests (our equivalent of their stale-cache hole).

## Assumptions (nothing checks these at runtime)

- Input is one client's request as plain text. Multi-speaker chat exports
  are tolerated (chrome blanked) but both speakers' words are analysed —
  whose words count is not decided (R3 scope).
- English-first lexicon; romanised Hinglish/Tanglish partially covered.
  Devanagari script currently extracts nothing (known hole below).
- Offsets are UTF-16 code-unit indices, matching JS string indexing and
  `String.slice` — the same units the UI highlights with.

## Known holes

- **Lexicon misses degrade silently to Missing.** Unseen phrasings produce
  no item at all; the brief looks complete while a requirement was never
  extracted. Mitigation today: golden-set recall tracking. There is no
  "unmatched clause" tray (a rival ships one; R3 candidate).
- **Correction detection is cue-gated.** "5 pages. Actually 3 pages."
  supersedes; "5 pages, sorry 3" without a listed cue, or a correction
  after a long gap, does not — the first value wins and looks confirmed.
- **Two real dates for different things** (start + deadline) share one id;
  without a correction cue the second is dropped entirely.
- **Name masking is self-introduction-only.** A bare "Priya needs…" after
  the introduction sentence is caught only if the full introduced name
  repeats; third-person mentions by first name only can leak.
- **PII patterns are regexes.** Formatted numbers, emails with unusual
  shapes, or addresses (John-Varghese masks addresses; we do not) pass.
- **Misleading labels**: a `confirmed` item whose quote occurs twice is
  demoted (good), but a quote that occurs once yet was written by the
  freelancer inside a pasted chat is still "the client's words" to us.

## Testing

115 Vitest tests: fixture expectations, invariants (including a tampered-
quote test that deliberately breaks an item and expects demotion — the
"break the body on purpose" check), golden-set scoring printed in CI,
Honesty Loop tests (reply provenance, mask-all challenge, ledger replay,
computed self-audit), plus adversarial probes run by hand (documented in
`analysis/ENGINE_STRESS.md`). Like Rattle's frontend, our weakest layer is
the one closest to raw text: lexicon coverage. Expect more misses there;
the suite is built so each new miss becomes a named fixture.
