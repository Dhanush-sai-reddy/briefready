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
});
