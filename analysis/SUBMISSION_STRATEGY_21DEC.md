# R2 Submission Strategy — CodeUnited (deadline **Thu 24 Dec 10:00 IST** per organiser page schedule — CORRECTED 22 Dec; earlier "22 Dec 10:01" came from Unstop listing)
Researched 21 Dec. Primary source: wecodecoders.in/events/codeunited-india (organiser's own page, fetched 21 Dec) + unstop.com/api/public/competition/1817749.

## CORRECTION (22 Dec): organiser page schedule lists Round 2 as Sun 20 Dec 10:00 — Thu 24 Dec 10:00 IST (four days). The 22 Dec date in earlier drafts came from the Unstop listing; the organiser page is the primary source. R3: Sat 26 Dec 23:59 — Tue 29 Dec 23:59 IST.

## VERIFIED: what R2 actually requires
Submission list (organiser page, "Round 2 — The build"): (1) link to functioning project, (2) source repo, (3) updated project PDF, (4) completed-features list, (5) technology & implementation details, (6) explanation of anything changed from the original proposal, (7) the three major R3 improvements you name, (8) per-member role + "part you built" in own words (prints on certificate).
- NO demo video, NO social posts, NO live call required (page FAQ, verbatim: "no video demonstration is required"; "there will not be any Google Meet or live call").
- Submissions are PER PARTICIPANT, not per team; leader must ensure every member files (rules 17–19). Missed deadline = event over, no late window (rule 20).
- R2 judging sheet (published, /100): 30 core workflow runs end-to-end unsteered · 25 technical depth & reliability · 20 progress against R1 plan (stubs vs real; changes explained) · 15 the three named improvements are substantial not cosmetic · 10 usability/comprehensibility ("Polish is not expected yet").
- R3 preview: 25 completeness · 20 improvements delivered exactly as named · 20 reliability under bad input/empty states · 20 usability without walkthrough · 15 docs + credible roadmap. Demo access mandatory in R3 (open access or credentials on front end, rule 31). ₹399/team R3 fee.
- Rules that bite: pre-window code does not count, checked, no appeal (rules 1–3); earlier templates + significant AI tools must be disclosed (6, 8); judges may demand repo access anytime (22); scores/feedback never shared (30); top 3 announced in WhatsApp group with project URL only (28).
- Ethos (CodersInPune page, same organisers): "Judged on what runs — working demos and code quality over pitch polish." Precedent: Relay (12th/1052) won praise for evidence-first framing (WINNER_RESEARCH.md).
- UNKNOWN: exact submission form fields — Unstop says "submission link and complete requirements shared in the official group"; Unstop API shows only an "Overall Comments" eval field, so the real form may be off-Unstop. CHECK THE WHATSAPP GROUP.

## Peer presentation emphasis (one line each)
1. swiftcoder0/briefReady (ScopeMap): README opens with live-demo link + zero-dependency badges + a "signal → what it surfaces → do next" table; demo emphasises ScopeMap graph, quote receipts, question pack; still pushing in-window (19 Dec, homepage readybrief.cv).
2. Optimus-9/CodeAstra---BriefReady: README is judge-authored — "Live Judge Demo" + "Judge Quick-Start" first, 36-node decision graph, "Round 2 vs Round 3 Evolution" section, Gemini-consent privacy disclosure.
3. amancollagejourney-gif/BriefReady: README emphasises "never turn assumptions into confirmed requirements", exact-offset verbatim evidence, @xyflow/react flowchart with exports; built for a different event (CodeCrafters); no live link found (README-level only, not live-checked).

## Ranked suggestions (maximise R2's 100 points)
1. [30 pts] Make the deployed link a zero-friction judge path: one-click sample request on first paint, incognito-tested, stable URL, plus `npm start` offline fallback (FAQ allows executable if deploy fails). Judge must finish paste→review→tree→questions alone.
2. [all pts] Order the PDF/report by the rubric's five headings, in rubric order, each opening with a one-line "where to verify this" pointer. Judges score a published sheet; remove all hunting.
3. [20 pts] Dedicate a section to "Changes from the original proposal" listing every R1→R2 deviation with the reason it was the better call — the rubric scores explained pivots explicitly; silence reads as stubs.
4. [15 pts now, 20 later] Give the three named improvements their own section: name them as product work (requirement tree with edges; why-receipts + decision ledger; contradiction-aware question pack), each with current status + a concrete R3 delivery definition. Rule 21: R3 is measured against exactly these words.
5. [0 pts wasted] Do NOT make a demo video — explicitly not required. Spend that time on a 60-second written walkthrough (numbered steps + expected outcome) atop the README so judges self-serve.
6. [certificate/risk] Draft each member's role + "part I built" paragraph NOW; team lead confirms all members filed before 10:01 (rule 19 makes the leader responsible; one missing entry = no certificate for that member).
7. [disqualification risk] Put a disclosure block high in PDF + README: pre-window work and its dates, disclosed templates/boilerplate, significant AI tools used. Work is checked (rules 1–3); honest disclosure is cheaper than discovery. Frame 17 Dec lexicon work precisely (planning/research is allowed: "Thinking is not building").
8. [repo as evidence] README top = live link, one-command quick start, test count, architecture sketch, known limitations — mirror Optimus-9's "Judge Quick-Start" pattern; judges may request repo access mid-event (rule 22) and R2 weights code quality (ethos quote).

## Nice to have (later)
- Keep the app login-free (R3 rule 31 forces it anyway); if any auth appears, put demo creds on the login page itself.
- Screenshot/GIF of the core journey in README for skimmers — optional, since video is not required.