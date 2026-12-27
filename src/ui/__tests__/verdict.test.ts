import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { analyze } from "../../engine/analyze";
import { answerQuestion } from "../../engine/honesty";
import { quoteVerdict } from "../verdict";
import { VerdictBox } from "../components/VerdictBox";

describe("A6 'ready to quote?' verdict", () => {
  it("names the open price-changing decisions in plain words", () => {
    const b = analyze("We need a website.");
    const v = quoteVerdict(b.items);
    expect(v.ready).toBe(false);
    expect(v.openLabels).toContain("Budget");
    expect(v.openLabels).toContain("Page count");
    expect(v.openLabels).toContain("Delivery date");
    // No duplicate labels even when a conflict pair leaves several items open.
    expect(new Set(v.openLabels).size).toBe(v.openLabels.length);
  });

  it("becomes ready once every price-changing item is confirmed", () => {
    const b = analyze("We need a website.");
    const confirmed = b.items.map((i) => ({ ...i, label: "confirmed" as const }));
    const v = quoteVerdict(confirmed);
    expect(v.ready).toBe(true);
    expect(v.openLabels).toEqual([]);
  });

  it("an answered chip flips that decision out of the open list", () => {
    const b = analyze("We need a website.");
    const before = quoteVerdict(b.items);
    expect(before.openLabels).toContain("Budget");
    const q = b.questions.find((x) => x.id === "q.budget");
    expect(q).toBeTruthy();
    const option = q!.options[0];
    const after = answerQuestion(b, q!.id, option, `Client: ${option}`);
    const v = quoteVerdict(after.items);
    expect(v.openLabels).not.toContain("Budget");
  });

  it("a resolved value conflict no longer counts the rejected alternative as open", () => {
    const b = analyze("We need a website. Budget is $2,000. Budget is $5,000.");
    expect(quoteVerdict(b.items).openLabels).toContain("Budget");
    const q = b.questions.find((x) => x.source === "contradiction")!;
    const option = q.options[0];
    const after = answerQuestion(b, q.id, option, `Client: ${option}`);
    expect(quoteVerdict(after.items).openLabels).not.toContain("Budget");
  });

  it("renders the verdict and open labels, or a ready line", () => {
    const open = renderToStaticMarkup(
      createElement(VerdictBox, { verdict: { ready: false, openLabels: ["Budget", "Delivery date"] } }),
    );
    expect(open).toContain('data-verdict="open"');
    expect(open).toContain("Not ready to quote yet");
    expect(open).toContain("Budget");
    expect(open).toContain("Delivery date");
    const ready = renderToStaticMarkup(
      createElement(VerdictBox, { verdict: { ready: true, openLabels: [] } }),
    );
    expect(ready).toContain('data-verdict="ready"');
    expect(ready).toContain("Ready to quote");
  });
});
