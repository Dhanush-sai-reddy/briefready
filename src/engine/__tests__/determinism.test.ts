import { describe, expect, it } from "vitest";
import { analyze } from "../analyze";

const samples = [
  "Build a modern website quickly.",
  "We need a blog. Actually no blog for now.",
  "Landing page with 3 sections, deadline 2026-01-10, we provide copy.",
];

describe("determinism", () => {
  for (const request of samples) {
    it(`same output twice for ${JSON.stringify(request)}`, () => {
      expect(analyze(request)).toEqual(analyze(request));
      expect(JSON.stringify(analyze(request))).toBe(JSON.stringify(analyze(request)));
    });
  }
});
