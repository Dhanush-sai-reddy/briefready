# BriefReady — design brief (22 Dec, anti-slop pass)

Sources: designlounge.live/ai-slop (measured tells), deliverwebsite/unslop rules,
jamescutts.me reductive-design checklist. Applied 22 Dec 2026.

## Brief (from the unslop process)

- **Who:** a freelancer/small studio with a vague client chat in one hand and a quote to send in the other. They have ~15 minutes, probably between tasks.
- **One job on this screen:** paste the message and see, line by line, what the client actually said vs what is still open.
- **Different from rivals:** the ledger. Every label is a clerk's entry — stamped Confirmed/Unclear/Missing, backed by a quoted line with character offsets, assumptions written in as decisions. Flat card-list rivals have no such artefact.
- **Product's world:** a bound paper ledger / receipt book. Stamps, ruled lines, mono numerals, one ink colour, red reserved for the one thing that needs attention.

## Locked tokens (one family each — no per-component invention)

- **Palette:** warm paper `#FAF6EF` (background), white (surface), ink stone-900 (primary actions, borders that matter), stone-300/400 (hairlines, secondary text). Semantic label colours stay text+border only (no pastel fills): emerald-800 (confirmed), amber-800 (unclear), rose-800 (missing/conflict). One accent meaning: **red = needs a decision**.
- **Type:** Georgia serif for the wordmark/headings (ledger hand), system sans for reading, ui-monospace for everything that is a *record*: quotes, character offsets, counts, the trust strip, label stamps. Numbers in a ledger are mono — always.
- **Corners:** one radius, 3px, cards/buttons/chips/inputs alike. Pills are banned (they read as marketing chrome).
- **Buttons:** one filled ink button per section (the primary action); everything else is outline. No gradients, no shadows beyond one hairline ring on focus/active states.
- **Chips/stamps:** flat uppercase mono text with a 1px border in the semantic colour on white — a rubber stamp, not a pastel badge.

## Signature moment

The quote line under each tree node: the client's verbatim words in mono, ruled off with a 2px ink rule and its character offsets `[start-end]` — the receipt stub. This motif (mono records + ink rules) repeats in the trust strip and the source panel.

## Avoid (the tells we removed 22 Dec)

- Three identical feature pills under the hero (replaced by one mono meta line).
- Pastel filled badges (`bg-*-100`) for status (replaced by stamp-style text labels).
- Mixed corner radii (`rounded-full` + `rounded-lg` + `rounded` in one screen).
- Generic slate-on-white palette with no relationship to the product's world.
- Multiple filled primary buttons competing in one section.

## Check log

- 22 Dec: token pass + radius normalisation; screenshots at 1280px and 390px reviewed (see commit history); mobile overflow re-checked. Remaining known generic bits: default textarea/button metrics from Tailwind preflight (accepted — tool, not marketing page).
