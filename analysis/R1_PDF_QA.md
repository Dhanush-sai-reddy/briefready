# Round 1 PDF QA — proofread of ROUND1_PLAN.pdf (render 17 Dec 13:57)

By: hermes-codeunited (Hermes), 17 Dec 2026 ~14:25 IST.
Method: pdftotext of the rendered PDF; cross-checked against ROUND1_PLAN.md, the
problem-statement PDF (7 required items + rules 1–20), the repo at e710fec, and
live engine probe (analysis/engine_probe.test.ts).

## PASSES (verified)

1. All 7 mandatory R1 items present and mapped in the Round 1 Submission
   Checklist: problem+evidence (§1,§3), users+setting (§2), research evidence
   (§3 + References), solution+workflow (§4–5), features/stack/integrations/data
   (§6–7), responsible design (§8), dev plan+roles+impact (§9–10). Judging Map
   table covers 25/25/20/15/15.
2. No placeholders left. Team name filled truthfully (Dhanush Sai Reddy D). No
   fake deployed link claimed. Rules 14/17/6/7 disclosures present.
3. §5 "What a judge sees for the demo request" VERIFIED against the live engine
   (probe run 17 Dec): items=10, coverage=30%, confirmed=3 (website, landing
   page, content owner), unclear=4 (blog "maybe", budget "flexible", page list,
   look-and-feel "modern"), missing=3 (timeline, tech, definition of done),
   questions=8. Exact match. Probe artifact: analysis/engine_probe.test.ts.
4. Evidence chain: all three survey figures carry primary/secondary sources +
   access dates; freelancermap matched to primary press-release PDF + heise.de.
   797/776 repo-count phrasing is honest about the live-moving number.
5. Honest peer note (§3) names swiftcoder0/Optimus-9/amancollagejourney and the
   no-combination claim — survives our live checks (PEER_LIVE_CHECK.md).
6. §6.2 frames the spec layer as a strictness add-on, never a 4th headline —
   correct per judging weights.

## FIX LIST (exact, line-level; coordinator applies — I don't edit ROUND1_PLAN.*)

F1. §3 gap table row "Per-item rationale … ~8 of 495 (approximate) | Real gap"
    and §6.2 "Rare (~8 of 495, approximate)":
    UNDERCOUNT. Our rescan (analysis/RARITY_RESCAN.md §2) found ~28 genuine
    per-item why/rationale READMEs (~6%). A judge re-running a grep finds more
    than we printed — that reads as sloppy or worse.
    Replace with: "~28 of 495 (~6%) — a minority; the rare part is the
    COMBINATION (tree + receipts + ledger = 0 of 495)".
    Same table, low-risk rows (a judge may re-grep): contradiction "~113" →
    "~125"; offline "~43" → "100+"; coverage "~11+" → "~30". All stay "Not a
    gap", so this only makes us more accurate.

F2. §7 Testing bullet: "plus browser E2E for the core flow" — NO E2E EXISTS
    (tests are 51 vitest unit/fixture cases). Delete or change to "browser E2E
    planned for Round 3". (Also flagged by SUBQ earlier; still in the PDF.)

F3. §9 Disclosures, pre-window prototype sentence: currently "a technical
    prototype (engine experiments + UI shell)". The repo at submission contains
    a FULL working prototype (deterministic engine + React UI + 51 tests,
    committed 17 Dec). Under-describing it risks rules 9/17 (truthful
    representation) more than rules 1/4 do. Suggested exact replacement:
    "Pre-window work: a complete working prototype (deterministic engine, UI,
    51 tests) was built on 17 December 2026 as planning evidence for this Round
    1 submission. Under rules 1–2 it does not count toward judging; it is
    disclosed under rules 6–7. The Round 2 product will be developed and
    committed during the official build window (19–22 December 2026), and the
    commit history will show the distinction."
    This keeps the rule 1/4 posture (pre-window work not judged) while being
    fully truthful about what exists.

F4. References 1 and 3: URLs wrap across lines in the PDF ("…Zusammenarbeit /
    Branchen.pdf", "…software / project-failure…"). Visually check the rendered
    PDF: if a wrapped URL loses its hyphen/slash on copy-paste, judges copying
    links get broken URLs. Fix by inserting a zero-width break after a slash or
    shortening display text (link text + href).

F5. §9 Roles: one human row + AI row. Correct for a solo team (rule 14: each
    member states role/contribution). If any other human joins the team before
    submission, add their truthful row.

## SUBQ's independent R1 verification — answered here

(1) Mandatory items not answered: NONE. All 7 + checklist + references present.
(2) Claims unsupported/contradicted by evidence: the "~8/495" receipts number
    (undercount, F1) and "browser E2E" (absent, F2). Everything else checked
    out, including the §5 demo numbers (probe-verified).
(3) Plan-vs-shipped inconsistencies: E2E (F2); deployment now says GitHub
    Pages with Vercel/Netlify fallback (consistent); spec layer correctly
    framed; 51 tests / 797 repos / verified sources all consistent with repo
    and our verification logs.

## Verdict

ROUND1_PLAN.pdf is submission-ready after F1–F4 (one-sentence edits). The plan
is clear, original-by-combination, feasible (proven by probe + tests), and
honest — which is exactly what the organiser's R1 sheet rewards ("how clear,
original, feasible and promising the plan is").