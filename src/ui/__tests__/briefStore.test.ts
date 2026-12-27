import { describe, expect, it } from "vitest";
import { analyze } from "../../engine/analyze";
import { answerQuestion } from "../../engine/honesty";
import { briefReducer, type BriefState } from "../state/briefStore";

const BAKERY =
  "We need a new e-commerce website for our bakery. It should have a product catalogue, a contact form and maybe online ordering. Our budget is around $2,000 and we'd like it live before Christmas. We'll send photos and text. Payment via Stripe. Also we already have a logo.";

describe("briefStore answer action", () => {
  it("stores the answered brief without losing edits, accepted assumptions or spec assumptions", () => {
    const brief = analyze(BAKERY);
    const answered = answerQuestion(brief, "q.pages", "2-5 pages", "2-5 pages");
    const state: BriefState = {
      request: BAKERY,
      brief,
      edits: { "feature.ordering": "client edits" },
      accepted: ["decision.budget"],
      specAssumptions: [
        { path: "deadline.kind", value: "flexible", at: "2026-12-19T10:00:00.000Z" },
      ],
      outOfScope: [],
      tab: "tree",
    };

    const next = briefReducer(state, { type: "answer", brief: answered });
    expect(next.brief).toBe(answered);
    expect(next.brief?.items.find((i) => i.id === "decision.pages")?.label).toBe("confirmed");
    expect(next.edits).toEqual(state.edits);
    expect(next.accepted).toEqual(state.accepted);
    expect(next.specAssumptions).toEqual(state.specAssumptions);
    expect(next.tab).toBe("tree");
  });

  it("keeps the request text unchanged", () => {
    const brief = analyze(BAKERY);
    const answered = answerQuestion(brief, "q.pages", "2-5 pages", "2-5 pages");
    const state: BriefState = {
      request: BAKERY,
      brief,
      edits: {},
      accepted: [],
      specAssumptions: [],
      outOfScope: [],
      tab: "tree",
    };
    const next = briefReducer(state, { type: "answer", brief: answered });
    expect(next.request).toBe(BAKERY);
  });
});
