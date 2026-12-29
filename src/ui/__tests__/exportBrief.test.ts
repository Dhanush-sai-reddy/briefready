import { describe, expect, it } from "vitest";
import { analyze } from "../../engine/analyze";
import { computeStats } from "../../engine/coverage";
import { answerQuestion } from "../../engine/honesty";
import type { Brief, BriefItem } from "../../engine/types";
import { briefToMarkdown } from "../exportBrief";

/**
 * R3 Imp 2: decision ledger exportable with the brief — a "Decisions"
 * section in the .md export carrying client answers (option, quoted reply,
 * timestamp), accepted assumptions, spec assumptions and edits.
 */
const REQ =
  "We need a new e-commerce website for our bakery. It should have a product catalogue, a contact form and maybe online ordering. Our budget is around $2,000 and we'd like it live before Christmas. We'll send photos and text. Payment via Stripe.";

function decisionsOf(md: string): string {
  const at = md.indexOf("## Decisions");
  expect(at, "markdown must contain a ## Decisions section").toBeGreaterThan(-1);
  return md.slice(at);
}

describe("brief export — Decisions section (R3 Imp 2)", () => {
  it("always includes a Decisions section, even before any decision is recorded", () => {
    const b = analyze(REQ);
    const md = briefToMarkdown(b, b.items, []);
    expect(decisionsOf(md)).toContain("No decisions recorded yet");
  });

  it("exports each client answer with option, quoted reply evidence and timestamp", () => {
    const b = analyze(REQ);
    const q = b.questions.find((x) => x.options.length > 0);
    expect(q, "request should produce at least one question with options").toBeTruthy();
    const option = q!.options[0];
    const at = "2026-12-27T10:00:00.000Z";
    const answered = answerQuestion(b, q!.id, option, option, undefined, at);
    expect(answered.ledger).toHaveLength(1);

    const md = briefToMarkdown(answered, answered.items, []);
    const decisions = decisionsOf(md);
    expect(decisions).toContain("### Client answers");
    expect(decisions).toContain(option);
    expect(decisions).toContain(at);
    expect(decisions).toContain(q!.id);
    // the byte-verified evidence quote is exported in quotes
    expect(decisions).toContain(`"${option}"`);
  });

  it("lists accepted assumptions, spec assumptions and edits in the Decisions section", () => {
    const b = analyze(REQ);
    const item = b.items.find((i) => i.label !== "confirmed") ?? b.items[0];
    const md = briefToMarkdown(b, b.items, [item.id], {
      specAssumptions: [
        { path: "pages[]", value: "5 pages", at: "2026-12-27T10:05:00.000Z" },
      ],
      edits: { [item.id]: "edited by me" },
    });
    const decisions = decisionsOf(md);
    expect(decisions).toContain("### Accepted assumptions");
    expect(decisions).toContain(item.id);
    expect(decisions).toContain("### Spec assumptions");
    expect(decisions).toContain("`pages[]` = 5 pages");
    expect(decisions).toContain("2026-12-27T10:05:00.000Z");
    expect(decisions).toContain("### Your edits");
    expect(decisions).toContain("edited by me");
  });

  it("completeness follows the visible labels after an assumption/edit", () => {
    const b = analyze("We need a website. 5 pages. 8 pages.");
    const page = b.items.find((i) => i.id === "feature.pages")!;
    const derived: BriefItem[] = b.items.map((i) =>
      i.id === page.id ? { ...i, label: "confirmed", detail: "6 pages" } : i,
    );
    const md = briefToMarkdown(b, derived, [page.id]);
    expect(md).toContain(`Brief completeness: ${computeStats(derived).coverage}%`);
    expect(computeStats(derived).coverage).not.toBe(b.stats.coverage);
  });

  it("escapes markup in ledger fields so exports stay inert", () => {
    const b = analyze("Need a landing page with 3 sections, deadline 2026-01-10, we provide copy.");
    const evilItem: BriefItem = b.items[0];
    const evil: Brief = {
      ...b,
      ledger: [
        {
          id: "l1",
          questionId: "q.x",
          option: "<script>alert(1)</script>",
          replyText: "<script>alert(1)</script>",
          evidence: { text: "<img src=x onerror=alert(1)>", start: 0, end: 29 },
          itemIds: [evilItem.id],
          at: "2026-12-27T10:00:00.000Z",
        },
      ],
    };
    const md = briefToMarkdown(evil, evil.items, []);
    expect(md).not.toContain("<script");
    expect(md).not.toMatch(/<[^>]*\son\w+\s*=/);
  });
});
