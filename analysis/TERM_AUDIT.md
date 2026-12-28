# Term audit — what each lexicon term means in real inputs

Date: 28 Dec 2026 · Scope: 2,265 pasted texts across every corpus and fixture used in R3
(sources: Apify/Freelancer 120, Pake/Freelancer 609, Naukri 500, lang-uk 500,
Devastator/Upwork Jan-2022 299, Kaggle/Upwork 200, golden 15, requests 22).

## Why this exists

Precision was being lost to words that mean a client deliverable in one sentence and
something else in the next: "Roles and Responsibilities" in a job ad, "board games" in a
perks list, "website copy" in a writing gig, "salary" treated as a budget. This audit
classifies those contexts, narrows the lexicon, and pins each decision with a regression
test. Golden-set invariants did not move at the term-audit commit: **recall 100%,
precision 57% (all-item; labels 97%, quotes 100%)**. A follow-up precision repair
(`2d6446b`, `analysis/GOLDEN_SET.md` §3) then fixed the real false positives and two mislabels, and
moved the printed asserted-item score to **recall 100%, precision 92%, labels 100%,
quotes 100%** (all-item incl. missing-decision checklist 59%).

## Method

1. Ran the real engine over all 2,265 texts via a temporary audit script
   (`scripts/_audit.ts`, not committed) and dumped every non-decision item with its
   quote, span context, source and brief id.
2. Read the match contexts for every ambiguous term (all occurrences for roles/game/
   website site/platform/component/app elsewhere sampled; full context dumps for the
   high-risk terms).
3. Applied three layers of exclusion:
   - **Phrase-only matching** in `lexicon.json` where the bare noun is too ambiguous
     (`feature.roles`, `feature.ordering`, `deliverable.menu`, `deliverable.platform`,
     `deliverable.game`).
   - **Per-term `ignore` context patterns** (`lexicon.json`) checked against the clause
     around the match (`ignoredTermAt` in `src/engine/extract.ts`).
   - **Document-level job-ad gate** (`isJobAdPosting` in `src/engine/extract.ts`):
     two or more hiring signals with no project-request cue suppress deliverable,
     feature and count-noun matches.
4. Added guard rails outside the noun lexicon:
   - salary/CTC/stipend/per-annum clauses are not budgets (extractor + `decision.budget`),
   - notice-period/probation wording is not a delivery deadline,
   - `24/7` uptime wording is not a date,
   - ignored feature contexts (e.g. blog writing work) cannot confirm `decision.features`.

## Results at a glance

Total non-decision item matches fell **3,342 → 1,983 (−1,359, −40.7%)** across the same
2,265 texts. Job-ad gate fired on 660 texts: Naukri 429, lang-uk 200, Pake 14,
Kaggle 11, Devastator 5, Apify 1 (golden/requests 0). All 31 flagged gate hits outside
Naukri/lang-uk were manually read and confirmed as hiring posts or non-build gigs.

Briefs producing no item and receiving the graceful message rose accordingly
(1,265 of 2,265 texts have at least one non-decision item; the rest are declined or
decision-only).

### Term deltas (before → after)

| Term id | Before | After | Change |
|---|---:|---:|---:|
| `deliverable.app` | 444 | 175 | −269 |
| `deliverable.game` | 319 | 54 | −265 |
| `constraint.budget` (+ `-alt*`) | 496 (+81) | 311 (+40) | −185 (−41) |
| `deliverable.platform` | 214 | 36 | −178 |
| `deliverable.website` | 456 | 372 | −84 |
| `deliverable.api` | 138 | 83 | −55 |
| `deliverable.component` | 61 | 18 | −43 |
| `deliverable.form` | 94 | 58 | −36 |
| `date.deadline` (+ `-alt*`) | 238 (+51) | 205 (+46) | −33 (−5) |
| `feature.roles` | 26 | 2 | −24 |
| `deliverable.menu` | 23 | 4 | −19 |
| `deliverable.software` | 34 | 15 | −19 |
| `deliverable.marketplace` | 28 | 10 | −18 |
| `feature.blog` (+ exclusion) | 43 (+5) | 26 (+3) | −17 (−2) |
| `feature.booking` | 36 | 25 | −11 |
| `feature.seo` | 78 | 70 | −8 |
| `deliverable.logo` | 92 | 85 | −7 |
| `feature.catalogue` | 19 | 14 | −5 |
| `feature.charts` | 16 | 12 | −4 |
| `feature.ordering` | 8 | 6 | −2 |
| `feature.chat` | 13 | 10 | −3 |

(Budget, deadline, roles, game, platform, menu, blog, booking reductions combine the
job-ad gate with the guards below.)

## Term definitions and decisions

| Term | Intended meaning | Kept | Ignored / narrowed |
|---|---|---|---|
| `feature.roles` | Permission roles in the product | `user role(s)`, `roles and permissions`, `role-based access`, `role management`, `admin role` | bare `role(s)` — job ads use "Roles and Responsibilities" (26 → 2; the 2 survivors are genuine product roles) |
| `feature.ordering` | Food/online commerce ordering | `online ordering`, `food ordering`, `ordering system/app/website/page`, `order online` | bare `ordering` in general "ordering products" prose |
| `deliverable.menu` | Menu page/board/builder as a deliverable | `menu page`, `restaurant/food/digital/online menu`, `menu board/layout/builder/management`, cuisine menus | bare `menu` (navigation dropdowns, game menus, writing-about-menus); writer/article context added |
| `deliverable.game` | A game the client wants built | `mobile/video/browser/web/html5/unity/2d/3d/slot/casino/board/card/puzzle/arcade/wordle/... game`, `game app/website/development`, `build/create/develop/make/design a game` | perks/benefits/parties board games, "passion for video games", `game experience/industry/studio/company/artist/...`, role-title parentheses, `play video games`; job-ad gate removes remaining recruitment posts |
| `deliverable.platform` | A platform to build (SaaS/marketplace/etc.) | `platform for/that/with/to`, qualifier phrases (`web/online/saas/software/e-commerce/booking/... platform`), `build/create/develop a platform` | "best platform for", "what platform to use", existing platform, platform mentioned in experience/access/benefits/social-learning lists |
| `deliverable.app` | App/application to build | `app`, `web/mobile/desktop/android/ios application`, `application development/design`, `custom application` | URLs (`*.app`), "experience with ... applications", "recording/designated app", office/application-form paperwork |
| `deliverable.component` | A custom UI/software component to build | `component`, `custom component` | hardware/auto/PCB/Azure/WebMethods components, "components of", "components and parts", experience/reusable-components job bullet |
| `deliverable.website` | Website to build/redesign/fix | `website`, `web site`, `site`, `वेबसाइट` | "on-site", site engineering/survey/plan, networking sites, sites on maps, "website copy/copyright/screenshot/audit/traffic", "website & YouTube"; note "website like Apple" stays |
| `deliverable.form` | A web/contact/signup/request form | `contact form`, `signup/sign up form`, `form` | "form of", "in written form", "long-form/short-form", "form and value", art "sense of form", "abstraction forms", fill-the-form document contexts |
| `deliverable.software` | Custom inventory/management software | `inventory software`, `management software/system`, `software solution` — with noun-first rules and job-ad gate | company blurbs / HR management-system mentions not naming a project |
| `feature.blog` | Blog feature on a site | `blog` | writing/editing/article content, "100 blog articles", "per blog", "blog writing/posts/content", guest posting; blog writing work no longer confirms `decision.features` |
| `feature.booking` | Booking feature/system | `booking system`, `booking form`, `booking` | job bookings, air-ticket/travel-desk booking paperwork, interview/order booking, "booking a call" |
| `feature.charts` | Charts in the product UI | `chart(s)` | chart of accounts, flow charts, birth charts |
| Count nouns (`feature.pages/...`) | Deliverable quantity | `5 pages`, `3 sections`, etc. | skipped inside job ads and dates |
| `constraint.budget` | Project budget | currency/amount phrases near budget words, ranges as one item, word amounts | salary/CTC/P.A./per-annum/LPA/stipend/compensation clauses, commission payouts; `decision.budget` applies the same compensation guard |
| `date.deadline` | Delivery deadline | absolute/relative dates, delivery durations | employment durations (contract/vacation/leave/probation/internship), notice-period sentences, `24/7` uptime, scheduling talk |
| Job-ad documents | Not a project brief | text with a project-request cue (budget/deadline/deliverable/fixed-price/milestone, "we/I need/want", build/create/develop/make/design + article, "looking for ... to build") | two or more hiring signals (job description, salary, CTC/P.A., notice period, candidate, qualifications, roles & responsibilities, interview, walk-in, designation, company profile, years of experience, join our team, hiring, perks/benefits, full-time, key skills, work location) with no project cue → deliverable/feature/count matches skipped, graceful message shown if nothing remains |

## Known remaining noise

- lang-uk and Naukri are recruitment boards; 48 lang-uk `deliverable.game` and some
  platform/component/app matches remain from job ads that contain a project-sounding
  phrase ("we need a 2D animator", "develop a game") and therefore pass the job-ad
  gate. They are out-of-domain inputs, not client briefs; the engine now declines most
  of them and the term-level context ignores drop the obvious benefits/passion lines.
- `deliverable.website` (372) and `deliverable.app` (175) are dominated by genuine
  briefs from Freelancer/Apify/Devastator/Kaggle; remaining noise is mostly job titles
  or topic mentions not covered by a phrase rule.
- `deliverable.component` is the most ambiguous remaining term (18 matches, mostly job
  bullets). Kept because real briefs use "Custom ... Component" (regression test).
- Decision scaffolding (`decision.*` missing items) is excluded from the totals; it is
  constant structure, not extraction evidence.

## Verification

- `npm test` → **24 files, 306 tests passed** (5 new term-audit regressions in
  `6a3beb0` and 1 precision-repair regression in `2d6446b`; 23 → 29 probe
  regressions in `src/engine/__tests__/probe-fixes.test.ts`).
- Golden harness at the term-audit commit printed `TOTAL recall=100% precision=57%
  labels=97% quotes=100%` before and after; after the precision repair (`2d6446b`)
  it prints `TOTAL recall=100% precision=92% labels=100% quotes=100%`.
- `npm run build` → clean (tsc + Vite).
