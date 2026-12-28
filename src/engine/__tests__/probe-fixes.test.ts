import { describe, expect, it } from "vitest";
import { analyze } from "../analyze";
import { answerQuestion } from "../honesty";

/**
 * Regression tests for the 27 Dec engine probe (36 messy real-world inputs).
 * Each case pins one bug found by probing, so it cannot silently return:
 *  - "Maybe 8-10 sections" produced a confirmed `date.deadline` (month
 *    pattern `may[a-z]*` ate "Maybe");
 *  - "$8,000 max" quoted as "$8,000 m" (bare `m` multiplier stole a letter);
 *  - "5000 dollars" prose amounts never matched, losing whole budgets;
 *  - "60 hazaar" dropped when "budget" sat in an earlier comma-clause;
 *  - missing-decision questions never unblocked their own decision item;
 *  - unclear budgets / mentioned-but-unsettled decisions got no question;
 *  - "online payments" was not a known noun (exclusions were missed).
 */
describe("engine probe regressions (27 Dec)", () => {
  it("'Maybe 8-10 sections' is not a deadline, in either month spelling", () => {
    const b = analyze(
      "About 10 pages, roughly. Maybe 8-10 sections total. Simple clean design, no fancy animations needed.",
    );
    expect(b.items.some((i) => i.id.startsWith("date."))).toBe(false);
    expect(b.items.find((i) => i.id === "feature.pages")?.label).toBe("unclear");
    expect(b.items.find((i) => i.id === "feature.sections")).toBeDefined();

    expect(analyze("We need a website, deadline 15 March.").items.find((i) => i.id === "date.deadline")?.label).toBe(
      "confirmed",
    );
    expect(
      analyze("We need a website. Launch is March 15 please.").items.find((i) => i.id === "date.deadline")?.label,
    ).toBe("confirmed");
    expect(
      analyze("We need a website by September 30.").items.find((i) => i.id === "date.deadline")?.label,
    ).toBe("confirmed");
  });

  it("amounts in 'dollars' prose are budgets, with conflicts and corrections intact", () => {
    const conflict = analyze(
      "Our budget for the website is 5000 dollars. Later in the same message: finance said the budget is 8000 dollars max.",
    );
    expect(conflict.items.find((i) => i.id === "constraint.budget")?.label).toBe("unclear");
    expect(conflict.items.find((i) => i.id === "constraint.budget-alt")).toBeDefined();
    expect(conflict.questions.some((q) => q.source === "contradiction")).toBe(true);

    const corrected = analyze(
      "We need an e-commerce website with product catalogue and Stripe payments. Budget is around 5000 dollars. Actually our budget is 8000 dollars, please plan accordingly.",
    );
    expect(corrected.items.find((i) => i.id === "constraint.budget-superseded")).toBeDefined();
    expect(corrected.items.find((i) => i.id === "constraint.budget")?.label).toBe("confirmed");
  });

  it("'$8,000 max' does not steal the m of max into the quote", () => {
    const b = analyze(
      "Our budget for the website is $5,000. Later in the same message: finance said the budget is $8,000 max.",
    );
    const alt = b.items.find((i) => i.id === "constraint.budget-alt");
    expect(alt).toBeDefined();
    expect(alt?.quote?.text).toBe("$8,000");
  });

  it("an amount separated from 'budget' by a comma clause still counts", () => {
    const b = analyze(
      "Budget is tight, somewhere around 60 hazaar, and we would like it live soon. We need a website with a contact form.",
    );
    const budget = b.items.find((i) => i.id === "constraint.budget");
    expect(budget).toBeDefined();
    expect(budget?.reason).not.toBe("No amount is given.");
    expect(budget?.quote?.text).toContain("60 hazaar");
  });

  it("missing-decision questions unblock their own decision item", () => {
    const b = analyze("We need a website with a contact form and 5 pages.");
    const tech = b.items.find((i) => i.id === "decision.tech");
    expect(tech?.label).toBe("missing");
    const q = b.questions.find((x) => x.id === "q.tech");
    expect(q?.unblocks).toContain("decision.tech");
    expect(tech?.questionId).toBe("q.tech");
  });

  it("a mentioned-but-unsettled decision (pages, no count) still gets its question", () => {
    const b = analyze("We need a website with home and about pages and a contact form.");
    const pages = b.items.find((i) => i.id === "decision.pages");
    expect(pages?.label).toBe("unclear");
    expect(b.questions.find((x) => x.id === "q.pages")?.unblocks).toContain("decision.pages");
  });

  it("an unclear budget with no amount gets the budget question, and answering settles it", () => {
    const b = analyze("We need a website with a contact form. Budget zyada nahi hai, kuch jugaad kar dena.");
    const budget = b.items.find((i) => i.id === "constraint.budget");
    expect(budget?.label).toBe("unclear");
    expect(b.questions.find((x) => x.id === "q.budget")?.unblocks).toContain("constraint.budget");

    const after = answerQuestion(b, "q.budget", "Fixed budget", "Fixed budget", undefined, "2026-12-27T00:00:00.000Z");
    const settled = after.items.find((i) => i.id === "constraint.budget");
    expect(settled?.label).toBe("confirmed");
    expect(settled?.provenance?.source).toBe("reply");
    expect(after.ledger?.[0]?.itemIds).toContain("constraint.budget");
  });

  it("'online payments' is a noun: wanted confirms, unwanted excludes", () => {
    const wanted = analyze("We need a website with a contact form. Online payments must work via Stripe.");
    expect(wanted.items.find((i) => i.id === "feature.payment")?.label).toBe("confirmed");

    const unwanted = analyze(
      "We need a website with a contact form. We do NOT want online payments right now, maybe later.",
    );
    const excluded = unwanted.items.find((i) => i.id === "feature.payment-exclusion");
    expect(excluded).toBeDefined();
    expect(excluded?.label).toBe("unclear");
    expect(excluded?.negative).toBe(true);
  });

  it("nested vague terms ('jaldi' inside 'jaldi chahiye') ask once, longest wins", () => {
    const b = analyze(
      "Dekho bhai, website to banwani hai shop ke liye. Catalogue hona chahiye. Budget zyada nahi hai, jaldi chahiye par quality bhi.",
    );
    const deadlineQs = b.questions.filter(
      (q) => q.source === "vague-term" && q.unblocks.includes("decision.deadline"),
    );
    expect(deadlineQs).toHaveLength(1);
    expect(deadlineQs[0].id).toBe("q.vague.jaldi-chahiye");
  });

  it("employment durations are not deadlines; delivery durations still are", () => {
    const ad = analyze(
      "We are hiring a developer on a 6 months fixed-term contract. Meanwhile we need a contact form page for our site, budget 10k dollars.",
    );
    expect(ad.items.some((i) => i.id === "date.deadline")).toBe(false);

    const brief = analyze("We need a website with a contact form, delivery in 6 weeks, budget 10k dollars.");
    expect(brief.items.find((i) => i.id === "date.deadline")?.label).toBe("confirmed");
  });

  it("deliverables named in real briefs (api/platform/plugin/extension/bot/game) are found", () => {
    const api = analyze(
      "We need a sample API service with two functions, we will make additions later after delivery. Budget 10k dollars.",
    );
    expect(api.items.some((i) => i.id === "deliverable.api")).toBe(true);
    expect(api.message).toBeUndefined();

    const platform = analyze(
      "Looking for a reliable developer to build our SaaS platform for clinic appointments. React experience required.",
    );
    expect(platform.items.some((i) => i.id === "deliverable.platform")).toBe(true);

    const ext = analyze("Need a Chrome extension that saves product prices from any shop site.");
    expect(ext.items.some((i) => i.id === "deliverable.extension")).toBe(true);

    // Bare "extensions" for hair products must not become a browser-extension deliverable.
    const hair = analyze("We sell hair extensions online, need a catalogue page with photos.");
    expect(hair.items.some((i) => i.id === "deliverable.extension")).toBe(false);
  });

  it("plural-only mentions match nouns (Dashboards, logos)", () => {
    const dash = analyze("Need someone who has experience creating complex POWER BI Dashboards like drill down and summary reports.");
    expect(dash.items.some((i) => i.id === "deliverable.dashboard")).toBe(true);
    expect(dash.message).toBeUndefined();

    const logos = analyze("Build a funnel website with logos and trust badges for our agency, budget 10k dollars.");
    expect(logos.items.some((i) => i.id === "deliverable.logo")).toBe(true);
  });

  it("inability and later-clause negators do not exclude nouns", () => {
    const broken = analyze(
      "We have a forum which has a crashed database, users can not seem to login through the admin panel. We need someone to fix the database so we can log in again.",
    );
    expect(broken.items.some((i) => i.id === "feature.login-exclusion")).toBe(false);

    const redesign = analyze(
      "It is a complete redesign of the existing website so we won't use the existing site for inspiration but we will reference the content and controls.",
    );
    expect(redesign.items.some((i) => i.id === "deliverable.website")).toBe(true);
    expect(redesign.items.some((i) => i.id === "deliverable.website-exclusion")).toBe(false);

    const plugin = analyze(
      "I have an OBS plugin and its installer. The plugin is not working after the update, need someone to fix the library linking issue.",
    );
    expect(plugin.items.some((i) => i.id === "deliverable.plugin")).toBe(true);
    expect(plugin.items.some((i) => i.id === "deliverable.plugin-exclusion")).toBe(false);
  });

  it("real exclusions still exclude, before- and after-shaped", () => {
    const before = analyze("We need a website with a contact form. No login needed at all.");
    expect(before.items.some((i) => i.id === "feature.login-exclusion")).toBe(true);

    const after = analyze("We need a website for our bakery. A blog is not needed, just home and contact pages.");
    expect(after.items.some((i) => i.id === "feature.blog-exclusion")).toBe(true);
  });

  it("'login info' shared for access is not a login feature", () => {
    const b = analyze(
      "I will give you the login info for the account and you can update the SEO settings on my Webflow website.",
    );
    expect(b.items.some((i) => i.id === "feature.login")).toBe(false);
    expect(b.items.some((i) => i.id === "deliverable.website")).toBe(true);
  });

  it("marketplace, payment processor and HTML email briefs find their deliverable", () => {
    const mkt = analyze(
      "Design and build an online marketplace that connects suppliers and buyers of a niche product, with checkout and payment processing.",
    );
    expect(mkt.items.some((i) => i.id === "deliverable.marketplace")).toBe(true);

    const pay = analyze("I am looking for someone to create a custom payment processor for our prop firm company.");
    expect(pay.items.some((i) => i.id === "feature.payment")).toBe(true);

    const email = analyze("We need to code numerous HTML email templates and upload them to our Shopify store.");
    expect(email.items.some((i) => i.id === "deliverable.email")).toBe(true);
  });

  it("a budget range is one budget, not a conflict (real-brief read-through)", () => {
    const r = analyze("We need a website with a contact form. Budget is $2,000 - $3,000.");
    expect(r.items.filter((i) => /^constraint\.budget/.test(i.id))).toHaveLength(1);
    expect(r.items.find((i) => i.id === "constraint.budget")?.quote?.text).toContain("$2,000");
    expect(r.questions.some((q) => q.source === "contradiction")).toBe(false);

    const inr = analyze("Project Budget ₹12,500 – ₹37,500 INR for a website with 5 pages.");
    expect(inr.items.filter((i) => /^constraint\.budget/.test(i.id))).toHaveLength(1);
  });

  it("commission amounts are payouts, not project budgets", () => {
    const b = analyze("We need a website with 5 pages. Earn ₹500 commission per lead brought in, paid weekly.");
    expect(b.items.some((i) => /^constraint\.budget/.test(i.id))).toBe(false);
    expect(b.items.some((i) => i.id === "deliverable.website")).toBe(true);

    const c = analyze("We need a website with 5 pages. Freelancer commission: €600 upon successful sale of the site.");
    expect(c.items.some((i) => /^constraint\.budget/.test(i.id))).toBe(false);
  });

  it("negators governing verbs/adjectives do not exclude the noun", () => {
    const generic = analyze("Unique branding, not a generic template website for our bakery with 5 pages.");
    expect(generic.items.some((i) => i.id === "deliverable.website")).toBe(true);
    expect(generic.items.some((i) => i.id === "deliverable.website-exclusion")).toBe(false);

    const rebuilding = analyze(
      "We need a website with 5 pages, updates should be easy without rebuilding the site from scratch.",
    );
    expect(rebuilding.items.some((i) => i.id === "deliverable.website-exclusion")).toBe(false);
  });

  it("approximate counts get a question and answering settles the count item", () => {
    const b = analyze("About 10 pages, roughly. Maybe 8-10 sections total. Simple clean design for our bakery site.");
    const pages = b.items.find((i) => i.id === "feature.pages");
    expect(pages?.label).toBe("unclear");
    const q = b.questions.find((x) => x.unblocks.includes("feature.pages"));
    expect(q, "approx pages question").toBeTruthy();
    const option = q!.options[0];
    const after = answerQuestion(b, q!.id, option, option, undefined, "2026-12-27T00:00:00.000Z");
    expect(after.items.find((i) => i.id === "feature.pages")?.label).toBe("confirmed");
    expect(after.items.find((i) => i.id === "feature.pages")?.provenance?.source).toBe("reply");
  });

  it("long-tail deliverables from real briefs (component/theme/server/indicator) are found", () => {
    const comp = analyze("Custom Adalo Component: two columns of pictures, user drags pictures into order, state stored per pair.");
    expect(comp.items.some((i) => i.id === "deliverable.component")).toBe(true);

    const theme = analyze("Looking for a developer to customize an existing WordPress theme designed for hotels, with tiered discounts and tourist tax calculation.");
    expect(theme.items.some((i) => i.id === "deliverable.theme")).toBe(true);

    const server = analyze("I need help to set up an independent server that would host 3-4 domains for email outreach. What will be the total price?");
    expect(server.items.some((i) => i.id === "deliverable.server")).toBe(true);

    const ind = analyze("We need a Pine Script programmer who can create an order block indicator for TradingView with volume metrics.");
    expect(ind.items.some((i) => i.id === "feature.indicator")).toBe(true);
  });

  it("vague-only input with no extractable items still gets the graceful message", () => {
    const b = analyze(
      "Clear map layout for environment demonstration. I need a map layout in a detailed way, probably less than an hour thing for a decent artist.",
    );
    expect(b.items).toHaveLength(0);
    expect(b.questions).toHaveLength(0);
    expect(b.message).toContain("does not look like a project request");
  });

  it("pasted job ads are not project briefs (term audit)", () => {
    const ad = analyze(
      "Job Description: We are hiring a 2D Animator (Casual games) with 2+ years of experience. Salary: INR 9,00,000 - 14,00,000 P.A. Roles and Responsibilities: Create 2D graphics for mobile games. Notice Period: 30 days.",
    );
    expect(ad.items).toHaveLength(0);
    expect(ad.message).toContain("does not look like a project request");
  });

  it("roles, ordering and menu mean product terms only in product context", () => {
    const job = analyze(
      "Roles and Responsibilities: Design, Develop, Execute and Automate test cases. Salary: INR 9,00,000 P.A.",
    );
    expect(job.items.some((i) => i.id === "feature.roles")).toBe(false);

    const roles = analyze("We need a dashboard with login and user roles.");
    expect(roles.items.some((i) => i.id === "feature.roles")).toBe(true);

    const food = analyze("We need a restaurant website with an online food menu and online ordering.");
    expect(food.items.some((i) => i.id === "deliverable.menu")).toBe(true);
    expect(food.items.some((i) => i.id === "feature.ordering")).toBe(true);

    const dropdown = analyze("The website needs dropdown menus and a mobile app.");
    expect(dropdown.items.some((i) => i.id === "deliverable.menu")).toBe(false);
    expect(dropdown.items.some((i) => i.id === "deliverable.app")).toBe(true);
  });

  it("ambiguous nouns need concrete product context", () => {
    const game = analyze("We need a simple puzzle game for Android with 50 levels.");
    expect(game.items.some((i) => i.id === "deliverable.game")).toBe(true);

    const perks = analyze(
      "We need a website with 5 pages. Perks include board games, parties and free coffee. Salary is negotiable.",
    );
    expect(perks.items.some((i) => i.id === "deliverable.game")).toBe(false);

    const component = analyze(
      "Experience with React components and state management is required. We need a dashboard with 3 charts.",
    );
    expect(component.items.some((i) => i.id === "deliverable.component")).toBe(false);
    expect(component.items.some((i) => i.id === "feature.charts")).toBe(true);

    const copy = analyze("I need data entry and website copy for 20 pages.");
    expect(copy.items.some((i) => i.id === "deliverable.website")).toBe(false);

    const redesign = analyze("I need a website redesign with a booking system for my salon.");
    expect(redesign.items.some((i) => i.id === "deliverable.website")).toBe(true);
    expect(redesign.items.some((i) => i.id === "feature.booking")).toBe(true);

    const platform = analyze("We need to build an online marketplace platform with checkout.");
    expect(platform.items.some((i) => i.id === "deliverable.platform")).toBe(true);

    const advising = analyze(
      "Please advise on the best advertising platform for my service and set up a booking page.",
    );
    expect(advising.items.some((i) => i.id === "deliverable.platform")).toBe(false);
  });

  it("salary, notice period and uptime wording are not project constraints", () => {
    const b = analyze(
      "We need a website with 5 pages. Salary: ₹12,00,000 per annum for the content writer we will hire separately.",
    );
    expect(b.items.some((i) => /^constraint\.budget/.test(i.id))).toBe(false);
    expect(b.items.some((i) => i.id === "decision.budget" && i.label === "confirmed")).toBe(false);

    const notice = analyze("We need a website with 5 pages. Notice Period: 30 days.");
    expect(notice.items.some((i) => i.id === "date.deadline")).toBe(false);

    const up = analyze("We need a website that stays up 24/7 with a contact form, budget $2,000.");
    expect(up.items.some((i) => i.id === "date.deadline")).toBe(false);
    expect(up.items.some((i) => i.id === "constraint.budget")).toBe(true);
  });

  it("blog writing work is not a blog feature", () => {
    const writing = analyze("I need 100 blog articles written every month for my website. Budget $500.");
    expect(writing.items.some((i) => i.id === "feature.blog")).toBe(false);
    expect(writing.items.some((i) => i.id === "decision.features" && i.label === "confirmed")).toBe(false);

    const blog = analyze("We need a website with a blog and a contact form.");
    expect(blog.items.some((i) => i.id === "feature.blog")).toBe(true);
    expect(blog.items.some((i) => i.id === "deliverable.form")).toBe(true);
  });

  it("chat means a product feature, not a channel; inventory software is a deliverable", () => {
    const channel = analyze("Details will be sent by chat. We need a website with 5 pages for our shop.");
    expect(channel.items.some((i) => i.id === "feature.chat")).toBe(false);
    expect(channel.items.some((i) => i.id === "deliverable.website")).toBe(true);

    const feature = analyze("Please add a live chat widget to our website with 5 pages.");
    expect(feature.items.some((i) => i.id === "feature.chat")).toBe(true);

    const inv = analyze("We need an inventory software where we can create purchase orders for medicines, with 15-20 vendors.");
    expect(inv.items.some((i) => i.id === "deliverable.software")).toBe(true);
  });

  it("golden precision fixes: past builds, existing API, product lines, deadline wording", () => {
    // "You built our site last year" is an existing asset, not a new deliverable.
    const scope = analyze("You built our site last year. Now we also want a booking system and a chat widget.");
    expect(scope.items.some((i) => i.id === "deliverable.website")).toBe(false);
    expect(scope.items.some((i) => i.id === "feature.booking")).toBe(true);

    // A "like" reference to a past build is still a new deliverable.
    const ref = analyze("We need a new website like the one you built last year. 5 pages, budget $1,000.");
    expect(ref.items.some((i) => i.id === "deliverable.website")).toBe(true);

    // "our REST API" / "API docs" describe an existing integration, not an API to build.
    const api = analyze(
      "We need a dashboard. Data comes from our REST API. We provide the API docs and design mockups.",
    );
    expect(api.items.some((i) => i.id === "deliverable.api")).toBe(false);
    expect(api.items.find((i) => i.id === "decision.look-and-feel")?.label).toBe("confirmed");
    expect(api.items.find((i) => i.id === "decision.acceptance")?.label).toBe("missing");

    const realApi = analyze("We need a sample API service with two functions. Budget 10k dollars.");
    expect(realApi.items.some((i) => i.id === "deliverable.api")).toBe(true);

    // "2 product lines" is background; "5 products" is a real catalogue count.
    const products = analyze(
      "We have 3 branches, 12 staff and 2 product lines. We need a website with 6 pages and 5 products listed.",
    );
    const productItem = products.items.find((i) => i.id === "feature.products");
    expect(productItem?.quote?.text).toBe("5 products");
    expect(products.items.some((i) => i.id === "feature.products-alt")).toBe(false);

    // "must be done in 2 weeks" is deadline wording, not a definition of done.
    const done = analyze("We need a website with a contact form. The site must be done in 2 weeks.");
    expect(done.items.some((i) => i.id === "decision.acceptance" && i.label !== "missing")).toBe(false);

    const acc = analyze("We need a dashboard. Must be responsive and accessible. Budget $1,500.");
    expect(acc.items.find((i) => i.id === "decision.acceptance")?.label).toBe("confirmed");

    // A vague-only constraint ("budget flexible") does not confirm the deliverable.
    const vague = analyze(
      "Mujhe ek website banwani hai for my shop. Simple and clean chahiye, budget flexible hai, jaldi ready karna hai.",
    );
    expect(vague.items.find((i) => i.id === "deliverable.website")?.label).toBe("unclear");
    expect(vague.items.find((i) => i.id === "decision.look-and-feel")?.label).toBe("unclear");
  });
});
