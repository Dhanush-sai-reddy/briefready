import { describe, expect, it } from "vitest";
import { analyze } from "../analyze";
import { answerQuestion } from "../honesty";

describe("A4 lexicon gaps: relative timelines", () => {
  it("flags 'tomorrow', 'this week', 'eod', 'end of day', 'right away' as unclear deadlines", () => {
    const cases: [string, string][] = [
      ["We need a website. Can we launch tomorrow?", "tomorrow"],
      ["We need a website live this week.", "this week"],
      ["Deliver the website by eod.", "eod"],
      ["The website must ship by end of day.", "end of day"],
      ["We need a website right away.", "right away"],
    ];
    for (const [req, term] of cases) {
      const b = analyze(req);
      const date = b.items.find((i) => i.id === "date.deadline");
      expect(date, req).toBeTruthy();
      expect(date!.label, req).toBe("unclear");
      expect(date!.quote?.text.toLowerCase(), req).toContain(term);
      const q = b.questions.find(
        (x) => x.id.startsWith("q.vague.") && x.text.toLowerCase().includes(term),
      );
      expect(q, req).toBeTruthy();
    }
  });

  it("does not turn call scheduling into a project deadline", () => {
    const b = analyze("I saw a website about baking earlier. Can you call me tomorrow?");
    expect(b.message).toContain("does not look like a project request");
    expect(b.items.length).toBe(0);

    const g10 = analyze(
      "Hi hope this email finds you well. As discussed on our call, we need the website finished. Let me know your availability for a quick call this week. Thanks, Sarah",
    );
    expect(g10.items.some((i) => i.id === "date.deadline")).toBe(false);
  });

  it("asks for an exact calendar date and answering confirms it", () => {
    const b = analyze("We need a website by tomorrow.");
    const q = b.questions.find((qq) => qq.id === "q.vague.tomorrow");
    expect(q).toBeTruthy();
    const option = q!.options[0];
    const a = answerQuestion(b, q!.id, option, `Client says: ${option}`);
    const date = a.items.find((i) => i.id === "date.deadline")!;
    expect(date.label).toBe("confirmed");
  });

  it("asks for a calendar date when the timeline is a named holiday", () => {
    const b = analyze("We need a website before Christmas.");
    const q = b.questions.find((x) => x.unblocks.includes("date.deadline"));
    expect(q).toBeTruthy();
    expect(q!.text).toContain("What calendar date");
    const option = q!.options[2];
    const a = answerQuestion(b, q!.id, option, `Client says: ${option}`);
    expect(a.items.find((i) => i.id === "date.deadline")!.label).toBe("confirmed");
  });
});

describe("A4 lexicon gaps: commercial and elastic scope terms", () => {
  it("surfaces commercial risk terms as vague-term questions", () => {
    for (const term of [
      "unlimited revisions",
      "free mockup",
      "revenue share",
      "after we raise",
    ]) {
      const b = analyze(`We need a website. ${term} is fine.`);
      const q = b.questions.find(
        (x) => x.id.startsWith("q.vague.") && x.text.toLowerCase().includes(term),
      );
      expect(q, term).toBeTruthy();
      const hit = b.items.some((i) => i.vagueTerms.some((t) => t.toLowerCase() === term));
      expect(hit, term).toBe(true);
    }
  });

  it("keeps commercial terms visible even when a budget amount already exists", () => {
    const b = analyze("We need a website. Budget $2,000. Unlimited revisions please.");
    expect(b.questions.some((q) => q.id === "q.vague.unlimited-revisions")).toBe(true);
  });

  it("surfaces 'etc' and 'and more' as elastic scope without matching inside words", () => {
    const b = analyze("We need a website with a blog and more.");
    expect(b.questions.some((x) => x.id === "q.vague.and-more")).toBe(true);

    const c = analyze("We need a website with pages, forms, etc.");
    expect(c.questions.some((x) => x.id === "q.vague.etc")).toBe(true);

    const d = analyze("We need a website with a fetch button.");
    expect(d.questions.some((x) => x.id === "q.vague.etc")).toBe(false);
  });
});
