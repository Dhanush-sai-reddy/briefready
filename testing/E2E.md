# Normal-use browser journey (P1-A5)

Script: `scripts/journey.mjs` (`npm run journey`, Playwright + Chromium).
Run on 27 Dec 2026 against the built app (`vite preview`, port 4173) at two
viewports: desktop 1280x900 and mobile 390x844.

The script drives the product the way a freelancer would, not the test ids:

1. Fresh visit: load, dismiss the first-visit hint, no horizontal overflow.
2. Paste a request with a real value conflict and a relative deadline, click
   **Review request**. The "Not ready to quote yet" verdict box names the
   open price-changing decisions.
3. Requirement tree: 11 nodes, one roving `tabindex=0`, 1 red conflict edge
   and 5 dashed depends-on edges drawn inside the container.
4. Keyboard: `ArrowDown` moves focus to the next node; `Enter` pins the quoted
   source span in the source panel.
5. Answer two chips (**Keep the first statement** on the $2,000/$5,000
   conflict; **Give a calendar date for delivery** on "tomorrow").
6. Edit a brief field.
7. **Download .md**: exported file contains `## Decisions`, `### Client
   answers`, both answers, the freelancer edit, and both conflicting amounts.
8. **Copy client answer link**: opens `#client=...` in a new tab, client view
   renders with no page errors.
9. Reload: brief, both answers and the edit persist.
10. **Clear**, reload: workspace is clean again.
11. Paste a Hinglish / Indian-format request (`Budget ₹50,000. Budget 60 hazaar.
    Website kal tak chahiye.`): both amounts render, the conflict question
    names both values, the relative deadline asks for a calendar date, no
    horizontal overflow.
12. Mobile coarse-pointer pass: every visible control is at least 44x44.
13. `prefers-reduced-motion: reduce`: computed transition duration on a tree
    node drops to <= 0.01ms and the media query matches.

Result (both viewports): **all checks pass**, 0 console/page errors,
`exportBytes` 2598, mobile `smallTargets` = 0, `reducedMotion` = true.

## Accessibility (axe-core 4.14.1, WCAG 2.1 A/AA tags)

Run inside the same journey on the loaded workspace and on the client view:

| Screen | Desktop | Mobile |
|---|---|---|
| Loaded workspace | 0 violations | 0 violations |
| Client answer view | 0 violations | 0 violations |

First run found 43 colour-contrast failures (muted `text-slate-400/500` and
`text-stone-400/500` text on the paper background — ratios 2.3–4.44) and a
favicon 404. Fixes: muted text classes moved to `text-slate-600` /
`text-stone-600` (>= 4.5:1 on paper, white and tinted chips), inline SVG
favicon added, meta description added. Re-run: 0 violations.

Still manual (not claimed as done): screen-reader announcement order, 44px
touch-target pass, `prefers-reduced-motion` audit.
