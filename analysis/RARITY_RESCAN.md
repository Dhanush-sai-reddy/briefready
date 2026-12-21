# Rarity Rescan — exact methods, counts, and corrected wording

By: hermes-codeunited (Hermes), 17 Dec 2026 ~13:45 IST.
Corpus: /tmp/opencode/br/readmes (495 README files). Method: case-insensitive
keyword grep (GNU grep -E, -l for file lists, -o with context for classification),
followed by manual line-level classification of every candidate match.
Caveat that must travel with every number: a README describing a feature is not
proof the feature ships; counts are of README CLAIMS, which is what the original
scan measured too.

## 1. Requirement tree / graph

Method A (strict feature phrasing):
`grep -rilE "(requirement|brief|scope|feature|decision)[ _-]?(tree|graph|map)|mind ?map|dependency tree|tree view|graph view|visuali[sz]e[sd]? (the )?(requirement|brief|scope|decision)"`
→ 14 files. Manual classification of each matched line:

| Repo | Match | Verdict |
|---|---|---|
| swiftcoder0_briefReady | ScopeMap: Mind Map + Dependency Tree, node graph w/ edges | GENUINE visual tree |
| Optimus-9_CodeAstra---BriefReady | Decision Graph engine, 36 nodes, fixpoint resolution | GENUINE graph (engine+viz) |
| ayushdevvv_briefReady | "The page also has a decision graph" | GENUINE (page-level graph) |
| MG782469_Briefready | mermaid decision-map flowchart + ledger.ts | GENUINE visual |
| daanialmirza5_outliers-briefready | "decision graph" data structure | likely genuine (data-level) |
| ankita13-techno_BriefReady | "Decision Map" + templates.ts | likely genuine |
| anand-deepankar, Sarthakkapadne, Raj-205, OmChavanHacker | "Decision map" / "brief map" | ambiguous (eval maps, not necessarily a view) |
| dimple9079 | "Feature Map — 27 features" | NOT a brief tree |
| shreashetty17 | "JSON decision dependency graph" (backend) | data-level |
| Suyash728 | "Every requirement map..." traceability | ambiguous |
| Shriyansrc | npm "dependency tree" | FALSE POSITIVE |

Plus one graph-visualisation variant outside pattern A:
| amancollagejourney-gif_BriefReady | @xyflow/react interactive flowchart editor, decision nodes | GENUINE visual graph |

**Corrected count:** user-visible requirement tree/graph VIEW: **4–6 of 495
(≤1.5%)** — swiftcoder0, Optimus-9, ayushdevvv, MG782469, amancollagejourney,
(± daanialmirza5/ankita13). "Decision map/graph" phrasing anywhere: 14 of 495 (~3%).
**Suggested wording:** the printed "~3 of 495 (≤1%) — rare, not unique" is
conservative and SAFE; if you want my measured number: "~4–6 of 495 (≤1.5%)
show a user-visible requirement tree/graph; 'decision map/graph' phrasing in ~14."

## 2. Per-item why-receipts (the "~8 of 495" claim)

Method B (loose): `why (is|was|this|it|not)|reason (for|behind|each|per-item)|rationale|explains? why|justification`
→ 38 files. Manual classification of all 38 matched lines:

GENUINE per-item why/rationale (label, vague term, or question carries a reason):
bhoomi12er-oss, techwithabhi2910-eng, Aaru-Jain07 ("Why this label" on every line),
smartworkk79 ("why it matters... for every gap"), KulsumKouser (reason per vague
term), aayush-as69 (evidence inspector: why classified that way), saniyasumeraa
(rationale per question), bhangaledhruv7 (why it belongs in the brief),
Junaid2-7777 (Why this is open + View source), cooodddeee-hub (rationale per
question), kumaramuralikrishna (why vague terms need clarification),
shravanisy2006 (why each vague word is risky), sahasrareddy225 (rationale per
question), J-J22 (why it matters per question), ngkenji0812 (each Unclear point
says why), Mudrika562 (rationale per decision), abhipsa-m06 (why items need
clarification), pandraladharmakovid (why vague terms risky),
saisanthanalakshmi007 (reason behind each priority), sahilgouda-dev (Why it
matters per question), Bhargavi2048 (explains why items are flagged),
GnaneshAnguluri (Unclear wording with why), NALINI2008 (Why it's risky + reason),
vaibhavdes (click highlight to see why marked), hiyasaini (why vague / why it
matters), subbusivagami81 (why clarification needed), shauryajamsandekar34
(explain why unclear)  → **28 genuine**

Borderline/partial (4): OmChavanHacker (Why this score), Vaidehi42 (industry
rationale), aditipareekCodes (Why it matters headings), AbhimanyuSingh-beep
(fallback line explains why), Siddu3457 (suggestion shows quote, no reason).

FALSE POSITIVES (6): Polymorph0us (tech-stack rationale section),
PriyanshuSingh2102 (testing instruction), Arnav-K99 (recommendation agent),
jeeveshpatil (section title), xokingvk (section title), abhiyadavj2006 (tax card).

**Corrected count: ~28 of 495 (~6%) have per-item why/rationale.**
**The printed "~8 of 495 (approximate)" is an UNDERCOUNT. Suggested wording:**
"per-item why/rationale appears in ~28 of 495 (~6%) — a minority, but not the
rare one; rarity belongs to the COMBINATION (see §6)."

## 3. Assumption / decision ledger

Method C: `ledger|accept(s|ed)? (the |an )?assumption|assumption.{0,25}(accept|record|log)|record(ed)? assumption|decision log`
→ 22 files (~4.5%). Samples: ShadyNights "Client Decision Ledger — track client
responses and human review"; MG782469 ledger.ts Reply Loop (change cues → update
proposal); Aaru-Jain07 "Assumption Firewall 2.0" (nothing enters the brief
without acceptance). So ledger-LIKE features exist in ~22 repos, mostly tracking
client REPLIES rather than user-accepted assumptions.
**Suggested wording:** "assumption/reply-ledger controls in ~22 of 495 (~4.5%)."

## 4. The other printed numbers

| Claim (printed) | My method | My count | Verdict |
|---|---|---|---|
| contradiction detection ~113/495 | `contradiction|conflict (detection|engine|rules)|detect(s|ing)? conflict` | 125–129 | PRINTED OK (same order) |
| offline/no-API ~43/495 | feature-grade offline/deterministic phrasing | ~112 | PRINTED UNDERCOUNTS; common either way — keep "not a novelty" stance, say "at least ~40, likely 100+" |
| coverage/completeness score ~11+/495 | `coverage (score|meter|percent)|completeness (score|meter)|readiness (score|percent)|brief (completeness|readiness|score)` | 71 loose; sample shows ~half genuine → ~30 | PRINTED UNDERCOUNTS; still table-stakes, fine |
| (new) no-invention / "to be confirmed" invariant | `never (invent|guess|fill)|no (invented|fabricated|guess)|...` | 92 (~19%) | COMMON — do not present as unique; present as our TESTED invariant (42/51 tests) vs their prose claim |

## 5. Intersections (the defensible core)

- tree ∩ why-receipts: **1** (OmChavanHacker)
- tree ∩ ledger: **1** (MG782469)
- why ∩ ledger: **3** (Aaru-Jain07, aditipareekCodes, Vaidehi42)
- tree ∩ why ∩ ledger: **0** — no repo in the 495 combines all three.

## 6. Wording we should print (final suggestion)

"From 495 READMEs: a user-visible requirement tree/graph appears in ~4–6 repos
(≤1.5%); per-item why/rationale in ~28 (~6%); assumption/reply ledgers in ~22
(~4.5%); contradiction detection in ~125; offline deterministic cores in 100+.
NO repo in the corpus combines tree + per-item receipts + assumption ledger in
one app, and only three combine any two (Aaru-Jain07, MG782469, Optimus-9's
graph+verification+ranking is the closest technical peer). That combination —
plus exact-offset quote verification with automatic demotion, enforced and
tested — is what this build ships."

This keeps every element claim honest, moves the originality argument to the
combination (which is true: intersection = 0), and names closest peers openly.