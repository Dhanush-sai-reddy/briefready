# Brief Spec Language (`brief.spec`) — strict, fail-closed brief contract

Idea from user (2026-12-17): a default language/template that requires everything particular to be defined at all levels — if something is missing, validation **fails** (like a `.env` / schema file where one missing required key breaks the build).

## 1. Concept

Every project type gets a **spec** (default "language") that declares the tree of fields that must be defined before the brief is valid:

```
project                  (level 0)
├── type                  required: one of website | ecommerce | web_app | dashboard | branding | mobile_app
├── goal                  required: the one outcome the project must achieve
├── deliverables[]        required: >= 1, each with:
│   ├── name              required
│   ├── features[]        required: >= 1 for most types (or explicit "none")
│   └── constraints[]     optional per deliverable
├── pages[]               required when website/ecommerce: named pages or explicit count
├── deadline              required: { value, kind: fixed|target }  ("flexible" not accepted alone)
├── budget                required: { amount, model: fixed|hourly|open }  ("open" accepted only if explicitly stated)
├── contentOwner          required: { who: client|builder, due? }
├── acceptance[]          required: >= 1 check that defines "done"
├── outOfScope[]          required for ecommerce/shop triggers (at least explicit "none listed"? -> optional but recommended)
└── decisions[]           every decision node: { id, value, source: quote|assumption|edit }
```

Rule: **every required leaf must be defined**. Defined means one of:
- `source: quote` — backed by an offset-verified quote in the client request (confirmed item), or
- `source: assumption` — accepted by the user in the decision ledger (explicitly tagged, not from client text), or
- `source: edit` — typed by the user in the editable brief.

`To be confirmed`, empty value, or a `missing`/`unclear` item with no accepted assumption = **undefined → validation fails**.

## 2. Validation output (fail-closed)

```ts
type SpecError = { path: string; message: string };      // e.g. "deadline.value", "deliverables[0].features"
type SpecResult = { ok: boolean; errors: SpecError[]; spec: BriefSpec; digest: string };
```

- `validate(brief, ledger, edits)` returns `ok:false` + every undefined path, ordered by tree depth then priorityOrder.
- **No silent defaults.** "Not mentioned" never becomes a value.
- Deterministic canonical JSON serialisation (sorted keys, LF) → `digest = sha256(canonicalSpec + "\n" + normalizedRequest)`.
- A valid brief exports as `brief.lock.json` (readonly, machine-verifiable); an invalid brief can still be exported as `brief.draft.json` with `"ok": false, "errors": [...]` — never presented as locked.

## 3. Per-type default specs (data only, `specs/*.json`)

Project type is detected from the existing lexicon nouns + keywords:

| Type | Default required fields beyond shared | Trigger |
|---|---|---|
| `website` | goal, pages[], contentOwner, deadline, acceptance | website / landing page / site / homepage |
| `ecommerce` | + productCount, paymentProvider, shipping/fulfilment, outOfScope | shop / store / e-commerce / cart / checkout / products |
| `dashboard` / `web_app` | + auth/users, data source, roles | dashboard / app / portal / admin panel |
| `branding` | + logo usage, formats, revisions count | logo / branding |
| `general` | goal, deliverables, deadline, acceptance | fallback |

Commerce triggers also add `decision.payment`, productCount etc. (aligns with Aman-2311 `featureTriggers` idea from `data/checklists.json`).

## 4. UI

- New tab **SPEC** (5th tab): shows the `brief.lock.json` tree preview with per-leaf status:
  - `✓ defined — quote "…" (chars 12–24)`
  - `✓ assumption — accepted by you 17 Dec, not from client text`
  - `✗ undefined — required by website.spec`
- Header chip: `Spec: 9/13 defined — INVALID` (red) → `Spec valid ✓` (green). The Trust strip shows `Spec: INVALID (4 missing)` until every required leaf is defined.
- On `Accept assumption` in Tree tab or edit in Brief tab, the leaf turns `✓ assumption`/`✓ edit` and re-validates live.
- `Copy lock` / `Download brief.lock.json` enabled only when `ok:true`; `Download draft` always available (clearly labelled DRAFT).
- Demo: on the bakery request → `Spec INVALID: deadline.value, deliverables[0].features, acceptance[0]` → accept 2 assumptions, fix 2 → `Spec valid ✓` → download `brief.lock.json`.

## 5. Tests

- `validate` on f1 (vague website): `ok:false`, errors include `goal`, `deadline.value`, `pages`, `contentOwner`, `acceptance` (exact paths).
- f2 concrete: `ok:false` only for `acceptance` / `payment` according to website.spec.
- after accepting assumptions for all errors → `ok:true`, each accepted leaf flagged `source:"assumption"`.
- invalid brief never exports as lock; digest deterministic across two runs.
- commerce trigger adds payment/product-count errors; non-commerce does not.

## 6. Why this is a real differentiator

- Live landscape (`REPO_LANDSCAPE_ONLINE.md`): nobody leads with a strict, machine-verifiable brief contract or a fail-closed validator; LLM competitors "generate text", they do not **fail** when something is undefined.
- It ties our three named improvements together: tree = the spec structure; receipts/ledger = provenance for every leaf; question pack = the list of spec errors to fix, prioritised by unblocks.
- It gives the judge a 10-second "aha": `Spec INVALID → define → Spec valid ✓ → download brief.lock.json`.
- Effort: ~45–60 min (spec data 5 files, `src/engine/spec.ts` + tests, SPEC tab + status chip, export buttons).

## 7. Edge cases

- User types a value with no source → `source:"edit"` allowed, but the brief clearly marks `Assumption` vs `From client`.
- Placeholder strings ("TBD", "to be confirmed", "flexible", "N/A") are **rejected** as undefined for fields that need a concrete value (deadline needs date or explicit fixed|target; budget needs amount or explicit open).
- Unknown project type → `general` spec (shared required fields only).
- Conflicting item (both sides unclear) → both paths fail until one side is accepted/resolved.

## 8. Locked decisions (coordinator, 2026-12-17 — after SUBQ interview, user go)

1. **Budget is REQUIRED** in the shared spec (overrides SUBQ's "refuse to require"): freelancers need it; quoted "flexible"/"open" accepted via leaf literals; missing = error blocking lock.
2. **Scope:** one shared spec + overlays `website` / `ecommerce` / `web_app` / `branding`; `general` = shared only. No productCount/shipping/roles/revisions.
3. **Format:** JSON data `specs/*.json` validated at load, typed in TS, rendered read-only `.spec` panel. No DSL parser.
4. **Engine:** additive pure projection `src/engine/spec.ts` (`SpecInstance` from brief + accepted ledger + edits); BriefItem invariants / BriefStats / existing types untouched; `analyze()` never throws.
5. **Hash:** sync pure-TS SHA-256 (not async Web Crypto) → deterministic digest in tests and browser.
6. **Fail/export:** gate only `brief.lock.json` + Copy lock (only when `ok:true`); Markdown draft always works and is labelled DRAFT.
7. **UI:** Trust strip chip `Spec: INVALID (N undefined)` → `Spec valid ✓`; SPEC tab with required-path tree and per-error actions (Accept assumption → ledger → live revalidate, Ask client → question pack, Edit → Brief). Tree updates live on resolution.
8. **Type detection:** pure scored function from `extract()` candidate ids + dropdown override; shows `Detected: X (from: …)`.
9. **Literals:** per-leaf `accepts` (date|amount|count|enum) + `literals` + normalised `rejectLiterals` ('' tbd to be confirmed n/a na none unknown); vague words never satisfy a typed leaf; unclear = undefined until accepted/edited.
10. **Tests:** all 42 existing green + spec unit/integration tests (see GO message 7d8270d1).
