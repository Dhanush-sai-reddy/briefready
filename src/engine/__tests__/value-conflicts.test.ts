import { describe, expect, it } from "vitest";
import { analyze } from "../analyze";
import { answerQuestion } from "../honesty";
import { deriveInstance } from "../spec";

/**
 * R3 Imp 3: extend conflict detection beyond polarity to value conflicts
 * (counts, dates, amounts) and let an answered conflict re-rank the pack live.
 */
const AT = "2026-12-27T11:00:00.000Z";

function quoteSlices(b: ReturnType<typeof analyze>): void {
  for (const i of b.items) {
    if (i.quote) expect(b.request.slice(i.quote.start, i.quote.end)).toBe(i.quote.text);
  }
}

describe("value conflicts: dates", () => {
  const REQ = "We need a website. Deadline 15 March 2026. Deadline 20 March 2026.";

  it("two different dates without a correction cue become a conflict pair, both unclear", () => {
    const b = analyze(REQ);
    const first = b.items.find((i) => i.id === "date.deadline");
    const alt = b.items.find((i) => i.id === "date.deadline-alt");
    expect(first, "primary date item").toBeTruthy();
    expect(alt, "alternate date item must be kept, not dropped").toBeTruthy();
    expect(first!.label).toBe("unclear");
    expect(alt!.label).toBe("unclear");
    expect(first!.quote?.text).toBe("15 March 2026");
    expect(alt!.quote?.text).toBe("20 March 2026");
    expect(first!.conflictsWith).toContain("date.deadline-alt");
    expect(alt!.conflictsWith).toContain("date.deadline");
    expect(first!.reason).toContain("Two different values");
    quoteSlices(b);
  });

  it("generates a contradiction question naming both dates", () => {
    const b = analyze(REQ);
    const cq = b.questions.find((q) => q.source === "contradiction");
    expect(cq).toBeTruthy();
    expect(cq!.unblocks).toEqual(["date.deadline", "date.deadline-alt"]);
    expect(cq!.text).toContain("15 March 2026");
    expect(cq!.text).toContain("20 March 2026");
  });

  it("a correction cue still supersedes instead of conflicting (no regression)", () => {
    const b = analyze("Website with 3 pages. Deadline is 15 March. Actually make it 20 March final.");
    expect(b.items.find((i) => i.id === "date.deadline-alt")).toBeUndefined();
    expect(b.items.find((i) => i.id === "date.deadline")?.label).toBe("confirmed");
    expect(b.items.find((i) => i.id === "date.deadline-superseded")?.label).toBe("unclear");
  });

  it("the same date restated is not a conflict", () => {
    const b = analyze("Website. Deadline 15 March 2026. Deadline 15 March 2026.");
    expect(b.items.find((i) => i.id === "date.deadline-alt")).toBeUndefined();
    expect(b.items.find((i) => i.id === "date.deadline")?.reason).not.toContain("Two different values");
    expect(b.questions.some((q) => q.source === "contradiction")).toBe(false);
  });
});

describe("value conflicts: amounts", () => {
  const REQ = "We need a bakery website. Budget is $2,000. Budget is $5,000.";

  it("two different amounts become a conflict pair with exact quotes", () => {
    const b = analyze(REQ);
    const first = b.items.find((i) => i.id === "constraint.budget");
    const alt = b.items.find((i) => i.id === "constraint.budget-alt");
    expect(first, "primary budget item").toBeTruthy();
    expect(alt, "alternate budget item must be kept, not dropped").toBeTruthy();
    expect(first!.label).toBe("unclear");
    expect(alt!.label).toBe("unclear");
    expect(first!.quote?.text).toBe("$2,000");
    expect(alt!.quote?.text).toBe("$5,000");
    expect(first!.conflictsWith).toContain("constraint.budget-alt");
    expect(first!.reason).toContain("Two different values");
    const cq = b.questions.find((q) => q.source === "contradiction");
    expect(cq).toBeTruthy();
    expect(cq!.text).toContain("$2,000");
    expect(cq!.text).toContain("$5,000");
    quoteSlices(b);
  });

  it("same amount in another format is not a conflict", () => {
    const b = analyze("Website budget $2,000. Total budget is $2000.");
    expect(b.items.filter((i) => /^constraint\.budget/.test(i.id))).toHaveLength(1);
    expect(b.items.find((i) => i.id === "constraint.budget")?.label).toBe("confirmed");
  });

  it("a correction cue supersedes the earlier amount", () => {
    const b = analyze("Website budget $2,000. Actually budget is $5,000 final.");
    const stale = b.items.find((i) => i.id === "constraint.budget-superseded");
    const current = b.items.find((i) => i.id === "constraint.budget");
    expect(stale?.label).toBe("unclear");
    expect(stale?.reason).toContain("Superseded");
    expect(current?.label).toBe("confirmed");
    expect(current?.quote?.text).toBe("$5,000");
    expect(b.items.find((i) => i.id === "constraint.budget-alt")).toBeUndefined();
  });
});

describe("value conflicts: counts", () => {
  it("two different counts become a conflict pair with a contradiction question", () => {
    const b = analyze("Needs one simple website. Around 10 pages, illa 6 pages thaan.");
    const first = b.items.find((i) => i.id === "feature.pages");
    const alt = b.items.find((i) => i.id === "feature.pages-alt");
    expect(first).toBeTruthy();
    expect(alt).toBeTruthy();
    expect(first!.label).toBe("unclear");
    expect(alt!.label).toBe("unclear");
    expect(first!.reason).toContain("Two different values");
    expect(first!.conflictsWith).toContain("feature.pages-alt");
    const cq = b.questions.find((q) => q.source === "contradiction");
    expect(cq).toBeTruthy();
    expect(cq!.text).toContain("10 pages");
    expect(cq!.text).toContain("6 pages");
    quoteSlices(b);
  });
});

describe("live re-rank after an answered conflict", () => {
  const REQ =
    "We need a modern website ASAP. Deadline 15 March 2026. Deadline 20 March 2026.";

  it("answering a conflict updates the questions, priorities and open pack", () => {
    const b = analyze(REQ);
    const cq = b.questions.find((q) => q.source === "contradiction");
    expect(cq).toBeTruthy();
    const vague = b.questions.find((q) => q.id === "q.vague.asap");
    expect(vague).toBeTruthy();
    const priorityBefore = vague!.priority;
    expect(priorityBefore).toBeGreaterThan(0);

    const answered = answerQuestion(
      b,
      cq!.id,
      "Keep the first statement",
      "Keep the first statement",
      undefined,
      AT,
    );
    expect(answered.questions.find((q) => q.id === cq!.id)?.answered).toBe(true);
    expect(answered.items.find((i) => i.id === "date.deadline")?.label).toBe("confirmed");
    expect(answered.items.find((i) => i.id === "date.deadline")?.conflictsWith).toEqual([]);
    expect(answered.items.find((i) => i.id === "date.deadline-alt")?.label).toBe("unclear");

    const vagueAfter = answered.questions.find((q) => q.id === "q.vague.asap")!;
    expect(vagueAfter.answered).not.toBe(true);
    expect(vagueAfter.priority).toBeLessThan(priorityBefore);
  });

  it("keeping the second value confirms the alt item and the spec reads that value", () => {
    const b = analyze(REQ);
    const cq = b.questions.find((q) => q.source === "contradiction")!;
    const kept = answerQuestion(
      b,
      cq.id,
      "Keep the second statement",
      "Keep the second statement",
      undefined,
      AT,
    );
    expect(kept.items.find((i) => i.id === "date.deadline-alt")?.label).toBe("confirmed");
    const instance = deriveInstance(kept, [], {});
    expect(instance.values["deadline.value"]?.value).toBe("20 March 2026");
    expect(instance.values["deadline.value"]?.source).toBe("reply");
  });
});
