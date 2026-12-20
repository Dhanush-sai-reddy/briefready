import { describe, expect, it } from "vitest";
import { analyze } from "../../engine/analyze";
import { answerQuestion, challengeLabel, runSelfAudit } from "../../engine/honesty";
import {
  answerTranscript,
  answeredQuestions,
  auditView,
  challengeView,
  openQuestions,
  provenanceChip,
} from "../honestyUi";

const BAKERY =
  "We need a new e-commerce website for our bakery. It should have a product catalogue, a contact form and maybe online ordering. Our budget is around $2,000 and we'd like it live before Christmas. We'll send photos and text. Payment via Stripe. Also we already have a logo.";
const AT = "2026-12-19T10:20:00.000Z";

describe("honesty UI helpers", () => {
  it("keeps answered cards out of the open list and keeps them for the transcript", () => {
    const brief = analyze(BAKERY);
    const openBefore = openQuestions(brief);
    expect(openBefore).toHaveLength(brief.questions.length);
    expect(answeredQuestions(brief)).toHaveLength(0);

    const answered = answerQuestion(brief, "q.pages", "2-5 pages", "2-5 pages", undefined, AT);
    const openAfter = openQuestions(answered);
    expect(openAfter).toHaveLength(brief.questions.length - 1);
    expect(openAfter.some((q) => q.id === "q.pages")).toBe(false);
    const done = answeredQuestions(answered);
    expect(done.map((q) => q.id)).toEqual(["q.pages"]);
    expect(done[0].answered).toBe(true);
  });

  it("reports the accepted answer as a transcript row with its evidence and timestamp", () => {
    const brief = analyze(BAKERY);
    const answered = answerQuestion(brief, "q.pages", "2-5 pages", "2-5 pages", undefined, AT);
    const rows = answerTranscript(answered);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      questionId: "q.pages",
      option: "2-5 pages",
      at: AT,
      itemIds: ["decision.pages"],
    });
    expect(rows[0].evidence.text).toBe("2-5 pages");
    expect(rows[0].evidence.start).toBe(0);
    expect(rows[0].evidence.end).toBe("2-5 pages".length);
    // no replies yet -> no transcript
    expect(answerTranscript(brief)).toHaveLength(0);
  });

  it("labels where each label rests: request quote, client reply, or nothing", () => {
    const brief = analyze(BAKERY);
    const website = brief.items.find((i) => i.id === "deliverable.website")!;
    expect(provenanceChip(website)).toEqual({ label: "Quoted in request", tone: "request" });

    const answered = answerQuestion(brief, "q.pages", "2-5 pages", "2-5 pages", undefined, AT);
    const decision = answered.items.find((i) => i.id === "decision.pages")!;
    expect(provenanceChip(decision)).toEqual({
      label: "From client reply",
      tone: "reply",
      detail: AT,
    });

    const missing = brief.items.find((i) => i.id === "decision.budget" || i.id === "decision.pages")!;
    expect(provenanceChip(missing)).toBeNull();
  });

  it("describes a challenge as dependence, never as proof", () => {
    const brief = analyze(BAKERY);
    const result = challengeLabel(brief, "deliverable.form")!;
    const view = challengeView(result);
    expect(view.verdict).toBe("depended");
    expect(view.headline).toBe("Depends on this quote");
    expect(view.quote).toBe("contact form");
    expect(view.labelChange).toMatch(/^confirmed → (unclear|missing)$/);
    expect(view.detail).toContain("contact form");
    expect(view.headline).not.toMatch(/upheld|proven|is true/i);
  });

  it("keeps an independent label neutral", () => {
    const brief = analyze("We need an e-commerce website. The website should have 3 pages.");
    const view = challengeView(challengeLabel(brief, "deliverable.website")!);
    expect(view.verdict).toBe("independent");
    expect(view.headline).toBe("Survives without this quote");
    expect(view.labelChange).toBe("confirmed → confirmed");
    expect(view.detail).toMatch(/supported elsewhere/i);
    expect(view.detail).not.toMatch(/upheld|proven true|is true/i);
  });

  it("shows the computed audit counter verbatim and never a pre-printed number", () => {
    const brief = analyze("We need an e-commerce website. The website should have 3 pages.");
    const audit = runSelfAudit(brief);
    const view = auditView(audit);
    expect(view.headline).toBe(audit.summary);
    expect(view.headline).toBe(
      "1 of 2 request-backed labels collapsed without their quote; 1 independent",
    );
    expect(view.entries).toHaveLength(2);
    expect(view.entries.filter((e) => e.verdict === "depended")).toHaveLength(1);
    expect(view.entries.filter((e) => e.verdict === "independent")).toHaveLength(1);
  });
});
