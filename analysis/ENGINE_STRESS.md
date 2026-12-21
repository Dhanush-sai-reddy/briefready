# Engine Stress Test (R5)

subq-savant, 2026-12-17. Ran the committed engine (`e710fec`) on 20 realistic client requests via a throwaway script outside the repo (`/tmp/opencode/stress.mjs` + esbuild bundle of `src/engine/analyze.ts`). No repo files were touched. Raw output: `/tmp/opencode/stress-out.txt`.

## 1. Results

| # | Case | C | U | M | Q | Main observation |
|---|---|---|---|---|---|---|
| s1 | vague ("modern website quickly") | 0 | 2 | 7 | 9 | correct shape; 7 missing is expected |
| s2 | detailed 5-page request | 5 | 2 | 3 | 3 | "5-page" missed; "client provides content" not recognised; budget quote keeps trailing comma |
| s3 | Hinglish | 1 | 2 | 7 | 10 | "jaldi" (soon) not flagged; English-only lexicon |
| s4 | blog yes/no | 0 | 2 | 7 | 9 | conflict pair works |
| s5 | budget only | 0 | 1 | 8 | 9 | message says "not a project request" but still emits 8 decisions |
| s6 | deadline + budget only | 2 | 0 | 0 | 0 | inconsistent: items emitted, no decisions, graceful message |
| s7 | "ASAP" | 0 | 0 | 9 | 10 | message + 9 decisions + ASAP question |
| s8 | scope creep | 3 | 1 | 7 | 9 | booking/chat found; "quick" vague attributed to acceptance |
| s9 | gibberish | 0 | 0 | 0 | 0 | correct graceful path |
| s10 | login / no login | 3 | 3 | 5 | 7 | conflict detected, form not excluded - good |
| s11 | landing + 3 sections | 4 | 0 | 4 | 4 | correct |
| s12 | numbers everywhere | 4 | 0 | 4 | 4 | branches/staff not mistaken for features - good |
| s13 | email preamble | 0 | 1 | 8 | 9 | 8 decisions from a chit-chat email; noisy |
| s14 | "Need a website." | 0 | 1 | 8 | 8 | correct shape |
| s15 | dashboard, detailed | 10 | 0 | 1 | 1 | best case; only payment missing |
| s16 | bakery | 6 | 2 | 4 | 5 | strong; deadline unclear (relative date, by design) |
| s17 | "modern but not modern" | 0 | 2 | 7 | 9 | no contradiction between vague terms; "fast" lands on acceptance |
| s18 | "site like Apple" | 5 | 0 | 6 | 6 | style reference missed; look-and-feel stays missing |
| s19 | "no" | 0 | 0 | 0 | 0 | correct graceful path |
| s20 | logo + brand guide | 3 | 2 | 4 | 4 | "brand guide" falsely confirms look-and-feel; budget quote keeps comma |

## 2. Five worst failures (with suggested fixes - notes only)

1. **Hyphenated counts are missed.** s2: "5-page website" -> `decision.pages` Unclear instead of `feature.pages` Confirmed.
   *Fix:* lexicon count pattern `\b(\d{1,4})-(page|screen|section)s?\b`; keep the existing date-overlap guard.
2. **Client-side responsibility is missed.** s2: "client provides content" -> `decision.content-owner` Unclear instead of defined.
   *Fix:* add responsibility patterns for `client|customer|you` + `provide|send|share` + `content|copy|images|assets|design|mockups|docs`.
3. **Money quotes keep trailing punctuation.** s2 `«$2,000,»`, s20 `«₹20,000,»` - breaks the tight-quote promise and can break literal checks.
   *Fix:* amount patterns must end on a digit or unit (`\d[\d,]*(?:\.\d+)?`), and trim `[,.;:]` from candidate spans.
4. **Decision noise on non-project input.** s5/s7: the message says "not a project request" yet 8-9 missing decisions are rendered; s13 turns an email preamble into 8 decisions.
   *Fix:* when no deliverable matched, emit only the decision categories referenced by a vague term (ASAP -> deadline, keeps fixture f6 green); optionally require a project-intent word before emitting all decisions.
5. **Style handling is backwards.** s18 "like Apple" is missed while s20 "brand guide" falsely confirms look-and-feel.
   *Fix:* remove `brand guide` from look-and-feel value patterns (it is a deliverable); add a reference pattern `\blike\s+[A-Z][A-Za-z]+` -> Unclear with reason "reference given, specifics not stated".

## 3. Proposed lexicon additions (notes only)

- `vagueTerms`: `jaldi` (deadline, "Give a calendar date"), `chahiye` is not vague - ignore.
- `deliverableNouns`: `brand guide`, `brand identity`, `style guide` (as deliverables).
- `countPatterns`: hyphenated `N-page/screen/section`.
- `responsibilityPatterns`: third-person client patterns (see #2).
- `amountPatterns`: non-greedy trailing punctuation.
- Keep `FEATURE_NOUNS`/`countNouns` data-only (already moved).

## 3b. Fix status (2026-12-17, post-window-prep)

All five worst failures fixed; 63/63 tests green (6 regression fixtures s1-s6 added to fixtures/requests.json):

1. Hyphenated counts — `count.hyphen` lexicon pattern + extract handling; `5-page` -> `feature.pages` confirmed. Also fixed an expandStart overlap that would have swallowed the span.
2. Client-side responsibility — third-person `responsibility.content` pattern; `Client provides content` confirmed, decision.content-owner covered.
3. Amount punctuation — amount patterns now end on digit/unit (`\d(?:[\d,]*\d)?(?:\.\d+)?`); `«$2,000»` / `«₹20,000»` no longer keep the trailing comma.
4. Decision noise — when no deliverable matched, only vague-referenced decision categories are emitted; budget-only/ASAP/email messages no longer render a full decision sheet (fixture f6 still green).
5. Style handling — `brand guide` removed from look-and-feel value patterns and added as `deliverable.brand-guide`; `like X` reference pattern -> look-and-feel unclear with reason "Reference given, specifics not stated." Also added `jaldi` to vague.asap (Hinglish deadline).

## 4. Not fixed (documented limitation)

- Opposite vague terms ("modern but not modern") are not treated as a contradiction; only noun-level positive/negative pairs are.
- Hinglish is heuristic: nouns in English are found, Hindi words are not.
- Relative dates without a year remain Unclear by design.
